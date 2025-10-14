/**
 * Interactive Animation Patterns
 * 
 * Hover, click, and other interactive animations for UI components
 * Optimized for performance and accessibility
 */

import gsap from 'gsap';
import { prefersReducedMotion, ANIMATION_CONFIG } from './core';

/**
 * Hover scale animation with glow effect
 * @param element - Target element
 * @param options - Animation options
 * @returns Object with enter and leave handlers
 */
export const createHoverScale = (
  element: Element,
  options: {
    scale?: number;
    duration?: number;
    glowColor?: string;
    ease?: string;
  } = {}
) => {
  const {
    scale = 1.1,
    duration = ANIMATION_CONFIG.durations.fast,
    glowColor = '#00ffff',
    ease = ANIMATION_CONFIG.eases.bounce
  } = options;

  if (prefersReducedMotion()) {
    return {
      enter: () => {},
      leave: () => {}
    };
  }

  const enter = () => {
    gsap.to(element, {
      scale,
      duration,
      ease,
      boxShadow: `0 0 20px ${glowColor}66`
    });
  };

  const leave = () => {
    gsap.to(element, {
      scale: 1,
      duration,
      ease: ANIMATION_CONFIG.eases.smooth,
      boxShadow: '0 0 0px transparent'
    });
  };

  return { enter, leave };
};

/**
 * Button press animation
 * @param element - Button element
 * @param options - Animation options
 */
export const createButtonPress = (
  element: Element,
  options: {
    scale?: number;
    duration?: number;
    ease?: string;
  } = {}
) => {
  const {
    scale = 0.95,
    duration = 0.1,
    ease = ANIMATION_CONFIG.eases.sharp
  } = options;

  if (prefersReducedMotion()) {
    return () => {};
  }

  return () => {
    gsap.to(element, {
      scale,
      duration,
      ease,
      yoyo: true,
      repeat: 1
    });
  };
};

/**
 * Skill node hover animation with orbital effect
 * @param element - Skill node element
 * @param options - Animation options
 * @returns Hover handlers
 */
export const createSkillNodeHover = (
  element: Element,
  options: {
    scale?: number;
    rotation?: number;
    glowIntensity?: number;
    duration?: number;
  } = {}
) => {
  const {
    scale = 1.2,
    rotation = 15,
    glowIntensity = 20,
    duration = ANIMATION_CONFIG.durations.fast
  } = options;

  if (prefersReducedMotion()) {
    return {
      enter: () => {},
      leave: () => {}
    };
  }

  const enter = () => {
    gsap.to(element, {
      scale,
      rotation,
      duration,
      ease: ANIMATION_CONFIG.eases.bounce,
      filter: `drop-shadow(0 0 ${glowIntensity}px currentColor)`
    });
  };

  const leave = () => {
    gsap.to(element, {
      scale: 1,
      rotation: 0,
      duration,
      ease: ANIMATION_CONFIG.eases.smooth,
      filter: 'drop-shadow(0 0 0px transparent)'
    });
  };

  return { enter, leave };
};

/**
 * Card flip animation
 * @param element - Card element
 * @param options - Animation options
 */
export const createCardFlip = (
  element: Element,
  options: {
    direction?: 'x' | 'y';
    duration?: number;
    ease?: string;
    onMidpoint?: () => void;
  } = {}
) => {
  const {
    direction = 'y',
    duration = ANIMATION_CONFIG.durations.normal,
    ease = ANIMATION_CONFIG.eases.sharp,
    onMidpoint
  } = options;

  if (prefersReducedMotion()) {
    onMidpoint?.();
    return Promise.resolve();
  }

  const rotationProp = direction === 'x' ? 'rotationY' : 'rotationX';
  
  return gsap.timeline()
    .to(element, {
      [rotationProp]: 90,
      duration: duration / 2,
      ease,
      onComplete: onMidpoint
    })
    .to(element, {
      [rotationProp]: 0,
      duration: duration / 2,
      ease
    });
};

/**
 * Floating animation for hero elements
 * @param element - Target element
 * @param options - Animation options
 * @returns Animation instance
 */
export const createFloatingAnimation = (
  element: Element,
  options: {
    amplitude?: number;
    duration?: number;
    ease?: string;
    delay?: number;
  } = {}
): gsap.core.Tween | null => {
  const {
    amplitude = 10,
    duration = 3,
    ease = ANIMATION_CONFIG.eases.gentle,
    delay = 0
  } = options;

  if (prefersReducedMotion()) {
    return null;
  }

  return gsap.to(element, {
    y: `+=${amplitude}`,
    duration,
    ease,
    yoyo: true,
    repeat: -1,
    delay
  });
};

/**
 * Typewriter text animation
 * @param element - Text element
 * @param text - Text content to animate
 * @param options - Animation options
 */
export const createTypewriterAnimation = (
  element: Element,
  text: string,
  options: {
    duration?: number;
    cursor?: boolean;
    onComplete?: () => void;
  } = {}
): gsap.core.Timeline => {
  const {
    duration = 2,
    cursor = true,
    onComplete
  } = options;

  const tl = gsap.timeline({ onComplete });

  if (prefersReducedMotion()) {
    // For reduced motion, show text immediately
    gsap.set(element, { textContent: text });
    onComplete?.();
    return tl;
  }

  // Clear text content initially
  gsap.set(element, { textContent: '' });

  // Add cursor if enabled
  if (cursor) {
    tl.set(element, { 
      textContent: '|',
      color: 'currentColor'
    });
  }

  // Animate text character by character
  const chars = text.split('');
  chars.forEach(() => {
    tl.to(element, {
      duration: duration / chars.length,
      ease: 'none',
      onUpdate: function() {
        const progress = this.progress();
        const currentText = text.substring(0, Math.floor(progress * chars.length));
        element.textContent = cursor ? currentText + '|' : currentText;
      }
    });
  });

  // Remove cursor at the end
  if (cursor) {
    tl.to(element, {
      duration: 0.1,
      onComplete: () => {
        element.textContent = text;
      }
    });
  }

  return tl;
};

/**
 * Parallax mouse movement effect
 * @param container - Container element
 * @param elements - Elements to parallax
 * @param intensity - Movement intensity
 * @returns Cleanup function
 */
export const createMouseParallax = (
  container: Element,
  elements: Element[],
  intensity: number = 0.1
): (() => void) => {
  if (prefersReducedMotion()) {
    return () => {};
  }

  const handleMouseMove = (e: Event) => {
    const mouseEvent = e as MouseEvent;
    const rect = container.getBoundingClientRect();
    const x = ((mouseEvent.clientX - rect.left) / rect.width - 0.5) * 100;
    const y = ((mouseEvent.clientY - rect.top) / rect.height - 0.5) * 100;

    elements.forEach((element, index) => {
      const multiplier = (index + 1) * intensity;
      gsap.to(element, {
        x: x * multiplier,
        y: y * multiplier,
        duration: 0.3,
        ease: ANIMATION_CONFIG.eases.smooth
      });
    });
  };

  const handleMouseLeave = () => {
    elements.forEach(element => {
      gsap.to(element, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: ANIMATION_CONFIG.eases.smooth
      });
    });
  };

  container.addEventListener('mousemove', handleMouseMove);
  container.addEventListener('mouseleave', handleMouseLeave);

  return () => {
    container.removeEventListener('mousemove', handleMouseMove);
    container.removeEventListener('mouseleave', handleMouseLeave);
  };
};