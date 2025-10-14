/**
 * useGsapThemeReactivity Hook
 * 
 * Animate theme transitions smoothly with GSAP
 * Updates CSS variables and element styles when theme changes
 */

import { useEffect } from 'react';
import { gsapSafe, DURATIONS, EASES } from './gsapConfig';

export interface ThemeColors {
  /**
   * Primary accent color
   */
  accent?: string;
  
  /**
   * Background color
   */
  background?: string;
  
  /**
   * Text color
   */
  text?: string;
  
  /**
   * Secondary accent color
   */
  accentSecondary?: string;
  
  /**
   * Border color
   */
  border?: string;
}

export interface ThemeReactivityConfig {
  /**
   * Animation duration (default: 0.5)
   */
  duration?: number;
  
  /**
   * Easing function (default: EASES.smooth)
   */
  ease?: string;
  
  /**
   * Animate CSS custom properties (default: true)
   */
  animateCSSVars?: boolean;
  
  /**
   * CSS variable prefix (default: '--')
   */
  cssVarPrefix?: string;
}

/**
 * Animate theme color changes with GSAP
 * 
 * @param isDark - Current theme state
 * @param lightColors - Colors for light theme
 * @param darkColors - Colors for dark theme
 * @param config - Animation configuration
 * 
 * @example
 * ```tsx
 * const { isDark } = useTheme();
 * 
 * useGsapThemeReactivity(
 *   isDark,
 *   {
 *     accent: '#00ffff',
 *     background: '#ffffff',
 *     text: '#000000'
 *   },
 *   {
 *     accent: '#9b59b6',
 *     background: '#0a0a0a',
 *     text: '#ffffff'
 *   }
 * );
 * ```
 */
export const useGsapThemeReactivity = (
  isDark: boolean,
  lightColors: ThemeColors,
  darkColors: ThemeColors,
  config: ThemeReactivityConfig = {}
): void => {
  const {
    duration = DURATIONS.text,
    ease = EASES.smooth,
    animateCSSVars = true,
    cssVarPrefix = '--',
  } = config;

  useEffect(() => {
    const targetColors = isDark ? darkColors : lightColors;
    const root = document.documentElement;

    // Animate CSS custom properties
    if (animateCSSVars) {
      const cssVars: Record<string, string> = {};

      Object.entries(targetColors).forEach(([key, value]) => {
        if (value) {
          cssVars[`${cssVarPrefix}${key}`] = value;
        }
      });

      // Use GSAP to animate CSS variables
      gsapSafe.to(root.style, {
        ...cssVars,
        duration,
        ease,
        onUpdate: function () {
          // Force reflow to ensure CSS variables update
          Object.keys(cssVars).forEach((varName) => {
            root.style.setProperty(varName, this.targets()[0][varName]);
          });
        },
      });
    }

    // Animate theme-specific elements (optional)
    // You can add more specific animations here
    const themeElements = document.querySelectorAll('[data-theme-element]');
    
    if (themeElements.length > 0) {
      gsapSafe.to(themeElements, {
        opacity: 0,
        duration: duration * 0.5,
        ease,
        onComplete: () => {
          // Update theme-specific content or classes
          themeElements.forEach((el) => {
            if (isDark) {
              el.classList.add('dark-theme');
              el.classList.remove('light-theme');
            } else {
              el.classList.add('light-theme');
              el.classList.remove('dark-theme');
            }
          });

          // Fade back in
          gsapSafe.to(themeElements, {
            opacity: 1,
            duration: duration * 0.5,
            ease,
          });
        },
      });
    }
  }, [isDark, lightColors, darkColors, duration, ease, animateCSSVars, cssVarPrefix]);
};

/**
 * Animate specific elements on theme change
 * 
 * @param isDark - Current theme state
 * @param elementSelector - CSS selector for elements to animate
 * @param config - Animation configuration
 * 
 * @example
 * ```tsx
 * useGsapThemeElementAnimation(isDark, '.card, .button');
 * ```
 */
export const useGsapThemeElementAnimation = (
  isDark: boolean,
  elementSelector: string,
  config: { duration?: number; ease?: string } = {}
): void => {
  const { duration = DURATIONS.fast, ease = EASES.smooth } = config;

  useEffect(() => {
    const elements = document.querySelectorAll(elementSelector);
    if (elements.length === 0) return;

    // Subtle pulse animation on theme change
    gsapSafe.fromTo(
      elements,
      {
        scale: 1,
        opacity: 0.8,
      },
      {
        scale: 1,
        opacity: 1,
        duration,
        ease,
        stagger: 0.02,
      }
    );
  }, [isDark, elementSelector, duration, ease]);
};

export default useGsapThemeReactivity;
