"use client"

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { AggregatedResult } from '@/lib/types';

interface ResultCardProps {
  result: AggregatedResult;
  showFullDetails?: boolean;
}

export function ResultCard({ result, showFullDetails = false }: ResultCardProps) {
  const [expanded, setExpanded] = useState(showFullDetails);
  const router = useRouter();

  // Debug logging
  console.log('[ResultCard] Received result data:', {
    requestId: result.request_id,
    summary: result.summary,
    summaryType: typeof result.summary,
    summaryLength: result.summary?.length,
    sentiment: result.sentiment,
    sentimentSentiment: result.sentiment?.sentiment,
    sentimentType: typeof result.sentiment?.sentiment,
    entities: result.entities,
    entitiesPersonsLength: result.entities?.persons?.length,
    entitiesOrgsLength: result.entities?.organizations?.length,
    agentResultsLength: result.agent_results?.length,
    totalExecutionTime: result.total_execution_time,
  });

  const getSentimentColor = (sentiment: string | undefined) => {
    if (!sentiment) return 'secondary';
    const lower = sentiment.toLowerCase();
    if (lower.includes('positive')) return 'success';
    if (lower.includes('negative')) return 'destructive';
    return 'secondary';
  };

  const formatTimeAgo = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return dateString;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">Analysis Result</CardTitle>
            <CardDescription>
              Request ID: <code className="text-xs">{result.request_id}</code>
            </CardDescription>
          </div>
          <Badge variant={getSentimentColor(result.sentiment?.sentiment || undefined)}>
            {(result.sentiment?.sentiment && result.sentiment.sentiment !== '') 
              ? result.sentiment.sentiment 
              : 'N/A'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="text-sm font-semibold mb-2">Summary</h4>
          <p className="text-sm text-muted-foreground">
            {(() => {
              const summary = (result.summary && result.summary.trim() !== '') 
                ? result.summary 
                : 'No summary available';
              console.log('[ResultCard] Rendering summary:', { 
                summary, 
                original: result.summary,
                isEmpty: !result.summary || result.summary.trim() === ''
              });
              return summary;
            })()}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-2">Sentiment Analysis</h4>
          {(() => {
            const sentimentValue = result.sentiment?.sentiment;
            const hasSentiment = sentimentValue != null && sentimentValue !== '';
            console.log('[ResultCard] Sentiment check:', {
              hasSentiment,
              sentimentObject: result.sentiment,
              sentimentValue,
              sentimentType: typeof sentimentValue,
              isNotEmpty: sentimentValue !== '',
            });
            return hasSentiment ? (
              <div className="flex items-center gap-2">
                <Badge variant={getSentimentColor(result.sentiment.sentiment)}>
                  {result.sentiment.sentiment}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Confidence: {result.sentiment.confidence != null 
                    ? `${(result.sentiment.confidence * 100).toFixed(1)}%`
                    : 'N/A'}
                </span>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No sentiment analysis available</p>
            );
          })()}
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-2">Entities</h4>
          <div className="space-y-2">
            {result.entities?.persons?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">Persons</p>
                <div className="flex flex-wrap gap-1">
                  {result.entities.persons.map((person, idx) => (
                    <Badge key={idx} variant="outline">{person}</Badge>
                  ))}
                </div>
              </div>
            )}
            {result.entities?.organizations?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">Organizations</p>
                <div className="flex flex-wrap gap-1">
                  {result.entities.organizations.map((org, idx) => (
                    <Badge key={idx} variant="outline">{org}</Badge>
                  ))}
                </div>
              </div>
            )}
            {result.entities?.locations?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">Locations</p>
                <div className="flex flex-wrap gap-1">
                  {result.entities.locations.map((loc, idx) => (
                    <Badge key={idx} variant="outline">{loc}</Badge>
                  ))}
                </div>
              </div>
            )}
            {result.entities?.dates?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">Dates</p>
                <div className="flex flex-wrap gap-1">
                  {result.entities.dates.map((date, idx) => (
                    <Badge key={idx} variant="outline">{date}</Badge>
                  ))}
                </div>
              </div>
            )}
            {(!result.entities ||
              (!result.entities.persons?.length &&
                !result.entities.organizations?.length &&
                !result.entities.locations?.length &&
                !result.entities.dates?.length)) && (
                <p className="text-sm text-muted-foreground">No entities found</p>
              )}
          </div>
        </div>

        {expanded && (
          <div className="mt-4 pt-4 border-t">
            <h4 className="text-sm font-semibold mb-2">Agent Results</h4>
            <div className="space-y-2">
              {result.agent_results && result.agent_results.length > 0 ? (
                result.agent_results.map((agent, idx) => (
                  <div key={idx} className="rounded-md border p-3 text-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{agent.agent_name}</span>
                      <Badge variant={agent.status === 'success' ? 'success' : 'destructive'}>
                        {agent.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Execution time: {
                        agent.execution_time != null
                          ? `${agent.execution_time.toFixed(2)}s`
                          : 'N/A'
                      }
                    </p>
                    {agent.error_message && (
                      <p className="text-xs text-destructive mt-1">{agent.error_message}</p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No agent results available</p>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
          <span>
            Total execution time: {
              result.total_execution_time != null
                ? `${result.total_execution_time.toFixed(2)}s`
                : 'N/A'
            }
          </span>
          <span>{formatTimeAgo(result.created_at)}</span>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        {!showFullDetails && (
          <Button
            variant="outline"
            onClick={() => router.push(`/results/${result.request_id}`)}
            className="flex-1"
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            View Full Details
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <>
              <ChevronUp className="h-4 w-4 mr-1" />
              Hide Details
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4 mr-1" />
              Show Details
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

