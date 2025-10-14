/**
 * Experience Data Hook
 * 
 * Custom React hook for fetching and managing experience data with caching and real-time updates
 * Supports filtering by employment type and chronological ordering
 * 
 * @author Kalash Agnihotri
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, useCallback } from 'react';
import { 
  fetchExperienceData, 
  listenToExperienceData, 
  fetchCurrentExperience,
  fetchExperienceByType,
  calculateTotalExperience,
  getExperienceTechnologies
} from '@/lib/firebase/queries/getExperience';
import { Experience, ExperienceType } from '@/types/portfolio';
import { FirestoreError } from 'firebase/firestore';

// Query keys for React Query
export const EXPERIENCE_QUERY_KEYS = {
  all: ['experience'] as const,
  lists: () => [...EXPERIENCE_QUERY_KEYS.all, 'list'] as const,
  list: (employmentType?: ExperienceType) => 
    [...EXPERIENCE_QUERY_KEYS.lists(), { employmentType }] as const,
  current: () => [...EXPERIENCE_QUERY_KEYS.all, 'current'] as const,
  byType: () => [...EXPERIENCE_QUERY_KEYS.all, 'by-type'] as const,
  totalYears: () => [...EXPERIENCE_QUERY_KEYS.all, 'total-years'] as const,
  technologies: () => [...EXPERIENCE_QUERY_KEYS.all, 'technologies'] as const,
} as const;

/**
 * Hook options interface
 */
interface UseExperienceDataOptions {
  employmentType?: ExperienceType;
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
  retry?: boolean | number;
  realTime?: boolean;
  onSuccess?: (data: Experience[]) => void;
  onError?: (error: Error) => void;
}

/**
 * Custom hook for fetching experience data with caching and real-time updates
 * 
 * @param options - Configuration options for the hook
 * @returns Object containing data, loading state, error, and utility functions
 */
export function useExperienceData(options: UseExperienceDataOptions = {}) {
  const {
    employmentType,
    enabled = true,
    refetchOnWindowFocus = false,
    retry = 3,
    realTime = false,
    onSuccess,
    onError
  } = options;

  const queryClient = useQueryClient();
  const [realtimeData, setRealtimeData] = useState<Experience[]>([]);
  const [realtimeError, setRealtimeError] = useState<FirestoreError | null>(null);

  // Main query using React Query
  const query = useQuery({
    queryKey: EXPERIENCE_QUERY_KEYS.list(employmentType),
    queryFn: async (): Promise<Experience[]> => {
      console.log('🔄 Fetching experience data via React Query...', { employmentType });
      
      return await fetchExperienceData(employmentType);
    },
    enabled,
    refetchOnWindowFocus,
    retry: retry as boolean | number,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Handle success and error callbacks
  useEffect(() => {
    if (query.isSuccess && query.data) {
      console.log('✅ Experience data query successful:', query.data.length, 'experiences');
      onSuccess?.(query.data);
    }
  }, [query.isSuccess, query.data, onSuccess]);

  useEffect(() => {
    if (query.isError && query.error) {
      console.error('❌ Experience data query error:', query.error);
      onError?.(query.error as Error);
    }
  }, [query.isError, query.error, onError]);

  // Real-time listener setup
  useEffect(() => {
    if (!realTime) return;

    console.log('🔄 Setting up real-time listener for experience data...');

    const unsubscribe = listenToExperienceData(
      (data: Experience[], error?: FirestoreError) => {
        if (error) {
          console.error('❌ Real-time experience data error:', error);
          setRealtimeError(error);
          return;
        }

        console.log('🔄 Real-time experience data update received:', data.length, 'experiences');
        setRealtimeData(data);
        setRealtimeError(null);

        // Update React Query cache with real-time data
        queryClient.setQueryData(EXPERIENCE_QUERY_KEYS.list(employmentType), data);
      },
      employmentType
    );

    return () => {
      console.log('🔄 Cleaning up real-time listener for experience data');
      unsubscribe();
    };
  }, [realTime, employmentType, queryClient]);

  // Utility functions
  const refetch = useCallback(() => {
    console.log('🔄 Manually refetching experience data...');
    return query.refetch();
  }, [query]);

  const invalidate = useCallback(() => {
    console.log('🔄 Invalidating experience data cache...');
    return queryClient.invalidateQueries({ queryKey: EXPERIENCE_QUERY_KEYS.all });
  }, [queryClient]);

  // Determine which data to return (real-time takes priority)
  const finalData = realTime && realtimeData.length > 0 ? realtimeData : query.data ?? [];
  const finalError = realTime && realtimeError ? realtimeError : query.error;
  const isLoading = query.isLoading && finalData.length === 0;

  return {
    // Data
    data: finalData,
    isLoading,
    error: finalError,
    
    // Status flags
    isSuccess: query.isSuccess,
    isError: !!finalError,
    isFetching: query.isFetching,
    isStale: query.isStale,
    
    // Real-time status
    isRealTime: realTime,
    realtimeConnected: realTime && !realtimeError,
    
    // Utility functions
    refetch,
    invalidate,
    
    // Raw query object
    query
  };
}

/**
 * Hook for fetching current/active work experience
 */
export function useCurrentExperience(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: EXPERIENCE_QUERY_KEYS.current(),
    queryFn: fetchCurrentExperience,
    enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  return {
    data: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    isSuccess: query.isSuccess,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/**
 * Hook for fetching experience grouped by employment type
 */
export function useExperienceByType(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: EXPERIENCE_QUERY_KEYS.byType(),
    queryFn: fetchExperienceByType,
    enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  return {
    data: query.data ?? ({} as Record<ExperienceType, Experience[]>),
    isLoading: query.isLoading,
    error: query.error,
    isSuccess: query.isSuccess,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/**
 * Hook for calculating total years of experience
 */
export function useTotalExperience(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: EXPERIENCE_QUERY_KEYS.totalYears(),
    queryFn: calculateTotalExperience,
    enabled,
    staleTime: 10 * 60 * 1000, // Total years don't change often
    gcTime: 15 * 60 * 1000,
  });

  return {
    data: query.data ?? 0,
    isLoading: query.isLoading,
    error: query.error,
    isSuccess: query.isSuccess,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/**
 * Hook for fetching technologies used in experience
 */
export function useExperienceTechnologies(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: EXPERIENCE_QUERY_KEYS.technologies(),
    queryFn: getExperienceTechnologies,
    enabled,
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  return {
    data: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    isSuccess: query.isSuccess,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/**
 * Hook to invalidate all experience-related queries
 */
export function useInvalidateExperienceData() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    console.log('🔄 Invalidating experience data cache...');
    
    return queryClient.invalidateQueries({ 
      queryKey: EXPERIENCE_QUERY_KEYS.all 
    });
  }, [queryClient]);
}