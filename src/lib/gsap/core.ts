/**
 * GSAP Animation Core System
 * 
 * Comprehensive animation utilities following animation.md and detailed_animations.md specifications
 * Provides consistent patterns, performance optimization, and accessibility compliance
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { TextPlugin } from 'gsap/TextPlugin';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, TextPlugin);

/**
 * Animation configuration following detailed specs
 */
export const ANIMATION_CONFIG = {
  // Duration standards from detailed_animations.md
  durations: {
    micro: 0.15,      // Micro hover interactions
    fast: 0.3,        // Quick transitions
    text: 0.6,        // Text fade/slide-in
    entrance: 1.0,    // Section entrance
    scene: 1.5,       // Scene transition
    typewriter: 0.03, // Character reveal stagger
    orbit: 8.0,       // Orbital motion cycle
    glow: 3.0,        // Glow pulse cycle
    timeline: 1.2,    // Timeline drawing
    draw: 0.6         // SVG path drawing
  },
  
  // Easing standards
  eases: {
    entrance: 'power3.out',      // For entrance animations
    transition: 'power2.inOut',   // For transitions
    pop: 'back.out(1.7)',        // For small pops/bounces
    smooth: 'sine.inOut',         // For ambient loops
    elastic: 'elastic.out(1, 0.3)',
    sharp: 'power3.inOut',
    linear: 'none'                // For continuous motion
  },
  
  // Stagger amounts
  staggers: {
    fast: 0.08,       // Fast stagger between elements
    normal: 0.12,     // Normal stagger
    slow: 0.2,        // Slow stagger
    text: 0.03        // Text character stagger
  },
  
  // Parallax ratios from specs
  parallax: {
    background: 0.5,  // Background moves at 0.5× scroll
    midLayer: 0.8,    // Mid-layer at 0.8×
    front: 1.0        // Front at 1×
  },
  
  // Responsive breakpoints
  breakpoints: {
    mobile: 768,
    tablet: 1024,
    desktop: 1200
  }
} as const;

/**
 * Check if user prefers reduced motion
 */
export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Get animation duration adjusted for accessibility
 */
export const getAnimationDuration = (duration: number): number => {
  return prefersReducedMotion() ? Math.min(duration, 0.2) : duration;
};

/**
 * Get current screen size category
 */
export const getScreenSize = (): 'mobile' | 'tablet' | 'desktop' => {
  if (typeof window === 'undefined') return 'desktop';
  
  const width = window.innerWidth;
  if (width < ANIMATION_CONFIG.breakpoints.mobile) return 'mobile';
  if (width < ANIMATION_CONFIG.breakpoints.tablet) return 'tablet';
  return 'desktop';
};

/**
 * Create GSAP context with proper cleanup and performance optimization
 */
export const createGsapContext = (
  callback: (ctx: gsap.Context) => void,
  scope?: Element | string
): (() => void) => {
  const ctx = gsap.context(callback, scope);
  
  // Return cleanup function
  return () => ctx.revert();
};

/**
 * Animation presets following the specifications
 */
