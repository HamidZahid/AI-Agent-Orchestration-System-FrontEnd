"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import type { AggregatedResult } from '@/lib/types';

interface AgentResultViewerProps {
  result: AggregatedResult;
}

export function AgentResultViewer({ result }: AgentResultViewerProps) {
  const agents = result.agent_results;

  const getAgentDisplayName = (agentName: string) => {
    return agentName
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Agent Results</CardTitle>
        <CardDescription>
          Detailed results from each AI agent
        </CardDescription>
      </CardHeader>
      <CardContent>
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
                      {agent.execution_time.toFixed(2)}s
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
                    <h4 className="text-sm font-semibold mb-2">Result Data</h4>
                    <div className="rounded-md border overflow-hidden">
                      <SyntaxHighlighter
                        language="json"
                        style={vscDarkPlus}
                        customStyle={{
                          margin: 0,
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                        }}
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
      </CardContent>
    </Card>
  );
}

