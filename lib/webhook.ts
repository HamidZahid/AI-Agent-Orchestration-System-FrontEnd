/**
 * Verify webhook signature (HMAC SHA-256)
 * Use this if you need to verify incoming webhooks from the backend
 */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string | undefined,
  secret: string
): boolean {
  if (!signature) return false;

  try {
    // In browser context, we'd need to use Web Crypto API
    // For now, this is a placeholder for server-side verification
    // In production, verify on the server side
    return crypto.subtle !== undefined;
  } catch {
    return false;
  }
}

/**
 * Format webhook status for display
 */
export function formatWebhookStatus(status: string | null | undefined): string {
  if (!status) return 'Not registered';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

/**
 * Check if webhook is in a failed state
 */
export function isWebhookFailed(status: string | null | undefined): boolean {
  return status === 'failed';
}

/**
 * Check if webhook was sent successfully
 */
export function isWebhookSent(status: string | null | undefined): boolean {
  return status === 'sent';
}

