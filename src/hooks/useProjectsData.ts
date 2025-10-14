/**
 * Projects Data Hook
 * 
 * Custom React hook for fetching and managing projects data with caching and real-time updates
 * Supports filtering by category, status, featured projects, and search functionality
 * 
 * @author Kalash Agnihotri
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, useCallback } from 'react';
import { 
  fetchProjectsData, 
  listenToProjectsData, 
  fetchProjectsByCategory,
  fetchProjectsByStatus,
  getProjectTechnologies,
  searchProjects,
  getProjectCategories
} from '@/lib/firebase/queries/getProjects';
import { Project, ProjectCategory, ProjectStatus } from '@/types/portfolio';
import { FirestoreError } from 'firebase/firestore';

// Query keys for React Query
export const PROJECTS_QUERY_KEYS = {
  all: ['projects'] as const,
  lists: () => [...PROJECTS_QUERY_KEYS.all, 'list'] as const,
  list: (category?: ProjectCategory, status?: ProjectStatus, featured?: boolean) => 
    [...PROJECTS_QUERY_KEYS.lists(), { category, status, featured }] as const,
  featured: () => [...PROJECTS_QUERY_KEYS.all, 'featured'] as const,
  byCategory: () => [...PROJECTS_QUERY_KEYS.all, 'by-category'] as const,
  byStatus: () => [...PROJECTS_QUERY_KEYS.all, 'by-status'] as const,
  technologies: () => [...PROJECTS_QUERY_KEYS.all, 'technologies'] as const,
  categories: () => [...PROJECTS_QUERY_KEYS.all, 'categories'] as const,
  search: (searchTerm: string) => [...PROJECTS_QUERY_KEYS.all, 'search', searchTerm] as const,
} as const;

/**
 * Hook options interface
 */
interface UseProjectsDataOptions {
  category?: ProjectCategory;
  status?: ProjectStatus;
  featuredOnly?: boolean;
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
  retry?: boolean | number;
  realTime?: boolean;
  onSuccess?: (data: Project[]) => void;
  onError?: (error: Error) => void;
}

/**
 * Custom hook for fetching projects data with caching and real-time updates
 * 
 * @param options - Configuration options for the hook
 * @returns Object containing data, loading state, error, and utility functions
 */
export function useProjectsData(options: UseProjectsDataOptions = {}) {
  const {
    category,
    status,
    featuredOnly,
    enabled = true,
    refetchOnWindowFocus = false,
    retry = 3,
    realTime = false,
    onSuccess,
    onError
  } = options;

  const queryClient = useQueryClient();
  const [realtimeData, setRealtimeData] = useState<Project[]>([]);
  const [realtimeError, setRealtimeError] = useState<FirestoreError | null>(null);

  // Main query using React Query
  const query = useQuery({
    queryKey: PROJECTS_QUERY_KEYS.list(category, status, featuredOnly),
    queryFn: async (): Promise<Project[]> => {
      console.log('🔄 Fetching projects data via React Query...', { category, status, featuredOnly });
      
      return await fetchProjectsData(category, status, featuredOnly);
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
      console.log('✅ Projects data query successful:', query.data.length, 'projects');
      onSuccess?.(query.data);
    }
  }, [query.isSuccess, query.data, onSuccess]);

  useEffect(() => {
    if (query.isError && query.error) {
      console.error('❌ Projects data query error:', query.error);
      onError?.(query.error as Error);
    }
  }, [query.isError, query.error, onError]);

  // Real-time listener setup
  useEffect(() => {
    if (!realTime) return;

    console.log('🔄 Setting up real-time listener for projects data...');

    const unsubscribe = listenToProjectsData(
      (data: Project[], error?: FirestoreError) => {
        if (error) {
          console.error('❌ Real-time projects data error:', error);
          setRealtimeError(error);
          return;
        }

        console.log('🔄 Real-time projects data update received:', data.length, 'projects');
        setRealtimeData(data);
        setRealtimeError(null);

        // Update React Query cache with real-time data
        queryClient.setQueryData(PROJECTS_QUERY_KEYS.list(category, status, featuredOnly), data);
      },
      category,
      status,
      featuredOnly
    );

    return () => {
      console.log('🔄 Cleaning up real-time listener for projects data');
      unsubscribe();
    };
  }, [realTime, category, status, featuredOnly, queryClient]);

  // Utility functions
  const refetch = useCallback(() => {
    console.log('🔄 Manually refetching projects data...');
    return query.refetch();
  }, [query]);

  const invalidate = useCallback(() => {
    console.log('🔄 Invalidating projects data cache...');
    return queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEYS.all });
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
 * Hook for fetching only featured projects
 */
export function useFeaturedProjects(options: { enabled?: boolean; realTime?: boolean } = {}) {
  const { enabled = true, realTime = false } = options;

  return useProjectsData({
    featuredOnly: true,
    enabled,
    realTime
  });
}

/**
 * Hook for fetching projects grouped by category
 */
export function useProjectsByCategory(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: PROJECTS_QUERY_KEYS.byCategory(),
    queryFn: fetchProjectsByCategory,
    enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  return {
    data: query.data ?? ({} as Record<ProjectCategory, Project[]>),
    isLoading: query.isLoading,
    error: query.error,
    isSuccess: query.isSuccess,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/**
 * Hook for fetching projects grouped by status
 */
export function useProjectsByStatus(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: PROJECTS_QUERY_KEYS.byStatus(),
    queryFn: fetchProjectsByStatus,
    enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  return {
    data: query.data ?? ({} as Record<ProjectStatus, Project[]>),
    isLoading: query.isLoading,
    error: query.error,
    isSuccess: query.isSuccess,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/**
 * Hook for fetching technologies used in projects
 */
export function useProjectTechnologies(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: PROJECTS_QUERY_KEYS.technologies(),
    queryFn: getProjectTechnologies,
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
 * Hook for fetching available project categories
 */
export function useProjectCategories(options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: PROJECTS_QUERY_KEYS.categories(),
    queryFn: getProjectCategories,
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
 * Hook for searching projects
 */
export function useSearchProjects(searchTerm: string, options: { enabled?: boolean } = {}) {
  const { enabled = true } = options;

  const query = useQuery({
    queryKey: PROJECTS_QUERY_KEYS.search(searchTerm),
    queryFn: () => searchProjects(searchTerm),
    enabled: enabled && searchTerm.length >= 2, // Only search with 2+ characters
    staleTime: 2 * 60 * 1000, // 2 minutes for search results
    gcTime: 5 * 60 * 1000,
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
 * Hook to invalidate all projects-related queries
 */
export function useInvalidateProjectsData() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    console.log('🔄 Invalidating projects data cache...');
    
    return queryClient.invalidateQueries({ 
      queryKey: PROJECTS_QUERY_KEYS.all 
    });
  }, [queryClient]);
}