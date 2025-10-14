/**
 * Animation Hooks Index
 * 
 * Central export point for all GSAP animation hooks
 * Import from this file to keep imports clean and consistent
 */

// Configuration and utilities
export * from './gsapConfig';
export * from './useIsomorphicLayoutEffect';
export * from './useMousePosition';
export * from './usePrefersReducedMotion';

// Main animation hooks
export * from './useGsapScrollReveal';
export * from './useGsapHoverEffects';
export * from './useGsapTimeline';
export * from './useGsapParallax';
export * from './useGsapThemeReactivity';

// Default exports
export { default as gsapSafe } from './gsapConfig';
export { default as useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';
export { default as useMousePosition } from './useMousePosition';
export { default as usePrefersReducedMotion } from './usePrefersReducedMotion';
export { default as useGsapScrollReveal } from './useGsapScrollReveal';
export { default as useGsapHoverEffects } from './useGsapHoverEffects';
export { default as useGsapTimeline } from './useGsapTimeline';
export { default as useGsapParallax } from './useGsapParallax';
export { default as useGsapThemeReactivity } from './useGsapThemeReactivity';
