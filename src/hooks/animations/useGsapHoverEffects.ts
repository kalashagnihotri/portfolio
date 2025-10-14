/**
 * useGsapHoverEffects Hook
 * 
 * Add hover scale and glow animations to elements
 * Uses GSAP quickTo for smooth, optimized transitions
 */

import { RefObject, useEffect } from 'react';
import { gsapSafe, DURATIONS, EASES } from './gsapConfig';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export interface HoverEffectsConfig {
  /**
   * Scale on hover (default: 1.05)
   */
  scale?: number;
  
  /**
   * Rotation on hover in degrees (default: 0)
   */
  rotation?: number;
  
  /**
   * Glow color (CSS color value)
   */
  glowColor?: string;
  
  /**
   * Glow intensity (0-1, default: 0.5)
   */
  glowIntensity?: number;
  
  /**
   * Animation duration (default: DURATIONS.fast)
   */
  duration?: number;
  
  /**
   * Easing function (default: EASES.transition)
   */
  ease?: string;
  
  /**
   * Enable continuous pulse animation (default: false)
   */
  pulse?: boolean;
  
  /**
   * Pulse duration (default: 2.0)
   */
  pulseDuration?: number;
  
  /**
   * 3D tilt effect based on cursor position (default: false)
   */
  tilt?: boolean;
  
  /**
   * Max tilt angle in degrees (default: 10)
   */
  tiltAmount?: number;
}

/**
 * Add hover effects to elements with GSAP
 * 
 * @param elementsRef - Ref to single element or array of elements
 * @param config - Hover effect configuration
 * 
 * @example
 * ```tsx
 * const cardRef = useRef<HTMLDivElement>(null);
 * useGsapHoverEffects(cardRef, {
 *   scale: 1.1,
 *   glowColor: 'var(--accent-cyan)',
 *   tilt: true
 * });
 * ```
 */
export const useGsapHoverEffects = (
  elementsRef: RefObject<HTMLElement> | RefObject<HTMLElement[]>,
  config: HoverEffectsConfig = {}
): void => {
  const {
    scale = 1.05,
    rotation = 0,
    glowColor,
    glowIntensity = 0.5,
    duration = DURATIONS.fast,
    ease = EASES.transition,
    pulse = false,
    pulseDuration = 2.0,
    tilt = false,
    tiltAmount = 10,
  } = config;

  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    // Get elements (handle both single and array refs)
    const elements = Array.isArray(elementsRef.current)
      ? elementsRef.current
      : elementsRef.current
      ? [elementsRef.current]
      : [];

    if (elements.length === 0) return;

    // Skip hover effects if user prefers reduced motion (keep pulse if enabled)
    const skipHover = prefersReducedMotion && !pulse;

    // Create GSAP context
    const ctx = gsapSafe.context(() => {
      elements.forEach((element) => {
        if (!element) return;

        // Pulse animation (independent of hover)
        if (pulse) {
          gsapSafe.to(element, {
            scale: scale * 0.95,
            duration: pulseDuration,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }

        if (skipHover) return;

        // Create quickTo functions for smooth transitions
        const quickToScale = gsapSafe.quickTo(element, 'scale', {
          duration,
          ease,
        });

        const quickToRotation = gsapSafe.quickTo(element, 'rotation', {
          duration,
          ease,
        });

        // Mouse enter handler
        const handleMouseEnter = () => {
          quickToScale(scale);
          
          if (rotation !== 0) {
            quickToRotation(rotation);
          }

          // Apply glow effect
          if (glowColor) {
            gsapSafe.to(element, {
              boxShadow: `0 0 ${20 * glowIntensity}px ${glowColor}, 0 0 ${
                40 * glowIntensity
              }px ${glowColor}`,
              duration,
              ease,
            });
          }
        };

        // Mouse leave handler
        const handleMouseLeave = () => {
          quickToScale(pulse ? scale * 0.95 : 1);
          
          if (rotation !== 0) {
            quickToRotation(0);
          }

          // Remove glow
          if (glowColor) {
            gsapSafe.to(element, {
              boxShadow: 'none',
              duration,
              ease,
            });
          }
        };

        // Mouse move handler for tilt effect
        const handleMouseMove = (e: MouseEvent) => {
          if (!tilt) return;

          const rect = element.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;

          const rotateX = ((y - centerY) / centerY) * -tiltAmount;
          const rotateY = ((x - centerX) / centerX) * tiltAmount;

          gsapSafe.to(element, {
            rotateX,
            rotateY,
            duration: duration * 0.5,
            ease,
            transformPerspective: 1000,
          });
        };

        // Reset tilt on mouse leave
        const handleTiltReset = () => {
          if (!tilt) return;

          gsapSafe.to(element, {
            rotateX: 0,
            rotateY: 0,
            duration,
            ease,
          });
        };

        // Add event listeners
        element.addEventListener('mouseenter', handleMouseEnter);
        element.addEventListener('mouseleave', handleMouseLeave);
        
        if (tilt) {
          element.addEventListener('mousemove', handleMouseMove);
          element.addEventListener('mouseleave', handleTiltReset);
        }

        // Store cleanup functions
        (element as any)._hoverCleanup = () => {
          element.removeEventListener('mouseenter', handleMouseEnter);
          element.removeEventListener('mouseleave', handleMouseLeave);
          
          if (tilt) {
            element.removeEventListener('mousemove', handleMouseMove);
            element.removeEventListener('mouseleave', handleTiltReset);
          }
        };
      });
    });

    // Cleanup
    return () => {
      elements.forEach((element) => {
        if (element && (element as any)._hoverCleanup) {
          (element as any)._hoverCleanup();
        }
      });
      ctx.revert();
    };
  }, [
    elementsRef,
    scale,
    rotation,
    glowColor,
    glowIntensity,
    duration,
    ease,
    pulse,
    pulseDuration,
    tilt,
    tiltAmount,
    prefersReducedMotion,
  ]);
};

export default useGsapHoverEffects;