export const ANIMATION_PRESETS = {
  // Basic fade animations
  fadeIn: {
    from: { opacity: 0 },
    to: { opacity: 1, duration: getAnimationDuration(ANIMATION_CONFIG.durations.text), ease: ANIMATION_CONFIG.eases.smooth }
  },
  
  // Slide animations
  slideInUp: {
    from: { opacity: 0, y: 50 },
    to: { opacity: 1, y: 0, duration: getAnimationDuration(ANIMATION_CONFIG.durations.text), ease: ANIMATION_CONFIG.eases.entrance }
  },
  
  slideInDown: {
    from: { opacity: 0, y: -50 },
    to: { opacity: 1, y: 0, duration: getAnimationDuration(ANIMATION_CONFIG.durations.text), ease: ANIMATION_CONFIG.eases.entrance }
  },
  
  slideInLeft: {
    from: { opacity: 0, x: -50 },
    to: { opacity: 1, x: 0, duration: getAnimationDuration(ANIMATION_CONFIG.durations.text), ease: ANIMATION_CONFIG.eases.entrance }
  },
  
  slideInRight: {
    from: { opacity: 0, x: 50 },
    to: { opacity: 1, x: 0, duration: getAnimationDuration(ANIMATION_CONFIG.durations.text), ease: ANIMATION_CONFIG.eases.entrance }
  },
  
  // Scale animations
  scaleIn: {
    from: { opacity: 0, scale: 0.8 },
    to: { opacity: 1, scale: 1, duration: getAnimationDuration(ANIMATION_CONFIG.durations.text), ease: ANIMATION_CONFIG.eases.pop }
  },
  
  // Complex entrance animations
  bounceIn: {
    from: { opacity: 0, scale: 0.3, rotation: -180 },
    to: { opacity: 1, scale: 1, rotation: 0, duration: getAnimationDuration(ANIMATION_CONFIG.durations.entrance), ease: ANIMATION_CONFIG.eases.pop }
  },
  
  // Reveal animations for text
  textReveal: {
    from: { y: '100%', opacity: 0 },
    to: { y: '0%', opacity: 1, duration: getAnimationDuration(ANIMATION_CONFIG.durations.text), ease: ANIMATION_CONFIG.eases.entrance }
  }
} as const;

/**
 * Stagger animation utility
 */
export const createStaggerAnimation = (
  elements: gsap.TweenTarget,
  animation: keyof typeof ANIMATION_PRESETS,
  staggerAmount: number = ANIMATION_CONFIG.staggers.normal,
  options: gsap.TweenVars = {}
) => {
  const preset = ANIMATION_PRESETS[animation];
  
  gsap.set(elements, preset.from);
  
  return gsap.to(elements, {
    ...preset.to,
    stagger: getAnimationDuration(staggerAmount),
    ...options
  });
};

/**
 * ScrollTrigger animation utility
 */
export const createScrollAnimation = (
  trigger: gsap.DOMTarget,
  elements: gsap.TweenTarget,
  animation: keyof typeof ANIMATION_PRESETS,
  options: ScrollTrigger.Vars = {}
) => {
  const preset = ANIMATION_PRESETS[animation];
  
  gsap.set(elements, preset.from);
  
  return ScrollTrigger.create({
    trigger,
    start: 'top 80%',
    end: 'bottom 20%',
    animation: gsap.to(elements, preset.to),
    toggleActions: 'play none none reverse',
    ...options
  });
};

/**
 * Intersection Observer for performance optimization
 */
export const createIntersectionObserver = (
  callback: (entry: IntersectionObserverEntry) => void,
  options: IntersectionObserverInit = {}
): IntersectionObserver => {
  const defaultOptions: IntersectionObserverInit = {
    threshold: 0.1,
    rootMargin: '0px 0px -10% 0px',
    ...options
  };
  
  return new IntersectionObserver((entries) => {
    entries.forEach(callback);
  }, defaultOptions);
};

/**
 * Pause animations when element is not visible
 */
export const pauseOffscreenAnimations = (
  element: Element,
  timeline: gsap.core.Timeline
): (() => void) => {
  const observer = createIntersectionObserver((entry) => {
    if (entry.isIntersecting) {
      timeline.play();
    } else {
      timeline.pause();
    }
  });
  
  observer.observe(element);
  
  return () => observer.disconnect();
};

/**
 * Mouse proximity effect utility
 */
export const createProximityEffect = (
  elements: NodeList | Element[],
  maxDistance: number = 100,
  maxScale: number = 1.4
) => {
  let mouseX = 0;
  let mouseY = 0;
  
  const updateMousePosition = (e: MouseEvent) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  };
  
  const updateElements = () => {
    elements.forEach((element) => {
      if (element instanceof Element) {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const distance = Math.sqrt(
          Math.pow(mouseX - centerX, 2) + Math.pow(mouseY - centerY, 2)
        );
        
        const scale = distance < maxDistance 
          ? 1 + (maxScale - 1) * (1 - distance / maxDistance)
          : 1;
          
        gsap.to(element, {
          scale,
          duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
          ease: ANIMATION_CONFIG.eases.smooth
        });
      }
    });
  };
  
  window.addEventListener('mousemove', updateMousePosition);
  
  const rafId = setInterval(updateElements, 16); // ~60fps
  
  return () => {
    window.removeEventListener('mousemove', updateMousePosition);
    clearInterval(rafId);
  };
};

