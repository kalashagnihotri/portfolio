/**
 * GSAP Configuration
 * 
 * Central GSAP setup with plugin registration and SSR-safe initialization
 * All animation hooks should import gsap from this file
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { TextPlugin } from 'gsap/TextPlugin';

// SSR-safe check
const isBrowser = typeof window !== 'undefined';

if (isBrowser) {
  // Register GSAP plugins
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, TextPlugin);

  // Set global GSAP defaults
  gsap.defaults({
    duration: 0.6,
    ease: 'power3.out',
    overwrite: 'auto',
  });

  // Configure ScrollTrigger defaults
  ScrollTrigger.defaults({
    toggleActions: 'play none none reverse',
    markers: false, // Set to true for debugging
  });
}

/**
 * SSR-safe GSAP instance
 * Returns mock functions if window is not available (server-side)
 */
export const gsapSafe = isBrowser
  ? gsap
  : {
      to: () => ({}),
      from: () => ({}),
      fromTo: () => ({}),
      timeline: () => ({
        to: () => ({}),
        from: () => ({}),
        fromTo: () => ({}),
        add: () => ({}),
        kill: () => ({}),
      }),
      context: () => ({
        add: () => ({}),
        revert: () => {},
      }),
      set: () => ({}),
      quickTo: () => () => ({}),
      registerPlugin: () => {},
    };

/**
 * Animation duration constants
 * Based on detailed_animations.md specifications
 */
export const DURATIONS = {
  micro: 0.15,
  fast: 0.3,
  text: 0.6,
  entrance: 1.0,
  scene: 1.5,
  typewriter: 0.03,
  orbit: 8.0,
  glow: 3.0,
  timeline: 1.2,
  draw: 0.6,
} as const;

/**
 * Easing constants
 */
export const EASES = {
  entrance: 'power3.out',
  transition: 'power2.inOut',
  pop: 'back.out(1.7)',
  smooth: 'sine.inOut',
  elastic: 'elastic.out(1, 0.3)',
  sharp: 'power3.inOut',
  linear: 'none',
} as const;

/**
 * Stagger constants
 */
export const STAGGERS = {
  fast: 0.08,
  normal: 0.12,
  slow: 0.2,
  text: 0.03,
} as const;

/**
 * ScrollTrigger configuration presets
 */
export const SCROLL_PRESETS = {
  reveal: {
    start: 'top 85%',
    end: 'bottom 20%',
    once: true,
  },
  pin: {
    start: 'top top',
    end: 'bottom top',
    pin: true,
    scrub: 1,
  },
  parallax: {
    start: 'top bottom',
    end: 'bottom top',
    scrub: 1,
  },
} as const;

export default gsapSafe;
