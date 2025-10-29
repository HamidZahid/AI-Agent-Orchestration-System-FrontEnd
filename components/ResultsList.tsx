"use client"

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useResults } from '@/hooks/useResults';
import type { ProcessingStatus } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function ResultsList() {
  const router = useRouter();
  
  // Local filter state for UI
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [status, setStatus] = useState<ProcessingStatus | 'all'>('all');
  const [webhookStatus, setWebhookStatus] = useState<'all' | 'pending' | 'sent' | 'failed'>('all');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');

  // Use the hook with filters
  const {
    results,
    loading,
    error,
    page,
    hasNext,
    hasPrevious,
    total,
    updateFilters,
    clearFilters,
    nextPage,
    prevPage,
    refetch,
  } = useResults();

  // Debounce search query
  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query.trim().toLowerCase()), 300);
    return () => clearTimeout(id);
  }, [query]);

  // Update filters when local state changes
  useEffect(() => {
    const filters: any = {};
    
    if (status !== 'all') {
      filters.status = status;
    }
    
    if (webhookStatus !== 'all') {
      filters.webhook_status = webhookStatus;
    }
    
    if (fromDate) {
      filters.start_date = new Date(fromDate).toISOString();
    }
    
    if (toDate) {
      // Set to end of day
      const endDate = new Date(toDate);
      endDate.setHours(23, 59, 59, 999);
      filters.end_date = endDate.toISOString();
    }
    
    updateFilters(filters);
  }, [status, webhookStatus, fromDate, toDate, updateFilters]);

  // Client-side search filtering (since API doesn't support text search)
  const filteredResults = debouncedQuery
    ? results.filter((r) => 
        r.summary.toLowerCase().includes(debouncedQuery) || 
        r.request_id.toLowerCase().includes(debouncedQuery)
      )
    : results;

  const formatTimeAgo = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return dateString;
    }
  };

  const handleClearFilters = () => {
    setQuery('');
    setStatus('all');
    setWebhookStatus('all');
    setFromDate('');
    setToDate('');
    clearFilters();
  };

  if (error) {
    return (
      <Card>
        <CardContent className="py-10 text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={() => refetch()} variant="outline">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (loading && results.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-12 flex-1" />
                <Skeleton className="h-12 w-24" />
                <Skeleton className="h-12 w-32" />
                <Skeleton className="h-12 w-24" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (filteredResults.length === 0 && !loading) {
    return (
      <Card>
        <CardContent className="py-16 text-center">
          <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-muted flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-muted-foreground">
              <path d="M12 20l9-16H3l9 16z" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
          <p className="text-muted-foreground mb-2">No results match your filters</p>
          <p className="text-sm text-muted-foreground mb-4">Try adjusting search, dates, or status</p>
          <div className="flex items-center justify-center gap-2">
            <Button onClick={handleClearFilters} variant="outline">
              Clear Filters
            </Button>
            <Button onClick={() => router.push('/')}>
              Process New Text
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b">
            <div className="grid gap-3 md:grid-cols-5">
              <Input
                placeholder="Search by summary or ID"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={webhookStatus} onValueChange={(v) => setWebhookStatus(v as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Webhook Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All webhooks</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <Input 
                type="date" 
                value={fromDate} 
                onChange={(e) => setFromDate(e.target.value)}
                placeholder="Start date"
              />
              <Input 
                type="date" 
                value={toDate} 
                onChange={(e) => setToDate(e.target.value)}
                placeholder="End date"
              />
            </div>
            {(query || status !== 'all' || webhookStatus !== 'all' || fromDate || toDate) && (
              <div className="mt-3">
                <Button onClick={handleClearFilters} variant="ghost" size="sm">
                  Clear all filters
                </Button>
              </div>
            )}
          </div>
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle">
              <div className="overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">ID</TableHead>
                      <TableHead>Created At</TableHead>
                      <TableHead>Summary</TableHead>
                      <TableHead>Sentiment</TableHead>
                      <TableHead>Execution Time</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading && results.length > 0 ? (
                      <>
                        {filteredResults.map((result) => (
                          <TableRow key={result.request_id} className="animate-pulse">
                            <TableCell>
                              <Skeleton className="h-4 w-20" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-32" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-full" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-16" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-20" />
                            </TableCell>
                            <TableCell className="text-right">
                              <Skeleton className="h-8 w-20 ml-auto" />
                            </TableCell>
                          </TableRow>
                        ))}
                      </>
                    ) : (
                      filteredResults.map((result) => (
                        <TableRow
                          key={result.request_id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => router.push(`/results/${result.request_id}`)}
                        >
                          <TableCell className="font-mono text-xs">
                            {result.request_id.slice(0, 8)}...
                          </TableCell>
                          <TableCell className="text-sm">
                            {formatTimeAgo(result.created_at)}
                          </TableCell>
                          <TableCell className="max-w-md">
                            <p className="text-sm line-clamp-2">
                              {result.summary ?? 'No summary available'}
                            </p>
                          </TableCell>
                          <TableCell>
                            {result.sentiment?.sentiment ? (
                              <Badge
                                variant={
                                  result.sentiment.sentiment.toLowerCase().includes('positive')
                                    ? 'success'
                                    : result.sentiment.sentiment.toLowerCase().includes('negative')
                                    ? 'destructive'
                                    : 'secondary'
                                }
                              >
                                {result.sentiment.sentiment}
                              </Badge>
                            ) : (
                              <Badge variant="secondary">N/A</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {result.total_execution_time != null
                              ? `${result.total_execution_time.toFixed(2)}s`
                              : 'N/A'}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                router.push(`/results/${result.request_id}`);
                              }}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Showing {filteredResults.length} of {total} results
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={prevPage}
            disabled={!hasPrevious || loading || page === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">Page {page}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={nextPage}
            disabled={!hasNext || loading}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
