# Animation Hooks System

A modular, reusable GSAP animation system with auto-cleanup, TypeScript types, and accessibility support.

## Architecture

All animation logic is abstracted into composable React hooks that handle:
- ✅ **Auto-cleanup**: GSAP contexts automatically revert on unmount
- ✅ **SSR-safe**: Works with server-side rendering (Next.js, etc.)
- ✅ **TypeScript**: Fully typed configurations and return values
- ✅ **Accessibility**: Respects `prefers-reduced-motion` media query
- ✅ **Performance**: RAF-optimized, GSAP `quickTo` for smooth interactions
- ✅ **Consistency**: Centralized durations, easings, and scroll presets

## Quick Start

```tsx
import { useGsapScrollReveal, useGsapHoverEffects } from '@/hooks/animations';

function MyComponent() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<HTMLDivElement[]>([]);
  
  // Scroll-triggered fade-in with stagger
  useGsapScrollReveal(sectionRef, {
    targets: () => cardRefs.current,
    stagger: 0.12,
    y: 60,
    start: 'top 80%'
  });
  
  // Hover effects
  useGsapHoverEffects(cardRefs, {
    scale: 1.05,
    glow: { color: '#00ffff', blur: 20 }
  });
  
  return (
    <section ref={sectionRef}>
      {items.map((item, i) => (
        <div key={i} ref={el => cardRefs.current[i] = el!}>
          {item.content}
        </div>
      ))}
    </section>
  );
}
```

## Core Hooks

### 1. `useGsapScrollReveal`
Scroll-triggered entrance animations with stagger support.

```tsx
useGsapScrollReveal(containerRef, {
  targets: () => elements,  // Function or array of elements
  animation: 'fadeInUp',    // 'fadeInUp' | 'fadeIn' | 'slideInLeft' | 'slideInRight' | 'scaleIn'
  stagger: 0.12,            // Delay between each element
  y: 60,                    // Y offset (overrides animation preset)
  start: 'top 80%',         // ScrollTrigger start
  end: 'bottom 20%',        // ScrollTrigger end
  once: true,               // Trigger only once
  markers: false,           // Debug markers
  onEnter: () => {}         // Callback when triggered
});
```

**Use Cases**: Section entrances, card grids, list items

---

### 2. `useGsapHoverEffects`
Interactive hover animations with scale, glow, and tilt effects.

```tsx
useGsapHoverEffects(elementRefs, {
  scale: 1.08,              // Scale on hover
  duration: 0.3,            // Animation duration
  glow: {                   // Optional glow effect
    color: '#00ffff',
    blur: 20,
    spread: 5
  },
  tilt: {                   // Optional 3D tilt
    max: 10,                // Max rotation degrees
    perspective: 1000
  },
  pulse: {                  // Optional pulse animation
    scale: 1.05,
    duration: 2,
    repeat: -1
  },
  onHoverStart: () => {},
  onHoverEnd: () => {}
});
```

**Use Cases**: Buttons, cards, interactive elements, CTAs

---

### 3. `useGsapTimeline`
Simplified timeline creation with auto-cleanup and debug logging.

```tsx
const { timeline, isPlaying, restart } = useGsapTimeline({
  paused: false,
  repeat: 0,
  yoyo: false,
  onComplete: () => {},
  debug: true  // Logs timeline events to console
});

// In effect or callback:
timeline?.to('.element', { x: 100, duration: 1 })
  .to('.element', { opacity: 0, duration: 0.5 });
```

**Use Cases**: Sequential animations, onboarding flows, complex transitions

---

### 4. `useGsapParallax`
Scroll-based and cursor-based parallax effects.

```tsx
// Scroll parallax
useGsapParallax(elementRef, {
  mode: 'scroll',
  speed: 0.5,               // 0.5 = half scroll speed (slower)
  direction: 'vertical',    // 'vertical' | 'horizontal' | 'both'
  start: 'top bottom',
  end: 'bottom top'
});

// Cursor parallax
useGsapParallax(elementRef, {
  mode: 'cursor',
  intensity: 0.2,           // Movement intensity (0-1)
  smoothness: 0.15,         // Lower = smoother
  direction: 'both'
});
```

**Use Cases**: Background layers, floating elements, 3D depth

---

### 5. `useGsapThemeReactivity`
Animate theme color changes smoothly via GSAP.

```tsx
// Animates all CSS variables on theme change
useGsapThemeReactivity({
  duration: 0.6,
  ease: 'power2.inOut',
  debug: true
});

// Animate specific elements on theme change
useGsapThemeElementAnimation(elementRef, {
  lightTheme: { backgroundColor: '#ffffff', color: '#000000' },
  darkTheme: { backgroundColor: '#1a1a2e', color: '#00ffff' },
  duration: 0.5
});
```

**Use Cases**: Theme toggle animations, color transitions

---

## Utility Hooks

### `useMousePosition`
RAF-optimized cursor position tracking.

```tsx
const { x, y, isInside } = useMousePosition({
  elementRef: containerRef,  // Track relative to element
  throttle: 16,              // Throttle in ms (60fps)
  includeTouch: true         // Support touch events
});
```

---

### `usePrefersReducedMotion`
Accessibility hook for motion preferences.

```tsx
const prefersReducedMotion = usePrefersReducedMotion();

if (prefersReducedMotion) {
  // Skip animations or use simpler transitions
}
```

**All hooks automatically respect this preference.**

---

### `useIsomorphicLayoutEffect`
SSR-safe `useLayoutEffect` replacement.

```tsx
useIsomorphicLayoutEffect(() => {
  // Browser-only code (GSAP, DOM measurements)
}, [deps]);
```

