/**
 * Loader Component
 * 
 * Loading indicators with multiple styles and sizes
 * Supports different animations and theme awareness
 */

import React from 'react';
import { cn } from '@/lib/utils';
import type { BaseComponentProps } from '@/types';

interface LoaderProps extends BaseComponentProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'spinner' | 'dots' | 'pulse' | 'bars' | 'neon';
  color?: 'primary' | 'secondary' | 'accent' | 'white';
  text?: string;
  fullScreen?: boolean;
}

const sizeVariants = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-12 h-12'
};

const colorVariants = {
  primary: 'text-blue-600',
  secondary: 'text-gray-600',
  accent: 'text-cyan-400',
  white: 'text-white'
};

/**
 * Spinner loader component
 */
const SpinnerLoader: React.FC<{ size: string; color: string }> = ({ size, color }) => (
  <svg
    className={cn('animate-spin', size, color)}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

/**
 * Dots loader component
 */
const DotsLoader: React.FC<{ size: string; color: string }> = ({ size, color }) => (
  <div className="flex space-x-1">
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        className={cn(
          'rounded-full animate-pulse',
          size.replace('w-', 'w-').replace('h-', 'h-').replace(/\d+/, '2'),
          color,
          'bg-current'
        )}
        style={{
          animationDelay: `${i * 0.2}s`,
          animationDuration: '1.4s'
        }}
      />
    ))}
  </div>
);

/**
 * Pulse loader component
 */
const PulseLoader: React.FC<{ size: string; color: string }> = ({ size, color }) => (
  <div className={cn('rounded-full animate-pulse bg-current', size, color)} />
);

/**
 * Bars loader component
 */
const BarsLoader: React.FC<{ size: string; color: string }> = ({ size, color }) => (
  <div className="flex space-x-1 items-end">
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        className={cn(
          'bg-current animate-bounce',
          'w-1',
          size.includes('sm') ? 'h-3' : size.includes('md') ? 'h-4' : size.includes('lg') ? 'h-6' : 'h-8',
          color
        )}
        style={{
          animationDelay: `${i * 0.15}s`,
          animationDuration: '1.4s'
        }}
      />
    ))}
  </div>
);

/**
 * Neon loader component
 */
const NeonLoader: React.FC<{ size: string }> = ({ size }) => (
  <div className="relative">
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-transparent',
        'border-t-cyan-400 border-r-cyan-400',
        'shadow-[0_0_15px_rgba(0,255,255,0.5)]',
        size
      )}
    />
    <div
      className={cn(
        'absolute inset-0 animate-spin rounded-full border-2 border-transparent',
        'border-b-purple-400 border-l-purple-400',
        'shadow-[0_0_15px_rgba(147,51,234,0.5)]',
        size
      )}
      style={{ animationDirection: 'reverse', animationDuration: '2s' }}
    />
  </div>
);

/**
 * Main Loader component
 */
export const Loader: React.FC<LoaderProps> = ({
  size = 'md',
  variant = 'spinner',
  color = 'primary',
  text,
  fullScreen = false,
  className,
  ...props
}) => {
  const sizeClass = sizeVariants[size];
  const colorClass = variant === 'neon' ? '' : colorVariants[color];

  const renderLoader = () => {
    switch (variant) {
      case 'dots':
        return <DotsLoader size={sizeClass} color={colorClass} />;
      case 'pulse':
        return <PulseLoader size={sizeClass} color={colorClass} />;
      case 'bars':
        return <BarsLoader size={sizeClass} color={colorClass} />;
      case 'neon':
        return <NeonLoader size={sizeClass} />;
      default:
        return <SpinnerLoader size={sizeClass} color={colorClass} />;
    }
  };

  const content = (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        className
      )}
      {...props}
    >
      {renderLoader()}
      {text && (
        <p className={cn(
          'text-sm font-medium',
          variant === 'neon' ? 'text-cyan-400' : colorClass
        )}>
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
};