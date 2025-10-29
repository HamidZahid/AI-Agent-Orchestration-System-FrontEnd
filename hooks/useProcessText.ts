"use client"

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { processText, pollResultUntilReady } from '@/lib/api';
import type { ProcessRequest, ProcessingResponse, AggregatedResult, PollingOptions } from '@/lib/types';
import { toast } from '@/components/ui/use-toast';

interface UseProcessTextOptions {
  enablePolling?: boolean;
  pollingOptions?: PollingOptions;
  redirectOnSuccess?: boolean;
}

export function useProcessText(options: UseProcessTextOptions = {}) {
  const {
    enablePolling = true,
    pollingOptions = {},
    redirectOnSuccess = true,
  } = options;

  const [loading, setLoading] = useState(false);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingResponse, setProcessingResponse] = useState<ProcessingResponse | null>(null);
  const [result, setResult] = useState<AggregatedResult | null>(null);
  const router = useRouter();

  const submit = useCallback(async (request: ProcessRequest) => {
    setLoading(true);
    setError(null);
    setProcessingResponse(null);
    setResult(null);
    
    try {
      // Step 1: Submit for processing
      const processingResp = await processText(request);
      setProcessingResponse(processingResp);

      toast({
        title: "Processing Started",
        description: processingResp.webhook_registered
          ? "Text submitted. You'll be notified via webhook when ready."
          : "Text submitted. Processing started...",
      });

      // Step 2: If polling enabled and no webhook, poll for result
      if (enablePolling && !processingResp.webhook_registered) {
        setPolling(true);
        try {
          const finalResult = await pollResultUntilReady(
            processingResp.request_id,
            pollingOptions
          );
          setResult(finalResult);
          toast({
            title: "Success",
            description: "Text processed successfully!",
          });
          
          if (redirectOnSuccess) {
            router.push(`/results/${processingResp.request_id}`);
          }
          return finalResult;
        } catch (pollError: any) {
          const errorMessage = pollError.message || 'Timed out waiting for result';
          setError(errorMessage);
          
          // Still redirect to result page to show pending status
          if (redirectOnSuccess) {
            router.push(`/results/${processingResp.request_id}`);
          }
          
          toast({
            title: "Processing In Progress",
            description: "Result is being processed. Check back soon!",
          });
          
          // Return the processing response, not the result
          return processingResp;
        } finally {
          setPolling(false);
        }
      } else {
        // No polling - just redirect or return
        if (redirectOnSuccess) {
          router.push(`/results/${processingResp.request_id}`);
        }
        return processingResp;
      }
    } catch (err: any) {
      const errorMessage = err?.message || err?.response?.data?.message || 'Failed to process text';
      const requestId = err?.request_id || err?.response?.data?.request_id;
      
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      
      if (requestId) {
        // If we got a request_id, we can still navigate to it
        if (redirectOnSuccess) {
          router.push(`/results/${requestId}`);
        }
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [enablePolling, pollingOptions, redirectOnSuccess, router]);

  return {
    submit,
    loading,
    polling,
    error,
    processingResponse,
    result,
  };
}
