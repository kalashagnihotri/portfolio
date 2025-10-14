/**
 * ScrollTrigger Animation Patterns
 * 
 * Reusable scroll-based animation patterns for sections and components
 * Handles responsive scroll triggers with accessibility considerations
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion, ANIMATION_CONFIG, createAnimationContext } from './core';
import type { ScrollTriggerConfig } from '@/types';

/**
 * Default ScrollTrigger configurations
 */
const DEFAULT_SCROLL_CONFIG = {
  start: 'top 80%',
  end: 'bottom 20%',
  toggleActions: 'play none none reverse'
} as const;

/**
 * Create section entrance animation with ScrollTrigger
 * @param trigger - Element or selector to trigger animation
 * @param targets - Elements to animate
 * @param options - Animation and ScrollTrigger options
 * @returns Cleanup function
 */
export const createSectionEntrance = (
  trigger: string | Element,
  targets: gsap.TweenTarget,
  options: {
    animation?: 'fadeIn' | 'fadeInUp' | 'fadeInLeft' | 'scaleIn' | 'rotateIn';
    stagger?: number;
    duration?: number;
    scrollConfig?: Partial<ScrollTriggerConfig>;
    onComplete?: () => void;
  } = {}
): (() => void) => {
  if (prefersReducedMotion()) {
    // For reduced motion, just set final state immediately
    gsap.set(targets, { opacity: 1 });
    options.onComplete?.();
    return () => {};
  }

  const {
    animation = 'fadeInUp',
    stagger = 0,
    duration = ANIMATION_CONFIG.durations.normal,
    scrollConfig = {},
    onComplete
  } = options;

  // Animation configurations
  const animations = {
    fadeIn: {
      from: { opacity: 0 },
      to: { opacity: 1, duration, ease: ANIMATION_CONFIG.eases.smooth }
    },
    fadeInUp: {
      from: { opacity: 0, y: 30 },
      to: { opacity: 1, y: 0, duration, ease: ANIMATION_CONFIG.eases.smooth }
    },
    fadeInLeft: {
      from: { opacity: 0, x: -30 },
      to: { opacity: 1, x: 0, duration, ease: ANIMATION_CONFIG.eases.smooth }
    },
    scaleIn: {
      from: { opacity: 0, scale: 0.8 },
      to: { opacity: 1, scale: 1, duration, ease: ANIMATION_CONFIG.eases.bounce }
    },
    rotateIn: {
      from: { opacity: 0, rotation: 180, scale: 0 },
      to: { opacity: 1, rotation: 0, scale: 1, duration, ease: ANIMATION_CONFIG.eases.bounce }
    }
  };

  const animConfig = animations[animation];

  return createAnimationContext(() => {
    // Set initial state
    gsap.set(targets, animConfig.from);

    // Create ScrollTrigger animation
    ScrollTrigger.create({
      trigger,
      ...DEFAULT_SCROLL_CONFIG,
      ...scrollConfig,
      onEnter: () => {
        const tween = stagger > 0
          ? gsap.to(targets, { ...animConfig.to, stagger, onComplete })
          : gsap.to(targets, { ...animConfig.to, onComplete });
        
        return tween;
      }
    });
  });
};

/**
 * Create reversible section animation (enter/leave effects)
 * @param trigger - Element or selector to trigger animation
 * @param targets - Elements to animate
 * @param options - Animation options
 * @returns Cleanup function
 */
export const createReversibleSection = (
  trigger: string | Element,
  targets: gsap.TweenTarget,
  options: {
    enterAnimation?: 'fadeIn' | 'fadeInUp' | 'scaleIn';
    leaveAnimation?: 'fadeOut' | 'fadeOutDown' | 'scaleOut';
    stagger?: number;
    duration?: number;
    scrollConfig?: Partial<ScrollTriggerConfig>;
    onEnter?: () => void;
    onLeave?: () => void;
  } = {}
): (() => void) => {
  if (prefersReducedMotion()) {
    return () => {};
  }

  const {
    enterAnimation = 'fadeInUp',
    leaveAnimation = 'fadeOut',
    stagger = 0,
    duration = ANIMATION_CONFIG.durations.normal,
    scrollConfig = {},
    onEnter,
    onLeave
  } = options;

  const enterConfigs = {
    fadeIn: { opacity: 1, duration, ease: ANIMATION_CONFIG.eases.smooth },
    fadeInUp: { opacity: 1, y: 0, duration, ease: ANIMATION_CONFIG.eases.smooth },
    scaleIn: { opacity: 1, scale: 1, duration, ease: ANIMATION_CONFIG.eases.bounce }
  };

  const leaveConfigs = {
    fadeOut: { opacity: 0, duration: duration * 0.6, ease: ANIMATION_CONFIG.eases.smooth },
    fadeOutDown: { opacity: 0, y: 30, duration: duration * 0.6, ease: ANIMATION_CONFIG.eases.smooth },
    scaleOut: { opacity: 0, scale: 0.8, duration: duration * 0.6, ease: ANIMATION_CONFIG.eases.smooth }
  };

  return createAnimationContext(() => {
    // Set initial hidden state
    gsap.set(targets, { opacity: 0, y: 30, scale: 0.9 });

    ScrollTrigger.create({
      trigger,
      ...DEFAULT_SCROLL_CONFIG,
      ...scrollConfig,
      onEnter: () => {
        const config = enterConfigs[enterAnimation];
        const tween = stagger > 0
          ? gsap.to(targets, { ...config, stagger })
          : gsap.to(targets, config);
        
        onEnter?.();
        return tween;
      },
      onLeave: () => {
        const config = leaveConfigs[leaveAnimation];
        const tween = stagger > 0
          ? gsap.to(targets, { ...config, stagger: stagger * 0.5 })
          : gsap.to(targets, config);
        
        onLeave?.();
        return tween;
      },
      onEnterBack: () => {
        const config = enterConfigs[enterAnimation];
        gsap.to(targets, { ...config, duration: config.duration * 0.8 });
        onEnter?.();
      },
      onLeaveBack: () => {
        const config = leaveConfigs[leaveAnimation];
        gsap.to(targets, { ...config, duration: config.duration * 0.8 });
        onLeave?.();
      }
    });
  });
};

