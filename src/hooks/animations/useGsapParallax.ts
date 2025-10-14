/**
 * useGsapParallax Hook
 * 
 * Apply parallax motion effects based on scroll or cursor position
 * Supports both scroll-based and cursor-based parallax
 */

import { RefObject } from 'react';
import { gsapSafe, SCROLL_PRESETS } from './gsapConfig';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';
import { useMousePosition } from './useMousePosition';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export type ParallaxMode = 'scroll' | 'cursor' | 'both';

export interface ParallaxConfig {
  /**
   * Parallax mode (default: 'scroll')
   */
  mode?: ParallaxMode;
  
  /**
   * Parallax speed ratio for scroll (default: 0.5)
   * 0.5 = moves at half speed, 1 = same speed, 2 = double speed
   */
  speed?: number;
  
  /**
   * Parallax intensity for cursor (default: 20)
   * Max pixel movement from center
   */
  intensity?: number;
  
  /**
   * Direction: 'vertical', 'horizontal', or 'both' (default: 'vertical')
   */
  direction?: 'vertical' | 'horizontal' | 'both';
  
  /**
   * ScrollTrigger start (default: 'top bottom')
   */
  start?: string;
  
  /**
   * ScrollTrigger end (default: 'bottom top')
   */
  end?: string;
  
  /**
   * Scrub smoothness (default: 1)
   */
  scrub?: boolean | number;
  
  /**
   * Enable ease for cursor parallax (default: true)
   */
  ease?: boolean;
  
  /**
   * Ease duration for cursor parallax (default: 0.5)
   */
  easeDuration?: number;
}

/**
 * Apply parallax effect to element
 * 
 * @param elementRef - Ref to element to parallax
 * @param config - Parallax configuration
 * 
 * @example
 * ```tsx
 * // Scroll-based parallax
 * const bgRef = useRef<HTMLDivElement>(null);
 * useGsapParallax(bgRef, { speed: 0.5 });
 * 
 * // Cursor-based parallax
 * const cardRef = useRef<HTMLDivElement>(null);
 * useGsapParallax(cardRef, {
 *   mode: 'cursor',
 *   intensity: 30,
 *   direction: 'both'
 * });
 * ```
 */
export const useGsapParallax = (
  elementRef: RefObject<HTMLElement>,
  config: ParallaxConfig = {}
): void => {
  const {
    mode = 'scroll',
    speed = 0.5,
    intensity = 20,
    direction = 'vertical',
    start = SCROLL_PRESETS.parallax.start,
    end = SCROLL_PRESETS.parallax.end,
    scrub = 1,
    ease = true,
    easeDuration = 0.5,
  } = config;

  const mousePosition = useMousePosition({
    enabled: mode === 'cursor' || mode === 'both',
  });
  
  const prefersReducedMotion = usePrefersReducedMotion();

  // Scroll-based parallax
  useIsomorphicLayoutEffect(() => {
    const element = elementRef.current;
    if (!element || (mode !== 'scroll' && mode !== 'both')) return;
    if (prefersReducedMotion) return;

    const ctx = gsapSafe.context(() => {
      // Calculate movement based on direction and speed
      const movement = 100 * (1 - speed);

      const animationVars: any = {
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start,
          end,
          scrub,
        },
      };

      if (direction === 'vertical' || direction === 'both') {
        animationVars.yPercent = movement;
      }

      if (direction === 'horizontal' || direction === 'both') {
        animationVars.xPercent = movement;
      }

      gsapSafe.to(element, animationVars);
    }, elementRef);

    return () => {
      ctx.revert();
    };
  }, [elementRef, mode, speed, direction, start, end, scrub, prefersReducedMotion]);

  // Cursor-based parallax
  useIsomorphicLayoutEffect(() => {
    const element = elementRef.current;
    if (!element || (mode !== 'cursor' && mode !== 'both')) return;
    if (prefersReducedMotion) return;

    const animationVars: any = {
      ease: ease ? 'power2.out' : 'none',
      duration: ease ? easeDuration : 0,
    };

    if (direction === 'vertical' || direction === 'both') {
      animationVars.y = mousePosition.yPercent * intensity;
    }

    if (direction === 'horizontal' || direction === 'both') {
      animationVars.x = mousePosition.xPercent * intensity;
    }

    gsapSafe.to(element, animationVars);
  }, [
    elementRef,
    mode,
    intensity,
    direction,
    ease,
    easeDuration,
    mousePosition.xPercent,
    mousePosition.yPercent,
    prefersReducedMotion,
  ]);
};

export default useGsapParallax;
