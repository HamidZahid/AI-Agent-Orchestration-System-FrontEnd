"use client"

import { useState, useEffect, useCallback } from 'react';
import { getResults } from '@/lib/api';
import type { AggregatedResult, ResultsFilterParams } from '@/lib/types';

interface UseResultsOptions extends ResultsFilterParams {
  autoFetch?: boolean;
}

export function useResults(options: UseResultsOptions = {}) {
  const {
    page: initialPage = 1,
    page_size: initialPageSize = 20,
    autoFetch = true,
    ...initialFilters
  } = options;

  const [results, setResults] = useState<AggregatedResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [total, setTotal] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [filters, setFilters] = useState<ResultsFilterParams>(initialFilters);

  const fetchResults = useCallback(async (params: ResultsFilterParams = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const requestParams: ResultsFilterParams = {
        page: params.page ?? page,
        page_size: params.page_size ?? pageSize,
        ...filters,
        ...params,
      };

      const data = await getResults(requestParams);
      
      setResults(data.items);
      setTotal(data.total);
      setHasNext(data.has_next);
      setHasPrevious(data.has_previous);
      setPage(data.page);
      setPageSize(data.page_size);
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to fetch results';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, filters]);

  useEffect(() => {
    if (autoFetch) {
      fetchResults();
    }
  }, [autoFetch]); // Only run on mount if autoFetch is true

  const refetch = useCallback(() => {
    fetchResults({ page });
  }, [fetchResults, page]);

  const nextPage = useCallback(() => {
    if (hasNext && !loading) {
      fetchResults({ page: page + 1 });
    }
  }, [hasNext, loading, page, fetchResults]);

  const prevPage = useCallback(() => {
    if (hasPrevious && !loading && page > 1) {
      fetchResults({ page: page - 1 });
    }
  }, [hasPrevious, loading, page, fetchResults]);

  const updateFilters = useCallback((newFilters: Partial<ResultsFilterParams>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPage(1); // Reset to first page when filters change
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(initialFilters);
    setPage(1);
  }, [initialFilters]);

  // Refetch when filters change
  useEffect(() => {
    if (autoFetch) {
      fetchResults({ page: 1 }); // Reset to page 1 when filters change
    }
  }, [filters, autoFetch]);

  return {
    results,
    loading,
    error,
    refetch,
    hasNext,
    hasPrevious,
    page,
    total,
    pageSize,
    nextPage,
    prevPage,
    filters,
    updateFilters,
    clearFilters,
  };
}
