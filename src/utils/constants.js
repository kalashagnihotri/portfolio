/**
 * Application Constants
 * 
 * Centralized configuration values and constants
 * Used throughout the application for consistency
 */

// Theme configuration
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
};

// Animation configuration
export const ANIMATION_CONFIG = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500
  },
  easing: {
    easeOut: 'ease-out',
    easeIn: 'ease-in',
    easeInOut: 'ease-in-out'
  }
};

// Breakpoints (matching Tailwind config)
export const BREAKPOINTS = {
  xs: 475,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
};

// Color palette
export const COLORS = {
  neonCyan: '#00ffff',
  electricPurple: '#9b59b6',
  dark: '#0d0d0d',
  light: '#fefefe'
};

// Firebase collections
export const COLLECTIONS = {
  ABOUT_ME: 'aboutMe',
  SKILLS: 'skills',
  EXPERIENCE: 'experience', 
  PROJECTS: 'projects',
  CONTACT: 'contact'
};

// Component sizes
export const SIZES = {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
  xl: 'xl'
};

// Button variants
export const BUTTON_VARIANTS = {
  primary: 'primary',
  secondary: 'secondary',
  outline: 'outline',
  ghost: 'ghost'
};

// Card backgrounds
export const SECTION_BACKGROUNDS = {
  default: 'default',
  alternate: 'alternate',
  gradient: 'gradient'
};