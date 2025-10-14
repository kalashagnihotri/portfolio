/**
 * About Data Hook
 * 
 * Custom React hook for fetching and managing about data with caching and real-time updates
 * Uses React Query for intelligent caching and error handling
 * 
 * @author Kalash Agnihotri
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, useCallback } from 'react';
import { fetchAboutData, listenToAboutData, fetchAboutDataWithRetry } from '@/lib/firebase/queries/getAbout';
import { AboutData } from '@/types/portfolio';
import { FirestoreError } from 'firebase/firestore';

// Query keys for React Query
export const ABOUT_QUERY_KEYS = {
  all: ['about'] as const,
  main: () => [...ABOUT_QUERY_KEYS.all, 'main'] as const,
} as const;

/**
 * Hook options interface
 */
interface UseAboutDataOptions {
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
  refetchInterval?: number;
  retry?: boolean | number;
  realTime?: boolean;
  onSuccess?: (data: AboutData | null) => void;
  onError?: (error: Error) => void;
}

/**
 * Custom hook for fetching about data with caching and real-time updates
 * 
 * @param options - Configuration options for the hook
 * @returns Object containing data, loading state, error, and utility functions
 */
export function useAboutData(options: UseAboutDataOptions = {}) {
  const {
    enabled = true,
    refetchOnWindowFocus = false,
    refetchInterval = false,
    retry = 3,
    realTime = false,
    onSuccess,
    onError
  } = options;

  const queryClient = useQueryClient();
  const [realtimeData, setRealtimeData] = useState<AboutData | null>(null);
  const [realtimeError, setRealtimeError] = useState<FirestoreError | null>(null);

  // Main query using React Query
  const query = useQuery({
    queryKey: ABOUT_QUERY_KEYS.main(),
    queryFn: async (): Promise<AboutData | null> => {
      console.log('🔄 Fetching about data via React Query...');
      
      if (retry && typeof retry === 'number') {
        return await fetchAboutDataWithRetry(retry);
      }
      
      return await fetchAboutData();
    },
    enabled,
    refetchOnWindowFocus,
    refetchInterval: refetchInterval as number | false,
    retry: retry as boolean | number,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (renamed from cacheTime)
  });

  // Handle success and error callbacks
  useEffect(() => {
    if (query.isSuccess && query.data !== undefined) {
      console.log('✅ About data query successful:', !!query.data);
      onSuccess?.(query.data);
    }
  }, [query.isSuccess, query.data, onSuccess]);

  useEffect(() => {
    if (query.isError && query.error) {
      console.error('❌ About data query error:', query.error);
      onError?.(query.error as Error);
    }
  }, [query.isError, query.error, onError]);

  // Real-time listener setup
  useEffect(() => {
    if (!realTime) return;

    console.log('🔄 Setting up real-time listener for about data...');

    const unsubscribe = listenToAboutData(
      (data: AboutData | null, error?: FirestoreError) => {
        if (error) {
          console.error('❌ Real-time about data error:', error);
          setRealtimeError(error);
          return;
        }

        console.log('🔄 Real-time about data update received');
        setRealtimeData(data);
        setRealtimeError(null);

        // Update React Query cache with real-time data
        queryClient.setQueryData(ABOUT_QUERY_KEYS.main(), data);
      }
    );

    return () => {
      console.log('🔄 Cleaning up real-time listener for about data');
      unsubscribe();
    };
  }, [realTime, queryClient]);

  // Utility functions
  const refetch = useCallback(() => {
    console.log('🔄 Manually refetching about data...');
    return query.refetch();
  }, [query]);

  const invalidate = useCallback(() => {
    console.log('🔄 Invalidating about data cache...');
    return queryClient.invalidateQueries({ queryKey: ABOUT_QUERY_KEYS.all });
  }, [queryClient]);

  const prefetch = useCallback(() => {
    console.log('🔄 Prefetching about data...');
    return queryClient.prefetchQuery({
      queryKey: ABOUT_QUERY_KEYS.main(),
      queryFn: fetchAboutData,
      staleTime: 5 * 60 * 1000
    });
  }, [queryClient]);

  // Determine which data to return (real-time takes priority)
  const finalData = realTime && realtimeData !== null ? realtimeData : query.data;
  const finalError = realTime && realtimeError ? realtimeError : query.error;
  const isLoading = query.isLoading && !finalData;

  return {
    // Data
    data: finalData ?? null,
    isLoading,
    error: finalError,
    
    // Status flags
    isSuccess: query.isSuccess && finalData !== null,
    isError: !!finalError,
    isFetching: query.isFetching,
    isStale: query.isStale,
    
    // Real-time status
    isRealTime: realTime,
    realtimeConnected: realTime && !realtimeError,
    
    // Utility functions
    refetch,
    invalidate,
    prefetch,
    
    // Raw query object (for advanced usage)
    query
  };
}

/**
 * Hook to prefetch about data
 * Useful for optimistic loading before navigation
 */
export function usePrefetchAboutData() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    console.log('🔄 Prefetching about data...');
    
    return queryClient.prefetchQuery({
      queryKey: ABOUT_QUERY_KEYS.main(),
      queryFn: fetchAboutData,
      staleTime: 5 * 60 * 1000
    });
  }, [queryClient]);
}

/**
 * Hook to get cached about data without triggering a fetch
 * Useful for components that need to access already loaded data
 */
export function useCachedAboutData(): AboutData | null | undefined {
  const queryClient = useQueryClient();
  
  return queryClient.getQueryData(ABOUT_QUERY_KEYS.main());
}

/**
 * Hook to invalidate about data cache
 * Useful for forcing refresh after data updates
 */
export function useInvalidateAboutData() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    console.log('🔄 Invalidating about data cache...');
    
    return queryClient.invalidateQueries({ 
      queryKey: ABOUT_QUERY_KEYS.all 
    });
  }, [queryClient]);
}