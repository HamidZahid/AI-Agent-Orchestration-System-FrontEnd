import type { PollingOptions } from './types';
import type { AggregatedResult } from './types';
import { getResult } from './api';

/**
 * Poll for a result until it's ready or timeout
 */
export async function pollResult(
  requestId: string,
  options: PollingOptions = {}
): Promise<AggregatedResult> {
  const timeoutMs = options.timeoutMs ?? 300_000; // 5 minutes default
  const intervalMs = options.intervalMs ?? 2000; // 2 seconds default
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    try {
      const result = await getResult(requestId);
      return result;
    } catch (error: any) {
      // If it's a 404, the result isn't ready yet - continue polling
      if (error?.response?.status === 404 || error?.message?.includes('not yet available')) {
        await new Promise((resolve) => setTimeout(resolve, intervalMs));
        continue;
      }
      // For other errors, throw immediately
      throw error;
    }
  }

  throw new Error(`Timed out waiting for result after ${timeoutMs}ms`);
}

/**
 * Create an abortable poller
 */
export function createAbortablePoller<T>(
  fn: () => Promise<T>,
  options: PollingOptions = {},
  abortSignal?: AbortSignal
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? 300_000;
  const intervalMs = options.intervalMs ?? 2000;
  const start = Date.now();

  return new Promise((resolve, reject) => {
    const poll = async () => {
      // Check if aborted
      if (abortSignal?.aborted) {
        reject(new Error('Polling aborted'));
        return;
      }

      // Check timeout
      if (Date.now() - start >= timeoutMs) {
        reject(new Error(`Timeout after ${timeoutMs}ms`));
        return;
      }

      try {
        const result = await fn();
        resolve(result);
      } catch (error: any) {
        // If 404 or "not ready", continue polling
        if (error?.response?.status === 404 || error?.message?.includes('not yet available')) {
          setTimeout(poll, intervalMs);
        } else {
          reject(error);
        }
      }
    };

    poll();
  });
}

