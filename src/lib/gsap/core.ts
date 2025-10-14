/**
 * GSAP Animation Utilities
 * 
 * Core utilities and configurations for GSAP animations
 * Provides consistent animation patterns and performance optimizations
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

/**
 * Default animation configurations
 */
export const ANIMATION_CONFIG = {
  durations: {
    fast: 0.3,
    normal: 0.6,
    slow: 1.0,
    verySlow: 1.5
  },
  eases: {
    smooth: 'power2.out',
    bounce: 'back.out(1.7)',
    elastic: 'elastic.out(1, 0.3)',
    sharp: 'power3.inOut',
    gentle: 'sine.inOut'
  },
  staggers: {
    fast: 0.1,
    normal: 0.2,
    slow: 0.3
  }
} as const;

/**
 * Check if user prefers reduced motion
 * @returns {boolean} True if reduced motion is preferred
 */
export const prefersReducedMotion = (): boolean => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Create a GSAP context with automatic cleanup
 * @param callback - Function containing GSAP animations
 * @param scope - Element scope for the context
 * @returns Cleanup function
 */
export const createAnimationContext = (
  callback: () => void,
  scope?: Element | React.RefObject<Element>
): (() => void) => {
  const ctx = gsap.context(callback, scope);
  return () => ctx.revert();
};

/**
 * Refresh ScrollTrigger instances
 * Call this when dynamic content changes layout
 */
export const refreshScrollTrigger = (): void => {
  ScrollTrigger.refresh();
};

/**
 * Kill all ScrollTrigger instances for cleanup
 */
export const killAllScrollTriggers = (): void => {
  ScrollTrigger.killAll();
};

/**
 * Set responsive duration based on screen size
 * @param baseDuration - Base animation duration
 * @returns Adjusted duration for current viewport
 */
export const getResponsiveDuration = (baseDuration: number): number => {
  const isMobile = window.innerWidth < 768;
  return isMobile ? baseDuration * 0.8 : baseDuration;
};

/**
 * Common animation presets
 */
export const ANIMATION_PRESETS = {
  fadeIn: {
    from: { opacity: 0 },
    to: { opacity: 1, duration: ANIMATION_CONFIG.durations.normal, ease: ANIMATION_CONFIG.eases.smooth }
  },
  fadeInUp: {
    from: { opacity: 0, y: 30 },
    to: { opacity: 1, y: 0, duration: ANIMATION_CONFIG.durations.normal, ease: ANIMATION_CONFIG.eases.smooth }
  },
  fadeInDown: {
    from: { opacity: 0, y: -30 },
    to: { opacity: 1, y: 0, duration: ANIMATION_CONFIG.durations.normal, ease: ANIMATION_CONFIG.eases.smooth }
  },
  fadeInLeft: {
    from: { opacity: 0, x: -30 },
    to: { opacity: 1, x: 0, duration: ANIMATION_CONFIG.durations.normal, ease: ANIMATION_CONFIG.eases.smooth }
  },
  fadeInRight: {
    from: { opacity: 0, x: 30 },
    to: { opacity: 1, x: 0, duration: ANIMATION_CONFIG.durations.normal, ease: ANIMATION_CONFIG.eases.smooth }
  },
  scaleIn: {
    from: { opacity: 0, scale: 0.8 },
    to: { opacity: 1, scale: 1, duration: ANIMATION_CONFIG.durations.normal, ease: ANIMATION_CONFIG.eases.bounce }
  },
  rotateIn: {
    from: { opacity: 0, rotation: 180, scale: 0 },
    to: { opacity: 1, rotation: 0, scale: 1, duration: ANIMATION_CONFIG.durations.slow, ease: ANIMATION_CONFIG.eases.bounce }
  },
  slideInUp: {
    from: { y: '100%', opacity: 0 },
    to: { y: '0%', opacity: 1, duration: ANIMATION_CONFIG.durations.normal, ease: ANIMATION_CONFIG.eases.smooth }
  }
} as const;

/**
 * Apply animation preset to element(s)
 * @param elements - Target element(s)
 * @param preset - Animation preset name
 * @param options - Additional GSAP options
 */
export const applyPreset = (
  elements: gsap.TweenTarget,
  preset: keyof typeof ANIMATION_PRESETS,
  options: gsap.TweenVars = {}
): gsap.core.Tween => {
  const presetConfig = ANIMATION_PRESETS[preset];
  
  // Set initial state
  gsap.set(elements, presetConfig.from);
  
  // Animate to target state
  return gsap.to(elements, { ...presetConfig.to, ...options });
};

/**
 * Create staggered animation with preset
 * @param elements - Target elements array
 * @param preset - Animation preset name
 * @param staggerAmount - Total stagger duration
 * @param options - Additional GSAP options
 */
export const applyStaggeredPreset = (
  elements: gsap.TweenTarget[],
  preset: keyof typeof ANIMATION_PRESETS,
  staggerAmount: number = ANIMATION_CONFIG.staggers.normal,
  options: gsap.TweenVars = {}
): gsap.core.Tween => {
  const presetConfig = ANIMATION_PRESETS[preset];
  
  // Set initial state for all elements
  gsap.set(elements, presetConfig.from);
  
  // Animate with stagger
  return gsap.to(elements, {
    ...presetConfig.to,
    stagger: staggerAmount,
    ...options
  });
};