/**
 * Typewriter Text Animation Component
 * 
 * Animated text component that types characters one by one
 * Supports cursor, delays, and completion callbacks
 */

import React, { useEffect, useRef } from 'react';
import { createTypewriterAnimation } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import type { BaseComponentProps } from '@/types';

interface TypewriterTextProps extends BaseComponentProps {
  text: string;
  duration?: number;
  delay?: number;
  cursor?: boolean;
  onComplete?: () => void;
}

/**
 * Typewriter text animation component
 */
export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  duration = 2,
  delay = 0,
  cursor = true,
  onComplete,
  className,
  ...props
}) => {
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!textRef.current) return;

    const timer = setTimeout(() => {
      if (textRef.current) {
        createTypewriterAnimation(textRef.current, text, {
          duration,
          cursor,
          onComplete
        });
      }
    }, delay * 1000);

    return () => clearTimeout(timer);
  }, [text, duration, delay, cursor, onComplete]);

  return (
    <span
      ref={textRef}
      className={cn('inline-block', className)}
      {...props}
    />
  );
};