/**
 * Typewriter effect utility
 */
export const createTypewriterEffect = (
  element: Element,
  text: string,
  glowWords: string[] = [],
  options: {
    speed?: number;
    cursor?: boolean;
    onComplete?: () => void;
  } = {}
) => {
  const { speed = ANIMATION_CONFIG.durations.typewriter, cursor = true, onComplete } = options;
  
  const timeline = gsap.timeline();
  
  // Split text into characters
  const chars = text.split('');
  const container = element as HTMLElement;
  container.innerHTML = '';
  
  // Create character elements
  const charElements: HTMLElement[] = [];
  chars.forEach((char) => {
    const span = document.createElement('span');
    span.textContent = char === ' ' ? '\u00A0' : char; // Non-breaking space
    span.style.opacity = '0';
    container.appendChild(span);
    charElements.push(span);
  });
  
  // Add cursor if enabled
  let cursorElement: HTMLElement | null = null;
  if (cursor) {
    cursorElement = document.createElement('span');
    cursorElement.textContent = '|';
    cursorElement.className = 'animate-pulse';
    container.appendChild(cursorElement);
  }
  
  // Animate characters
  timeline.to(charElements, {
    opacity: 1,
    duration: getAnimationDuration(speed),
    stagger: getAnimationDuration(speed),
    ease: ANIMATION_CONFIG.eases.entrance,
    onComplete: () => {
      // Add glow effect to special words
      glowWords.forEach(word => {
        const wordRegex = new RegExp(word, 'gi');
        let match;
        while ((match = wordRegex.exec(text)) !== null) {
          const startIndex = match.index;
          const endIndex = startIndex + word.length - 1;
          
          for (let i = startIndex; i <= endIndex; i++) {
            if (charElements[i]) {
              charElements[i].classList.add('text-cyan-400', 'animate-pulse');
            }
          }
        }
      });
      
      // Remove cursor and call completion callback
      if (cursorElement) {
        gsap.to(cursorElement, { opacity: 0, duration: 0.3 });
      }
      onComplete?.();
    }
  });
  
  return timeline;
};

/**
 * Orbital motion utility for floating elements
 */
export const createOrbitalMotion = (
  elements: Element[],
  centerX: number,
  centerY: number,
  radius: number,
  duration: number = ANIMATION_CONFIG.durations.orbit
) => {
  const timeline = gsap.timeline({ repeat: -1 });
  
  elements.forEach((element, i) => {
    const angle = (i / elements.length) * Math.PI * 2;
    const startX = centerX + Math.cos(angle) * radius;
    const startY = centerY + Math.sin(angle) * radius;
    
    gsap.set(element, { x: startX, y: startY });
    
    timeline.to(element, {
      rotation: 360,
      duration: getAnimationDuration(duration),
      ease: ANIMATION_CONFIG.eases.linear,
      transformOrigin: `${-Math.cos(angle) * radius}px ${-Math.sin(angle) * radius}px`
    }, 0);
  });
  
  return timeline;
};

/**
 * SVG path drawing animation
 */
export const animateSVGPath = (
  path: SVGPathElement,
  duration: number = ANIMATION_CONFIG.durations.draw,
  ease: string = ANIMATION_CONFIG.eases.entrance
) => {
  const length = path.getTotalLength();
  
  gsap.set(path, {
    strokeDasharray: length,
    strokeDashoffset: length
  });
  
  return gsap.to(path, {
    strokeDashoffset: 0,
    duration: getAnimationDuration(duration),
    ease
  });
};

/**
 * Cleanup all GSAP animations and ScrollTriggers
 */
export const cleanupAnimations = () => {
  ScrollTrigger.getAll().forEach(trigger => trigger.kill());
  gsap.globalTimeline.clear();
};

// Set GSAP defaults for performance
gsap.defaults({
  ease: ANIMATION_CONFIG.eases.entrance,
  duration: ANIMATION_CONFIG.durations.text
});

// Configure ScrollTrigger for better performance
ScrollTrigger.config({
  autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load',
  ignoreMobileResize: true
});