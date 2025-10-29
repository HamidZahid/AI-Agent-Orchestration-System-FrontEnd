"use client"

import { useRef } from 'react';
import { ProcessingForm, type ProcessingFormRef } from '@/components/ProcessingForm';
import { ResultCard } from '@/components/ResultCard';
import { useResults } from '@/hooks/useResults';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowRight, FileText } from 'lucide-react';
import Link from 'next/link';

const exampleTexts = [
  {
    title: "News Article",
    text: "Tech giant announces breakthrough in artificial intelligence. The company revealed its latest AI model that can understand and generate human-like text with unprecedented accuracy. Industry experts are calling it a game-changer.",
  },
  {
    title: "Product Review",
    text: "I've been using this product for three months now and I must say, the quality is exceptional! The customer service team was also very helpful when I had questions. Highly recommended for anyone looking for reliability.",
  },
  {
    title: "Business Report",
    text: "Q4 financial results show strong growth across all segments. Revenue increased by 25% year-over-year, driven primarily by our enterprise solutions division. The company expects continued growth in the upcoming quarter.",
  },
];

export default function Home() {
  const { results: recentResults, loading } = useResults({ page: 1, page_size: 5 });
  const formRef = useRef<ProcessingFormRef>(null);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative border-b bg-gradient-to-b from-muted/50 to-background py-20 px-4 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(60%_60%_at_50%_0%,#000_0,transparent_100%)]">
          <div className="absolute left-1/2 top-[-10%] h-[40rem] w-[40rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        </div>
        <div className="container mx-auto max-w-4xl">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="h-8 w-8 text-primary" />
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                AI Agent Orchestration System
              </h1>
            </div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Process and analyze text using multiple AI agents in parallel or sequential mode.
              Get summaries, sentiment analysis, and entity extraction in seconds.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link href="#process">
                <Button size="lg">Get Started</Button>
              </Link>
              <Link href="/results">
                <Button variant="outline" size="lg">View Results</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-6xl py-8 px-4 space-y-8">
        {/* Main Processing Form */}
        <section id="process">
          <ProcessingForm ref={formRef} />
        </section>

        {/* Example Inputs */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Example Texts
              </CardTitle>
              <CardDescription>
                Try these example texts to see how the system works
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {exampleTexts.map((example, idx) => (
                  <Card key={idx} className="bg-muted/50">
                    <CardHeader>
                      <CardTitle className="text-base">{example.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-4 mb-4">
                        {example.text}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          if (formRef.current) {
                            formRef.current.setText(example.text);
                            setTimeout(() => {
                              const form = document.querySelector('#process');
                              if (form) {
                                form.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              }
                            }, 100);
                          }
                        }}
                      >
                        Use This Text
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Recent Results Preview */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Recent Results</h2>
            <Link href="/results">
              <Button variant="ghost">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          {loading && recentResults.length === 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2].map((i) => (
                <Card key={i}>
                  <CardHeader>
                    <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-4 w-full bg-muted animate-pulse rounded" />
                      <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : recentResults.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {recentResults.slice(0, 2).map((result) => (
                <ResultCard key={result.request_id} result={result} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-10 text-center">
                <p className="text-muted-foreground mb-4">No recent results</p>
                <p className="text-sm text-muted-foreground">
                  Process your first text to see results here
                </p>
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}

