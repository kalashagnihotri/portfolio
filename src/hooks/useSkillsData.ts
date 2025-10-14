/**
 * Skills Data Hook
 * 
 * Custom React hook for fetching and managing skills data with caching and real-time updates
 * Supports filtering by category, featured status, and intelligent caching
 * 
 * @author Kalash Agnihotri
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, useCallback } from 'react';
import { 
  fetchSkillsData, 
  listenToSkillsData, 
  fetchSkillsByCategory,
  fetchTopSkills,
  getSkillCategories
} from '@/lib/firebase/queries/getSkills';
import { Skill, SkillCategory } from '@/types/portfolio';
import { FirestoreError } from 'firebase/firestore';

// Query keys for React Query
export const SKILLS_QUERY_KEYS = {
  all: ['skills'] as const,
  lists: () => [...SKILLS_QUERY_KEYS.all, 'list'] as const,
  list: (category?: SkillCategory, featured?: boolean) => 
    [...SKILLS_QUERY_KEYS.lists(), { category, featured }] as const,
  byCategory: () => [...SKILLS_QUERY_KEYS.all, 'by-category'] as const,
  top: (limit: number) => [...SKILLS_QUERY_KEYS.all, 'top', limit] as const,
  categories: () => [...SKILLS_QUERY_KEYS.all, 'categories'] as const,
} as const;

/**
 * Hook options interface
 */
interface UseSkillsDataOptions {
  category?: SkillCategory;
  featuredOnly?: boolean;
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
  retry?: boolean | number;
  realTime?: boolean;
  onSuccess?: (data: Skill[]) => void;
  onError?: (error: Error) => void;
}

/**
 * Custom hook for fetching skills data with caching and real-time updates
 * 
 * @param options - Configuration options for the hook
 * @returns Object containing data, loading state, error, and utility functions
 */
export function useSkillsData(options: UseSkillsDataOptions = {}) {
  const {
    category,
    featuredOnly,
    enabled = true,
    refetchOnWindowFocus = false,
    retry = 3,
    realTime = false,
    onSuccess,
    onError
  } = options;

  const queryClient = useQueryClient();
  const [realtimeData, setRealtimeData] = useState<Skill[]>([]);
  const [realtimeError, setRealtimeError] = useState<FirestoreError | null>(null);

  // Main query using React Query
  const query = useQuery({
    queryKey: SKILLS_QUERY_KEYS.list(category, featuredOnly),
    queryFn: async (): Promise<Skill[]> => {
      console.log('🔄 Fetching skills data via React Query...', { category, featuredOnly });
      
      return await fetchSkillsData(category, featuredOnly);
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
      console.log('✅ Skills data query successful:', query.data.length, 'skills');
      onSuccess?.(query.data);
    }
  }, [query.isSuccess, query.data, onSuccess]);

  useEffect(() => {
    if (query.isError && query.error) {
      console.error('❌ Skills data query error:', query.error);
      onError?.(query.error as Error);
    }
  }, [query.isError, query.error, onError]);

  // Real-time listener setup
  useEffect(() => {
    if (!realTime) return;

    console.log('🔄 Setting up real-time listener for skills data...');

    const unsubscribe = listenToSkillsData(
      (data: Skill[], error?: FirestoreError) => {
        if (error) {
          console.error('❌ Real-time skills data error:', error);
          setRealtimeError(error);
          return;
        }

        console.log('🔄 Real-time skills data update received:', data.length, 'skills');
        setRealtimeData(data);
        setRealtimeError(null);

        // Update React Query cache with real-time data
        queryClient.setQueryData(SKILLS_QUERY_KEYS.list(category, featuredOnly), data);
      },
      category,
      featuredOnly
    );

    return () => {
      console.log('🔄 Cleaning up real-time listener for skills data');
      unsubscribe();
    };
  }, [realTime, category, featuredOnly, queryClient]);

  // Utility functions
  const refetch = useCallback(() => {
    console.log('🔄 Manually refetching skills data...');
    return query.refetch();
  }, [query]);

  const invalidate = useCallback(() => {
    console.log('🔄 Invalidating skills data cache...');
    return queryClient.invalidateQueries({ queryKey: SKILLS_QUERY_KEYS.all });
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
 * Hook for fetching skills grouped by category
 */
export function useSkillsByCategory(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: SKILLS_QUERY_KEYS.byCategory(),
    queryFn: fetchSkillsByCategory,
    enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  return {
    data: query.data ?? ({} as Record<SkillCategory, Skill[]>),
    isLoading: query.isLoading,
    error: query.error,
    isSuccess: query.isSuccess,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/**
 * Hook for fetching top skills by proficiency
 */
export function useTopSkills(limit: number = 10, options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: SKILLS_QUERY_KEYS.top(limit),
    queryFn: () => fetchTopSkills(limit),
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
 * Hook for fetching available skill categories
 */
export function useSkillCategories(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: SKILLS_QUERY_KEYS.categories(),
    queryFn: getSkillCategories,
    enabled,
    staleTime: 10 * 60 * 1000, // Categories don't change often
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
 * Hook to invalidate all skills-related queries
 */
export function useInvalidateSkillsData() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    console.log('🔄 Invalidating skills data cache...');
    
    return queryClient.invalidateQueries({ 
      queryKey: SKILLS_QUERY_KEYS.all 
    });
  }, [queryClient]);
}