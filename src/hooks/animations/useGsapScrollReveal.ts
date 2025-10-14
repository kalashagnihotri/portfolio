/**
 * useGsapScrollReveal Hook
 * 
 * Animate elements on scroll with ScrollTrigger
 * Handles fade-in, slide-up animations with stagger support
 */

import { RefObject } from 'react';
import { gsapSafe, DURATIONS, EASES, STAGGERS, SCROLL_PRESETS } from './gsapConfig';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export interface ScrollRevealOptions {
  /**
   * Vertical offset for initial state (default: 50)
   */
  y?: number;
  
  /**
   * Horizontal offset for initial state (default: 0)
   */
  x?: number;
  
  /**
   * Animation delay in seconds (default: 0)
   */
  delay?: number;
  
  /**
   * Stagger delay between child elements (default: 0.12)
   */
  stagger?: number;
  
  /**
   * ScrollTrigger start position (default: "top 85%")
   */
  start?: string;
  
  /**
   * ScrollTrigger end position (default: "bottom 20%")
   */
  end?: string;
  
  /**
   * Animation duration (default: DURATIONS.entrance)
   */
  duration?: number;
  
  /**
   * Easing function (default: EASES.entrance)
   */
  ease?: string;
  
  /**
   * Only animate once (default: true)
   */
  once?: boolean;
  
  /**
   * Animate children individually (default: true)
   */
  animateChildren?: boolean;
  
  /**
   * Scrub animation with scroll (default: false)
   */
  scrub?: boolean | number;
  
  /**
   * Additional ScrollTrigger markers for debugging (default: false)
   */
  markers?: boolean;
}

/**
 * Scroll-triggered reveal animation hook
 * 
 * @param elementRef - Ref to the element or container to animate
 * @param options - Animation configuration options
 * 
 * @example
 * ```tsx
 * const sectionRef = useRef<HTMLElement>(null);
 * useGsapScrollReveal(sectionRef, {
 *   y: 60,
 *   stagger: 0.1,
 *   once: true
 * });
 * ```
 */
export const useGsapScrollReveal = (
  elementRef: RefObject<HTMLElement>,
  options: ScrollRevealOptions = {}
): void => {
  const {
    y = 50,
    x = 0,
    delay = 0,
    stagger = STAGGERS.normal,
    start = SCROLL_PRESETS.reveal.start,
    end = SCROLL_PRESETS.reveal.end,
    duration = DURATIONS.entrance,
    ease = EASES.entrance,
    once = true,
    animateChildren = true,
    scrub = false,
    markers = false,
  } = options;

  const prefersReducedMotion = usePrefersReducedMotion();

  useIsomorphicLayoutEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // Skip animations if user prefers reduced motion
    if (prefersReducedMotion) {
      gsapSafe.set(element, { opacity: 1, x: 0, y: 0 });
      if (animateChildren) {
        gsapSafe.set(element.children, { opacity: 1, x: 0, y: 0 });
      }
      return;
    }

    // Create GSAP context for cleanup
    const ctx = gsapSafe.context(() => {
      const targets = animateChildren ? element.children : element;

      // Set initial state
      gsapSafe.set(targets, {
        opacity: 0,
        x,
        y,
      });

      // Create scroll-triggered animation
      gsapSafe.to(targets, {
        opacity: 1,
        x: 0,
        y: 0,
        duration,
        ease,
        delay,
        stagger: animateChildren ? stagger : 0,
        scrollTrigger: {
          trigger: element,
          start,
          end,
          once,
          scrub,
          markers,
          toggleActions: once ? 'play none none none' : 'play none none reverse',
          onEnter: () => {
            // Optional callback for tracking
            if (import.meta.env.DEV) {
              console.log(`🎬 Scroll reveal triggered:`, element);
            }
          },
        },
      });
    }, elementRef);

    // Cleanup on unmount
    return () => {
      ctx.revert();
    };
  }, [
    elementRef,
    y,
    x,
    delay,
    stagger,
    start,
    end,
    duration,
    ease,
    once,
    animateChildren,
    scrub,
    markers,
    prefersReducedMotion,
  ]);
};

export default useGsapScrollReveal;
