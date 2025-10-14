/**
 * React Query Provider
 * 
 * Sets up React Query client with optimized configuration for portfolio data
 * Includes error handling, retry logic, and development tools integration
 * 
 * @author Kalash Agnihotri
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ReactNode, useState } from 'react';
import { logger } from '@/lib/utils/errorLogging';

interface QueryProviderProps {
  children: ReactNode;
}

/**
 * Creates a pre-configured QueryClient with portfolio-specific settings
 */
function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Retry configuration
        retry: (failureCount, error) => {
          // Log retry attempts
          logger.warn(`Query retry attempt ${failureCount + 1}`, error as Error, {
            category: 'network',
            metadata: { failureCount }
          });
          
          // Don't retry on certain error types
          if (error instanceof Error) {
            const errorMessage = error.message.toLowerCase();
            
            // Don't retry on permission errors or missing documents
            if (
              errorMessage.includes('permission') ||
              errorMessage.includes('not found') ||
              errorMessage.includes('unauthenticated')
            ) {
              return false;
            }
          }
          
          // Retry up to 3 times for other errors
          return failureCount < 3;
        },
        
        // Retry delay with exponential backoff
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        
        // Cache configuration
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes (was cacheTime)
        
        // Refetch configuration
        refetchOnWindowFocus: false,
        refetchOnReconnect: 'always',
        refetchOnMount: 'always',
        
        // Network mode
        networkMode: 'online',
      },
      mutations: {
        // Retry mutations on network errors
        retry: (failureCount, error) => {
          if (error instanceof Error && error.message.includes('network')) {
            return failureCount < 2;
          }
          return false;
        },
        
        // Network mode for mutations
        networkMode: 'online',
      },
    },
  });
}

/**
 * React Query Provider component with development tools
 * 
 * @param props - Component props
 * @returns JSX element wrapping children with QueryClientProvider
 */
export function QueryProvider({ children }: QueryProviderProps) {
  // Create a stable QueryClient instance
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      
      {/* Development tools - only show in development */}
      {import.meta.env.DEV && (
        <ReactQueryDevtools 
          initialIsOpen={false}
        />
      )}
    </QueryClientProvider>
  );
}

/**
 * Hook to get the current QueryClient instance
 * Useful for advanced operations and testing
 */
export { useQueryClient } from '@tanstack/react-query';

/**
 * Utility function to prefetch all portfolio data
 * Useful for initial app load optimization
 */
export async function prefetchPortfolioData(queryClient: QueryClient): Promise<void> {
  console.log('🚀 Prefetching portfolio data...');
  
  try {
    // Import query functions
    const { fetchAboutData } = await import('@/lib/firebase/queries/getAbout');
    const { fetchSkillsData } = await import('@/lib/firebase/queries/getSkills');
    const { fetchExperienceData } = await import('@/lib/firebase/queries/getExperience');
    const { fetchProjectsData } = await import('@/lib/firebase/queries/getProjects');
    
    // Import query keys
    const { ABOUT_QUERY_KEYS } = await import('@/hooks/useAboutData');
    const { SKILLS_QUERY_KEYS } = await import('@/hooks/useSkillsData');
    const { EXPERIENCE_QUERY_KEYS } = await import('@/hooks/useExperienceData');
    const { PROJECTS_QUERY_KEYS } = await import('@/hooks/useProjectsData');
    
    // Prefetch all core data in parallel
    await Promise.all([
      queryClient.prefetchQuery({
        queryKey: ABOUT_QUERY_KEYS.main(),
        queryFn: fetchAboutData,
        staleTime: 5 * 60 * 1000,
      }),
      
      queryClient.prefetchQuery({
        queryKey: SKILLS_QUERY_KEYS.list(undefined, undefined),
        queryFn: () => fetchSkillsData(),
        staleTime: 5 * 60 * 1000,
      }),
      
      queryClient.prefetchQuery({
        queryKey: EXPERIENCE_QUERY_KEYS.list(undefined),
        queryFn: () => fetchExperienceData(),
        staleTime: 5 * 60 * 1000,
      }),
      
      queryClient.prefetchQuery({
        queryKey: PROJECTS_QUERY_KEYS.list(undefined, undefined, undefined),
        queryFn: () => fetchProjectsData(),
        staleTime: 5 * 60 * 1000,
      }),
    ]);
    
    console.log('✅ Portfolio data prefetch completed successfully');
    
  } catch (error) {
    console.error('❌ Error prefetching portfolio data:', error);
  }
}

/**
 * Utility function to clear all portfolio data cache
 * Useful for logout or data refresh scenarios
 */
export async function clearPortfolioCache(queryClient: QueryClient): Promise<void> {
  console.log('🧹 Clearing portfolio data cache...');
  
  try {
    await queryClient.clear();
    console.log('✅ Portfolio cache cleared successfully');
    
  } catch (error) {
    console.error('❌ Error clearing portfolio cache:', error);
  }
}

export default QueryProvider;