---

## Configuration Constants

Located in `gsapConfig.ts`:

```tsx
import { DURATIONS, EASES, STAGGERS, SCROLL_PRESETS } from '@/hooks/animations';

// Durations
DURATIONS.micro     // 0.15s - Quick transitions
DURATIONS.fast      // 0.3s  - Standard UI feedback
DURATIONS.moderate  // 0.6s  - Text reveals
DURATIONS.slow      // 1.0s  - Section entrances

// Easings
EASES.entrance      // power3.out - Section reveals
EASES.exit          // power2.in  - Exits
EASES.smooth        // power2.inOut - Transitions
EASES.bounce        // back.out(1.7) - Playful pops

// Staggers
STAGGERS.fast       // 0.08s - Dense grids
STAGGERS.normal     // 0.12s - Standard lists
STAGGERS.slow       // 0.2s  - Hero elements

// ScrollTrigger presets
SCROLL_PRESETS.early    // { start: 'top 80%', end: 'bottom 20%' }
SCROLL_PRESETS.center   // { start: 'top 50%', end: 'bottom 50%' }
SCROLL_PRESETS.late     // { start: 'top 30%', end: 'bottom 70%' }
```

---

## Best Practices

### 1. **Always Use Refs for Targets**
```tsx
// ✅ Correct
const ref = useRef<HTMLDivElement>(null);
useGsapScrollReveal(ref, { ... });

// ❌ Wrong
useGsapScrollReveal(document.querySelector('.element'), { ... });
```

### 2. **Targets as Functions for Dynamic Content**
```tsx
// ✅ Handles loading states
useGsapScrollReveal(containerRef, {
  targets: () => itemRefs.current.filter(Boolean),
  stagger: 0.12
});

// ❌ May be empty on first render
useGsapScrollReveal(containerRef, {
  targets: itemRefs.current,
  stagger: 0.12
});
```

### 3. **Use Constants for Consistency**
```tsx
import { DURATIONS, EASES } from '@/hooks/animations';

// ✅ Consistent with design system
useGsapHoverEffects(refs, {
  duration: DURATIONS.fast,
  ease: EASES.smooth
});

// ❌ Magic numbers
useGsapHoverEffects(refs, {
  duration: 0.27,
  ease: 'power1.out'
});
```

### 4. **Combine Hooks for Complex Effects**
```tsx
function HeroCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  
  // Scroll reveal on mount
  useGsapScrollReveal(cardRef, {
    animation: 'fadeInUp',
    once: true
  });
  
  // Hover effects
  useGsapHoverEffects([cardRef], {
    scale: 1.05,
    glow: { color: '#00ffff', blur: 20 }
  });
  
  // Parallax movement
  useGsapParallax(cardRef, {
    mode: 'cursor',
    intensity: 0.15
  });
  
  return <div ref={cardRef}>...</div>;
}
```

---

## Migration Guide

### Before (Inline GSAP)
```tsx
function OldComponent() {
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(ref.current, {
        y: 60,
        opacity: 0,
        duration: 1.0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: ref.current,
          start: 'top 80%',
          toggleActions: 'play none none none'
        }
      });
    });
    
    return () => ctx.revert();
  }, []);
  
  return <div ref={ref}>Content</div>;
}
```

### After (Using Hooks)
```tsx
function NewComponent() {
  const ref = useRef<HTMLDivElement>(null);
  
  useGsapScrollReveal(ref, {
    animation: 'fadeInUp',
    y: 60,
    start: 'top 80%',
    once: true
  });
  
  return <div ref={ref}>Content</div>;
}
```

**Benefits**: Less code, auto-cleanup, consistent timing, respects accessibility preferences.

---

## Performance Tips

1. **Batch Similar Animations**: Use `targets` array instead of multiple hook calls
2. **Throttle Mouse Tracking**: Use `throttle: 16` (60fps) or higher for `useMousePosition`
3. **Use `quickTo` Internally**: Hover hooks already optimize with GSAP `quickTo`
4. **Lazy Load Heavy Animations**: Only initialize when visible or needed
5. **Set `once: true`**: For entrance animations that shouldn't repeat

---

## Debugging

Enable debug mode in hooks:

```tsx
useGsapScrollReveal(ref, {
  markers: true,    // Shows ScrollTrigger markers
  debug: true       // Logs to console
});

useGsapTimeline({
  debug: true       // Logs timeline events
});

useGsapThemeReactivity({
  debug: true       // Logs theme changes
});
```

---

## TypeScript Types

All hooks are fully typed. See individual hook files for detailed type definitions.

```tsx
import type { 
  GsapScrollRevealConfig,
  GsapHoverConfig,
  GsapParallaxConfig,
  GsapTimelineConfig 
} from '@/hooks/animations';
```

---

## Browser Support

- **Chrome/Edge**: Full support (all features)
- **Firefox**: Full support (all features)
- **Safari**: Full support (all features)
- **Mobile**: Full support (touch events included)
- **SSR**: Safe (all hooks check for `window` existence)

---

## Credits

Built with:
- [GSAP](https://greensock.com/gsap/) - Professional-grade animation engine
- [ScrollTrigger](https://greensock.com/scrolltrigger/) - Scroll-driven animations
- React hooks architecture
- TypeScript for type safety

---

## Next Steps

1. **Component Integration**: Migrate existing components to use hooks (HeroSection, AboutSection, etc.)
2. **Custom Hooks**: Create project-specific hooks combining these primitives
3. **Animation Library**: Build reusable animation presets for common patterns
4. **Storybook**: Document all animation variants with interactive examples

For questions or issues, see project documentation or GSAP docs: https://greensock.com/docs/