/**
 * Create parallax scroll effect
 * @param trigger - Element to trigger parallax
 * @param targets - Elements to parallax
 * @param intensity - Parallax intensity (0-1)
 * @returns Cleanup function
 */
export const createParallaxScroll = (
  trigger: string | Element,
  targets: gsap.TweenTarget,
  intensity: number = 0.3
): (() => void) => {
  if (prefersReducedMotion()) {
    return () => {};
  }

  return createAnimationContext(() => {
    ScrollTrigger.create({
      trigger,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1,
      onUpdate: (self) => {
        const progress = self.progress;
        const yPercent = (progress - 0.5) * intensity * 100;
        gsap.set(targets, { yPercent });
      }
    });
  });
};

/**
 * Create skills galaxy orbital animation
 * @param container - Galaxy container element
 * @param skillNodes - Array of skill node elements
 * @param options - Animation options
 * @returns Cleanup function
 */
export const createSkillsGalaxyAnimation = (
  container: string | Element,
  skillNodes: Element[],
  options: {
    staggerAmount?: number;
    duration?: number;
    onComplete?: () => void;
  } = {}
): (() => void) => {
  if (prefersReducedMotion()) {
    gsap.set(skillNodes, { opacity: 1, scale: 1 });
    options.onComplete?.();
    return () => {};
  }

  const {
    staggerAmount = 1.2,
    duration = 0.8,
    onComplete
  } = options;

  return createAnimationContext(() => {
    // Set initial states
    gsap.set(skillNodes, {
      opacity: 0,
      scale: 0,
      rotation: 180
    });

    // Create timeline with ScrollTrigger
    ScrollTrigger.create({
      trigger: container,
      start: 'top 80%',
      end: 'bottom 20%',
      onEnter: () => {
        gsap.to(skillNodes, {
          opacity: 1,
          scale: 1,
          rotation: 0,
          duration,
          stagger: {
            amount: staggerAmount,
            from: 'center',
            ease: ANIMATION_CONFIG.eases.smooth
          },
          ease: ANIMATION_CONFIG.eases.bounce,
          onComplete
        });
      },
      onLeave: () => {
        gsap.to(skillNodes, {
          opacity: 0,
          scale: 0.8,
          duration: duration * 0.6,
          stagger: {
            amount: staggerAmount * 0.3,
            from: 'edges'
          },
          ease: ANIMATION_CONFIG.eases.smooth
        });
      },
      onEnterBack: () => {
        gsap.to(skillNodes, {
          opacity: 1,
          scale: 1,
          rotation: 0,
          duration: duration * 0.8,
          stagger: {
            amount: staggerAmount * 0.6,
            from: 'center'
          },
          ease: ANIMATION_CONFIG.eases.bounce
        });
      },
      onLeaveBack: () => {
        gsap.to(skillNodes, {
          opacity: 0,
          scale: 0,
          rotation: -180,
          duration: duration * 0.5,
          stagger: {
            amount: staggerAmount * 0.2,
            from: 'end'
          }
        });
      }
    });
  });
};

/**
 * Create timeline progress animation
 * @param container - Timeline container
 * @param progressLine - Progress line element
 * @param items - Timeline item elements
 * @returns Cleanup function
 */
export const createTimelineAnimation = (
  container: string | Element,
  progressLine: Element,
  items: Element[]
): (() => void) => {
  if (prefersReducedMotion()) {
    gsap.set([progressLine, ...items], { opacity: 1, x: 0, scaleY: 1 });
    return () => {};
  }

  return createAnimationContext(() => {
    // Set initial states
    gsap.set(items, { opacity: 0, x: -50, scale: 0.8 });
    gsap.set(progressLine, { scaleY: 0, transformOrigin: 'top center' });

    // Animate progress line
    ScrollTrigger.create({
      trigger: container,
      start: 'top 80%',
      end: 'bottom 20%',
      onEnter: () => {
        gsap.to(progressLine, {
          scaleY: 1,
          duration: 1,
          ease: ANIMATION_CONFIG.eases.sharp
        });
      }
    });

    // Animate timeline items individually
    items.forEach((item, index) => {
      ScrollTrigger.create({
        trigger: item,
        start: 'top 85%',
        end: 'bottom 15%',
        onEnter: () => {
          gsap.to(item, {
            opacity: 1,
            x: 0,
            scale: 1,
            duration: ANIMATION_CONFIG.durations.slow,
            delay: index * ANIMATION_CONFIG.staggers.normal,
            ease: ANIMATION_CONFIG.eases.bounce
          });
        }
      });
    });
  });
};