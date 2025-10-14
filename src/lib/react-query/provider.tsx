/**
 * React Query Provider Component
 * 
 * Wrapper component that provides React Query client to the app
 * Includes development tools and error boundaries
 */

import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { createQueryClient, DEVTOOLS_CONFIG } from './config';
import type { ComponentWithChildren } from '@/types';

// Create query client instance
const queryClient = createQueryClient();

/**
 * React Query Provider component
 * @param children - Child components
 */
export const ReactQueryProvider: React.FC<ComponentWithChildren> = ({ children }) => {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* Development tools - only in development */}
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools
          initialIsOpen={DEVTOOLS_CONFIG.initialIsOpen}
          buttonPosition={DEVTOOLS_CONFIG.buttonPosition}
        />
      )}
    </QueryClientProvider>
  );
};

export { queryClient };