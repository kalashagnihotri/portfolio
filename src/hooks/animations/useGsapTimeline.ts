/**
 * useGsapTimeline Hook
 * 
 * Simplified GSAP timeline creation with auto-cleanup
 * Perfect for complex sequential animations
 */

import { useRef, DependencyList } from 'react';
import { gsapSafe } from './gsapConfig';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export interface TimelineConfig {
  /**
   * Timeline defaults
   */
  defaults?: gsap.TweenVars;
  
  /**
   * Auto-play timeline on mount (default: true)
   */
  autoplay?: boolean;
  
  /**
   * Repeat count (-1 for infinite, default: 0)
   */
  repeat?: number;
  
  /**
   * Yoyo effect (default: false)
   */
  yoyo?: boolean;
  
  /**
   * Timeline delay (default: 0)
   */
  delay?: number;
  
  /**
   * Enable debug logging (default: false)
   */
  debug?: boolean;
  
  /**
   * Pause timeline if user prefers reduced motion (default: true)
   */
  respectReducedMotion?: boolean;
}

/**
 * Create a GSAP timeline with automatic cleanup
 * 
 * @param config - Timeline configuration
 * @param deps - Dependency array (when to recreate timeline)
 * @returns GSAP timeline instance
 * 
 * @example
 * ```tsx
 * const tl = useGsapTimeline({ debug: true }, []);
 * 
 * useEffect(() => {
 *   if (!tl.current) return;
 *   
 *   tl.current
 *     .from('.hero-text', { opacity: 0, y: 40 })
 *     .to('.hero-image', { scale: 1.1 }, '<0.5');
 * }, [tl]);
 * ```
 */
export const useGsapTimeline = (
  config: TimelineConfig = {},
  deps?: DependencyList
): React.MutableRefObject<gsap.core.Timeline | null> => {
  const {
    defaults,
    autoplay = true,
    repeat = 0,
    yoyo = false,
    delay = 0,
    debug = false,
    respectReducedMotion = true,
  } = config;

  const timelineRef = useRef<any>(null);
  const ctxRef = useRef<any>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useIsomorphicLayoutEffect(() => {
    // Skip or pause timeline if user prefers reduced motion
    if (respectReducedMotion && prefersReducedMotion) {
      if (debug) {
        console.log('⏸️ Timeline paused: user prefers reduced motion');
      }
      return;
    }

    // Create GSAP context for cleanup
    ctxRef.current = gsapSafe.context(() => {
      // Create timeline
      timelineRef.current = gsapSafe.timeline({
        defaults,
        repeat,
        yoyo,
        delay,
        paused: !autoplay,
        onStart: () => {
          if (debug) {
            console.log('▶️ Timeline started');
          }
        },
        onComplete: () => {
          if (debug) {
            console.log('✅ Timeline completed');
          }
        },
        onRepeat: () => {
          if (debug) {
            console.log('🔁 Timeline repeating');
          }
        },
      });

      if (debug) {
        console.log('🎬 Timeline created:', timelineRef.current);
      }
    });

    // Cleanup
    return () => {
      if (debug) {
        console.log('🧹 Timeline cleanup');
      }
      
      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
      
      if (ctxRef.current) {
        ctxRef.current.revert();
        ctxRef.current = null;
      }
    };
  }, deps || [defaults, autoplay, repeat, yoyo, delay, debug, respectReducedMotion, prefersReducedMotion]);

  return timelineRef;
};

export default useGsapTimeline;
