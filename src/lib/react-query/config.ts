/**
 * React Query Configuration and Setup
 * 
 * Central configuration for data fetching, caching, and synchronization
 * Provides optimized query client with Firestore integration
 */

import { QueryClient, QueryCache, MutationCache } from '@tanstack/react-query';
import type { FirebaseError } from '@/types';

/**
 * Default React Query configuration
 */
const queryConfig = {
  queries: {
    // Cache for 5 minutes by default
    staleTime: 5 * 60 * 1000,
    // Keep in cache for 10 minutes
    gcTime: 10 * 60 * 1000,
    // Retry failed queries 2 times
    retry: 2,
    // Don't refetch on window focus by default
    refetchOnWindowFocus: false,
    // Don't refetch on mount if data exists and is fresh
    refetchOnMount: false,
    // Refetch on network reconnect
    refetchOnReconnect: true
  },
  mutations: {
    // Retry mutations once
    retry: 1
  }
};

/**
 * Error handler for React Query
 */
const errorHandler = (error: unknown) => {
  const firebaseError = error as FirebaseError;
  
  // Log error for debugging
  console.error('Query Error:', {
    code: firebaseError.code,
    message: firebaseError.message,
    timestamp: new Date().toISOString()
  });

  // You can add global error handling here
  // e.g., toast notifications, error tracking
};

/**
 * Create optimized Query Client instance
 */
export const createQueryClient = (): QueryClient => {
  return new QueryClient({
    defaultOptions: queryConfig,
    queryCache: new QueryCache({
      onError: errorHandler
    }),
    mutationCache: new MutationCache({
      onError: errorHandler
    })
  });
};

/**
 * Query keys factory for consistent cache management
 */
export const QUERY_KEYS = {
  // About data
  about: ['about'] as const,
  
  // Skills queries
  skills: {
    all: ['skills'] as const,
    byCategory: (category: string) => ['skills', 'category', category] as const,
    featured: ['skills', 'featured'] as const,
    stats: ['skills', 'stats'] as const
  },
  
  // Projects queries
  projects: {
    all: ['projects'] as const,
    byCategory: (category: string) => ['projects', 'category', category] as const,
    byStatus: (status: string) => ['projects', 'status', status] as const,
    featured: ['projects', 'featured'] as const,
    search: (query: string) => ['projects', 'search', query] as const,
    stats: ['projects', 'stats'] as const
  },
  
  // Experience queries
  experience: {
    all: ['experience'] as const,
    byType: (type: string) => ['experience', 'type', type] as const,
    current: ['experience', 'current'] as const,
    years: ['experience', 'years'] as const
  },
  
  // Contact queries
  contact: ['contact'] as const
} as const;

/**
 * Cache invalidation utilities
 */
export const CACHE_UTILS = {
  /**
   * Invalidate all queries for a specific collection
   */
  invalidateCollection: async (queryClient: QueryClient, collection: keyof typeof QUERY_KEYS) => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS[collection] as readonly unknown[]
    });
  },

  /**
   * Clear all cached data
   */
  clearCache: async (queryClient: QueryClient) => {
    await queryClient.clear();
  },

  /**
   * Prefetch data for better UX
   */
  prefetchCollection: async (
    queryClient: QueryClient, 
    queryKey: readonly unknown[], 
    queryFn: () => Promise<unknown>
  ) => {
    await queryClient.prefetchQuery({
      queryKey,
      queryFn
    });
  }
};

/**
 * Development-only query devtools configuration
 */
export const DEVTOOLS_CONFIG = {
  initialIsOpen: false,
  buttonPosition: 'bottom-right' as const
};

/**
 * Real-time subscription utilities for Firestore
 */
export const REALTIME_UTILS = {
  /**
   * Create subscription key for real-time updates
   */
  createSubscriptionKey: (collection: string, documentId?: string): string => {
    return documentId ? `${collection}/${documentId}` : collection;
  },

  /**
   * Check if query should use real-time updates
   */
  shouldUseRealtime: (queryKey: readonly unknown[]): boolean => {
    // Enable real-time for specific collections
    const realtimeCollections = ['about', 'contact'];
    return realtimeCollections.some(collection => 
      queryKey.includes(collection)
    );
  }
};