/**
 * ErrorBoundary Component for About Section
 * 
 * Graceful error handling with fallback content and retry functionality
 * Displays user-friendly messages and maintains design consistency
 */

import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Button } from './index';

/**
 * ErrorFallback component for displaying errors gracefully
 * @param {Error} error - Error object
 * @param {string} section - Section name for context
 * @param {function} onRetry - Retry function
 * @param {string} className - Additional CSS classes
 */
export const ErrorFallback = ({ 
  error, 
  section = 'content', 
  onRetry, 
  className = '' 
}) => {
  const { isDark } = useTheme();

  return (
    <div className={`
      text-center p-8 md:p-12 rounded-2xl
      backdrop-blur-sm bg-white/10 dark:bg-black/10
      border border-red-200/50 dark:border-red-800/50
      ${className}
    `}>
      <div className="space-y-4">
        {/* Error Icon */}
        <div className={`
          w-16 h-16 mx-auto rounded-full flex items-center justify-center
          ${isDark 
            ? 'bg-red-500/20 text-red-400' 
            : 'bg-red-100 text-red-600'
          }
        `}>
          <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        </div>

        {/* Error Message */}
        <div className="space-y-2">
          <h3 className={`
            text-lg font-semibold
            ${isDark ? 'text-text-dark' : 'text-text-light'}
          `}>
            Unable to Load {section}
          </h3>
          
          <p className={`
            text-sm
            ${isDark ? 'text-text-dark/70' : 'text-text-light/70'}
          `}>
            {error?.message || 'Something went wrong. Please try again.'}
          </p>
        </div>

        {/* Retry Button */}
        {onRetry && (
          <div className="pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="text-sm"
            >
              Try Again
            </Button>
          </div>
        )}

        {/* Fallback Notice */}
        <div className={`
          text-xs pt-2 border-t border-current/20
          ${isDark ? 'text-text-dark/50' : 'text-text-light/50'}
        `}>
          Displaying fallback content below
        </div>
      </div>
    </div>
  );
};

export default ErrorFallback;