"use client"

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getResult, getWebhookLogs, retryWebhook, pollResultUntilReady } from '@/lib/api';
import type { AggregatedResult, WebhookLog } from '@/lib/types';
import { normalizeResult } from '@/lib/normalizeResult';
import { ResultCard } from '@/components/ResultCard';
import { AgentResultViewer } from '@/components/AgentResultViewer';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Download, Copy, RefreshCw, RotateCcw } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import Link from 'next/link';
import { formatWebhookStatus } from '@/lib/webhook';

export default function ResultDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [result, setResult] = useState<AggregatedResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isNotReady, setIsNotReady] = useState(false);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);
  const [loadingWebhookLogs, setLoadingWebhookLogs] = useState(false);
  const [retryingWebhook, setRetryingWebhook] = useState(false);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchResult = async () => {
      setLoading(true);
      setError(null);
      setIsNotReady(false);
      
      try {
        const data = await getResult(id);
        console.log('[ResultDetailPage] Raw API response:', JSON.stringify(data, null, 2));
        console.log('[ResultDetailPage] Raw data structure:', {
          hasSummary: !!data.summary,
          summaryValue: data.summary,
          hasSentiment: !!data.sentiment,
          sentimentValue: data.sentiment,
          hasEntities: !!data.entities,
          entitiesValue: data.entities,
          hasAgentResults: !!data.agent_results,
          agentResultsLength: data.agent_results?.length,
          totalExecutionTime: data.total_execution_time,
          createdAt: data.created_at,
        });
        
        // Only normalize if we have actual result data
        const normalizedData = normalizeResult(data);
        console.log('[ResultDetailPage] After normalization:', JSON.stringify(normalizedData, null, 2));
        console.log('[ResultDetailPage] Normalized structure:', {
          hasSummary: !!normalizedData.summary,
          summaryValue: normalizedData.summary,
          hasSentiment: !!normalizedData.sentiment,
          sentimentSentiment: normalizedData.sentiment?.sentiment,
          sentimentConfidence: normalizedData.sentiment?.confidence,
          hasEntities: !!normalizedData.entities,
          entitiesPersons: normalizedData.entities?.persons,
          entitiesOrgs: normalizedData.entities?.organizations,
          hasAgentResults: !!normalizedData.agent_results,
          agentResultsLength: normalizedData.agent_results?.length,
        });
        
        setResult(normalizedData);
        setIsNotReady(false);
        
        // If webhook_status exists, fetch webhook logs
        if (data.webhook_status) {
          fetchWebhookLogs();
        }
      } catch (err: any) {
        // Handle 404 - result not ready yet
        if (err?.isNotReady || err?.status === 404) {
          setIsNotReady(true);
          // Start polling
          startPolling();
        } else {
          const errorMessage = err?.message || 'Failed to load result';
          setError(errorMessage);
          toast({
            title: "Error",
            description: errorMessage,
            variant: "destructive",
          });
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchResult();
    }

    // Cleanup polling on unmount
    return () => {
      if (pollingRef.current) {
        clearTimeout(pollingRef.current);
      }
    };
  }, [id]);

  const startPolling = () => {
    if (pollingRef.current) return; // Already polling
    
    setPolling(true);
    const poll = async () => {
      try {
        const data = await pollResultUntilReady(id, {
          timeoutMs: 300000, // 5 minutes
          intervalMs: 2000, // 2 seconds
        });
        console.log('[ResultDetailPage] Polled API response:', JSON.stringify(data, null, 2));
        
        const normalizedData = normalizeResult(data);
        console.log('[ResultDetailPage] After normalization (polled):', JSON.stringify(normalizedData, null, 2));
        
        setResult(normalizedData);
        setIsNotReady(false);
        setPolling(false);
        pollingRef.current = null;
        
        // Fetch webhook logs if applicable
        if (data.webhook_status) {
          fetchWebhookLogs();
        }
      } catch (err: any) {
        if (err.message?.includes('Timed out')) {
          setPolling(false);
          setIsNotReady(true);
          pollingRef.current = null;
          toast({
            title: "Processing Taking Longer",
            description: "The result is still being processed. Check back later or refresh the page.",
          });
        } else {
          setError(err?.message || 'Failed to poll result');
          setPolling(false);
          pollingRef.current = null;
        }
      }
    };

    poll();
  };

  const fetchWebhookLogs = async () => {
    if (!id) return;
    
    setLoadingWebhookLogs(true);
    try {
      const logs = await getWebhookLogs(id);
      setWebhookLogs(logs);
    } catch (err) {
      // Silently fail - webhook logs are optional
      console.error('Failed to fetch webhook logs:', err);
    } finally {
      setLoadingWebhookLogs(false);
    }
  };

  const handleRetryWebhook = async () => {
    if (!id) return;
    
    setRetryingWebhook(true);
    try {
      await retryWebhook(id);
      toast({
        title: "Webhook Retry Initiated",
        description: "The webhook will be retried shortly.",
      });
      // Refresh webhook logs after a short delay
      setTimeout(() => {
        fetchWebhookLogs();
      }, 2000);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || 'Failed to retry webhook',
        variant: "destructive",
      });
    } finally {
      setRetryingWebhook(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    toast({
      title: "Copied!",
      description: "Result data copied to clipboard",
    });
  };

  const handleExport = () => {
    if (!result) return;
    const dataStr = JSON.stringify(result, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `result-${result.request_id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Exported!",
      description: "Result exported as JSON file",
    });
  };

  // Loading state
  if (loading && !isNotReady && !polling) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <LoadingSpinner size="lg" />
          <p className="text-muted-foreground">Loading result...</p>
        </div>
      </div>
    );
  }

  // Not ready / Processing state
  if (isNotReady && !result) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b">
          <div className="container mx-auto max-w-6xl py-6 px-4">
            <div className="flex items-center gap-4">
              <Link href="/results">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Results
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold">Processing Result</h1>
                <p className="text-muted-foreground mt-1">
                  Request ID: <code className="text-xs">{id}</code>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-6xl py-8 px-4">
          <Card>
            <CardContent className="py-16 text-center">
              <LoadingSpinner size="lg" className="mb-4" />
              <h3 className="text-xl font-semibold mb-2">Result is being processed</h3>
              <p className="text-muted-foreground mb-6">
                {polling 
                  ? 'Polling for result... Please wait.'
                  : 'The result is not ready yet. It may take a few moments.'}
              </p>
              <div className="flex items-center justify-center gap-2">
                <Button onClick={startPolling} disabled={polling}>
                  <RefreshCw className={`mr-2 h-4 w-4 ${polling ? 'animate-spin' : ''}`} />
                  {polling ? 'Polling...' : 'Start Polling'}
                </Button>
                <Link href="/results">
                  <Button variant="outline">
                    View All Results
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Error state (actual error, not 404)
  if (error && !isNotReady && !result) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription>
              {error}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={() => router.back()} className="w-full">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
            <Link href="/">
              <Button variant="outline" className="w-full">
                Return Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="container mx-auto max-w-6xl py-6 px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/results">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Results
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold">Result Details</h1>
                <p className="text-muted-foreground mt-1">
                  Request ID: <code className="text-xs">{result.request_id}</code>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy}>
                <Copy className="mr-2 h-4 w-4" />
                Copy JSON
              </Button>
              <Button variant="outline" size="sm" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-6xl py-8 px-4 space-y-6">
        {/* Main Result Card */}
        <ResultCard result={result} showFullDetails={true} />

        {/* Agent Results Viewer */}
        <AgentResultViewer result={result} />

        {/* Webhook Section */}
        {result.webhook_status && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Webhook Status</CardTitle>
                  <CardDescription>
                    Delivery status and logs for webhook notifications
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={
                    result.webhook_status === 'sent' ? 'success' :
                    result.webhook_status === 'failed' ? 'destructive' : 'secondary'
                  }>
                    {formatWebhookStatus(result.webhook_status)}
                  </Badge>
                  {result.webhook_status === 'failed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRetryWebhook}
                      disabled={retryingWebhook}
                    >
                      <RotateCcw className={`mr-2 h-4 w-4 ${retryingWebhook ? 'animate-spin' : ''}`} />
                      Retry Webhook
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loadingWebhookLogs ? (
                <LoadingSpinner size="sm" />
              ) : webhookLogs.length > 0 ? (
                <div className="space-y-3">
                  {webhookLogs.map((log) => (
                    <div key={log.id} className="rounded-md border p-3 text-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Attempt #{log.attempt_number}</span>
                        <Badge variant={log.status_code === 200 ? 'success' : 'destructive'}>
                          {log.status_code || 'N/A'}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-1">
                        {new Date(log.created_at).toLocaleString()}
                      </p>
                      {log.error_message && (
                        <p className="text-xs text-destructive mt-1">{log.error_message}</p>
                      )}
                      {log.response_body && (
                        <p className="text-xs text-muted-foreground mt-1">{log.response_body}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No webhook logs available</p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Metadata Section */}
        <Card>
          <CardHeader>
            <CardTitle>Metadata</CardTitle>
            <CardDescription>
              Additional information about this result
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  Request ID
                </p>
                <p className="font-mono text-sm">{result.request_id}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  Created At
                </p>
                <p className="text-sm">
                  {(() => {
                    try {
                      const date = new Date(result.created_at);
                      if (isNaN(date.getTime())) {
                        return result.created_at || 'N/A';
                      }
                      return date.toLocaleString();
                    } catch {
                      return result.created_at || 'N/A';
                    }
                  })()}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  Total Execution Time
                </p>
                <p className="text-sm">
                  {result.total_execution_time != null 
                    ? `${result.total_execution_time.toFixed(2)}s`
                    : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  Number of Agents
                </p>
                <p className="text-sm">{result.agent_results?.length ?? 0}</p>
              </div>
              {result.webhook_status && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Webhook Status
                  </p>
                  <Badge variant={
                    result.webhook_status === 'sent' ? 'success' :
                    result.webhook_status === 'failed' ? 'destructive' : 'secondary'
                  }>
                    {formatWebhookStatus(result.webhook_status)}
                  </Badge>
                </div>
              )}
              {result.webhook_attempts !== undefined && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Webhook Attempts
                  </p>
                  <p className="text-sm">{result.webhook_attempts}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-4">
          <Link href="/">
            <Button>
              <RefreshCw className="mr-2 h-4 w-4" />
              Process New Text
            </Button>
          </Link>
          <Link href="/results">
            <Button variant="outline">
              View All Results
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
