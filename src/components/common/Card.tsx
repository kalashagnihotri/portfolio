/**
 * Card Component
 * 
 * Versatile card component for displaying content with consistent styling
 * Supports different variants, hover effects, and interactive states
 */

import React from 'react';
import { cn } from '@/lib/utils';
import type { ComponentWithChildren } from '@/types';

interface CardProps extends ComponentWithChildren {
  variant?: 'default' | 'bordered' | 'elevated' | 'neon' | 'glass';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  hoverable?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

const cardVariants = {
  default: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700',
  bordered: 'bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600',
  elevated: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg',
  neon: 'bg-gray-900/50 border border-cyan-400/30 shadow-[0_0_15px_rgba(0,255,255,0.1)] backdrop-blur-sm',
  glass: 'bg-white/10 dark:bg-black/10 border border-white/20 dark:border-white/10 backdrop-blur-md'
};

const paddingVariants = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6'
};

const roundedVariants = {
  none: '',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl'
};

/**
 * Card component for content display
 */
export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  rounded = 'lg',
  hoverable = false,
  clickable = false,
  onClick,
  header,
  footer,
  className,
  ...props
}) => {
  const handleClick = () => {
    if (clickable && onClick) {
      onClick();
    }
  };

  return (
    <div
      className={cn(
        // Base styles
        'relative overflow-hidden transition-all duration-200',
        
        // Variant styles
        cardVariants[variant],
        
        // Rounded styles
        roundedVariants[rounded],
        
        // Interactive states
        hoverable && 'hover:shadow-lg hover:-translate-y-1',
        clickable && 'cursor-pointer hover:shadow-lg',
        variant === 'neon' && hoverable && 'hover:shadow-[0_0_25px_rgba(0,255,255,0.2)]',
        
        // Custom className
        className
      )}
      onClick={handleClick}
      {...props}
    >
      {/* Header */}
      {header && (
        <div className={cn(
          'border-b border-gray-200 dark:border-gray-700',
          variant === 'neon' && 'border-cyan-400/20',
          paddingVariants[padding],
          'pb-3'
        )}>
          {header}
        </div>
      )}

      {/* Content */}
      <div className={cn(
        paddingVariants[padding],
        header && footer ? 'py-4' : '',
        header && !footer ? 'pt-4' : '',
        !header && footer ? 'pb-4' : ''
      )}>
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className={cn(
          'border-t border-gray-200 dark:border-gray-700',
          variant === 'neon' && 'border-cyan-400/20',
          paddingVariants[padding],
          'pt-3'
        )}>
          {footer}
        </div>
      )}
    </div>
  );
};