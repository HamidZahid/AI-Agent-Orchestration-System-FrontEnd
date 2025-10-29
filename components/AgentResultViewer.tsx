"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import type { AggregatedResult } from '@/lib/types';
import { useCallback, useRef } from 'react';

interface AgentResultViewerProps {
  result: AggregatedResult;
}

export function AgentResultViewer({ result }: AgentResultViewerProps) {
  const agents = result.agent_results || [];

  // Debug logging
  console.log('[AgentResultViewer] Received result data:', {
    requestId: result.request_id,
    agentResults: result.agent_results,
    agentResultsType: Array.isArray(result.agent_results) ? 'array' : typeof result.agent_results,
    agentResultsLength: result.agent_results?.length,
    agentsArray: agents,
    agentsLength: agents.length,
  });

  const highlighterRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const getAgentDisplayName = (agentName: string) => {
    return agentName
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const handleCopy = useCallback(async (agentName: string, data: unknown) => {
    const serialized = JSON.stringify(data, null, 2);
    try {
      await navigator.clipboard.writeText(serialized);
    } catch {
      // Fallback: select text so user can copy manually
      const container = highlighterRefs.current[agentName];
      if (!container) return;
      const pre = container.querySelector('pre');
      if (!pre) return;
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      if (!selection) return;
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }, []);

  const handleSelect = useCallback((agentName: string) => {
    const container = highlighterRefs.current[agentName];
    if (!container) return;
    const pre = container.querySelector('pre');
    if (!pre) return;
    const range = document.createRange();
    range.selectNodeContents(pre);
    const selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    selection.addRange(range);
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Agent Results</CardTitle>
        <CardDescription>
          Detailed results from each AI agent
        </CardDescription>
      </CardHeader>
      <CardContent>
        {agents.length === 0 ? (
          <p className="text-sm text-muted-foreground">No agent results available</p>
        ) : (
          <Tabs defaultValue={agents[0]?.agent_name || ''} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              {agents.map((agent) => (
              <TabsTrigger key={agent.agent_name} value={agent.agent_name}>
                {getAgentDisplayName(agent.agent_name)}
              </TabsTrigger>
            ))}
          </TabsList>
          {agents.map((agent) => (
            <TabsContent key={agent.agent_name} value={agent.agent_name} className="mt-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {agent.status === 'success' ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-destructive" />
                    )}
                    <span className="font-semibold">
                      {getAgentDisplayName(agent.agent_name)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={agent.status === 'success' ? 'success' : 'destructive'}>
                      {agent.status}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {agent.execution_time != null
                        ? `${agent.execution_time.toFixed(2)}s`
                        : 'N/A'}
                    </span>
                  </div>
                </div>

                {agent.error_message && (
                  <div className="rounded-md bg-destructive/10 p-3">
                    <p className="text-sm text-destructive font-medium">Error:</p>
                    <p className="text-sm text-destructive mt-1">{agent.error_message}</p>
                  </div>
                )}

                {agent.status === 'success' && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-semibold">Result Data</h4>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={`Select ${getAgentDisplayName(agent.agent_name)} result text`}
                          onClick={() => handleSelect(agent.agent_name)}
                        >
                          Select
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          aria-label={`Copy ${getAgentDisplayName(agent.agent_name)} result to clipboard`}
                          onClick={() => handleCopy(agent.agent_name, agent.result_data)}
                        >
                          Copy
                        </Button>
                      </div>
                    </div>
                    <div
                      className="rounded-md border overflow-auto select-text"
                      ref={(el) => {
                        highlighterRefs.current[agent.agent_name] = el;
                      }}
                    >
                      <SyntaxHighlighter
                        language="json"
                        style={vscDarkPlus}
                        customStyle={{
                          margin: 0,
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                        }}
                        wrapLongLines
                        CodeTagProps={{ className: 'select-text' }}
                      >
                        {JSON.stringify(agent.result_data, null, 2)}
                      </SyntaxHighlighter>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
          ))}
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}

