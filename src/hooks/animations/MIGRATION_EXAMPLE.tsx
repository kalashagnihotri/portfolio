/**
 * Migration Example: Before & After
 * 
 * This file demonstrates how to refactor a component from inline GSAP code
 * to the new modular animation hook system.
 */

import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  useGsapScrollReveal, 
  useGsapHoverEffects,
  useGsapParallax,
  DURATIONS,
  EASES 
} from '@/hooks/animations';

// ============================================================================
// BEFORE: Inline GSAP Code (❌ Old Pattern)
// ============================================================================

function OldSkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cardRefs = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    if (!sectionRef.current) return;

    // Manual context creation
    const ctx = gsap.context(() => {
      // Title entrance
      gsap.from(titleRef.current, {
        y: 40,
        opacity: 0,
        duration: 1.0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: titleRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none'
        }
      });

      // Card stagger animation
      gsap.from(cardRefs.current, {
        y: 60,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
          toggleActions: 'play none none none'
        }
      });

      // Hover effects (manual)
      cardRefs.current.forEach((card) => {
        if (!card) return;
        
        card.addEventListener('mouseenter', () => {
          gsap.to(card, {
            scale: 1.05,
            duration: 0.3,
            ease: 'power2.out'
          });
        });
        
        card.addEventListener('mouseleave', () => {
          gsap.to(card, {
            scale: 1,
            duration: 0.3,
            ease: 'power2.out'
          });
        });
      });
    }, sectionRef);

    // Manual cleanup
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="skills-section">
      <h2 ref={titleRef}>My Skills</h2>
      <div className="skills-grid">
        {skills.map((skill, i) => (
          <div 
            key={skill.id}
            ref={el => cardRefs.current[i] = el!}
            className="skill-card"
          >
            {skill.name}
          </div>
        ))}
      </div>
    </section>
  );
}

// ============================================================================
// AFTER: Modular Hook System (✅ New Pattern)
// ============================================================================

function NewSkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cardRefs = useRef<HTMLDivElement[]>([]);

  // Title entrance animation
  useGsapScrollReveal(titleRef, {
    animation: 'fadeInUp',
    y: 40,
    start: 'top 80%',
    once: true
  });

  // Card stagger animation
  useGsapScrollReveal(sectionRef, {
    targets: () => cardRefs.current,
    animation: 'fadeInUp',
    y: 60,
    stagger: 0.15,
    start: 'top 70%',
    once: true
  });

  // Hover effects
  useGsapHoverEffects(cardRefs, {
    scale: 1.05,
    duration: DURATIONS.fast,
    ease: EASES.smooth
  });

  return (
    <section ref={sectionRef} className="skills-section">
      <h2 ref={titleRef}>My Skills</h2>
      <div className="skills-grid">
        {skills.map((skill, i) => (
          <div 
            key={skill.id}
            ref={el => cardRefs.current[i] = el!}
            className="skill-card"
          >
            {skill.name}
          </div>
        ))}
      </div>
    </section>
  );
}

// ============================================================================
// BENEFITS COMPARISON
// ============================================================================

/**
 * Code Reduction:
 * - Old: ~65 lines
 * - New: ~40 lines
 * - Savings: 38% less code
 * 
 * Improvements:
 * ✅ No manual context creation/cleanup
 * ✅ No manual event listener management
 * ✅ Auto-respects prefers-reduced-motion
 * ✅ Consistent timing (uses DURATIONS/EASES constants)
 * ✅ Type-safe configurations
 * ✅ Better performance (GSAP quickTo for hover)
 * ✅ Easier to debug (built-in debug modes)
 * ✅ More maintainable (single source of truth for animations)
 */

// ============================================================================
// COMPLEX EXAMPLE: Hero Section with Multiple Effects
// ============================================================================

function NewHeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRefs = useRef<HTMLButtonElement[]>([]);
  const bgRef = useRef<HTMLDivElement>(null);

  // Sequential timeline for hero entrance
  const { timeline } = useGsapTimeline({
    paused: false,
    debug: true
  });

  useEffect(() => {
    if (!timeline) return;
    
    timeline
      .to(titleRef.current, { 
        opacity: 1, 
        y: 0, 
        duration: DURATIONS.slow,
        ease: EASES.entrance 
      })
      .to(subtitleRef.current, { 
        opacity: 1, 
        y: 0, 
        duration: DURATIONS.moderate,
        ease: EASES.entrance 
      }, '-=0.4')
      .to(ctaRefs.current, { 
        opacity: 1, 
        scale: 1, 
        duration: DURATIONS.fast,
        stagger: 0.12,
        ease: EASES.bounce 
      }, '-=0.3');
  }, [timeline]);

  // Parallax background
  useGsapParallax(bgRef, {
    mode: 'cursor',
    intensity: 0.2,
    direction: 'both',
    smoothness: 0.15
  });

  // CTA hover effects
  useGsapHoverEffects(ctaRefs, {
    scale: 1.08,
    duration: DURATIONS.fast,
    glow: { 
      color: '#00ffff', 
      blur: 20, 
      spread: 5 
    }
  });

  return (
    <section ref={heroRef} className="hero-section">
      <div ref={bgRef} className="hero-bg" />
      <h1 ref={titleRef} style={{ opacity: 0, y: 30 }}>
        Hi, I'm Kalash
      </h1>
      <p ref={subtitleRef} style={{ opacity: 0, y: 20 }}>
        Full-stack developer
      </p>
      <div className="cta-buttons">
        <button ref={el => ctaRefs.current[0] = el!}>
          See My Work
        </button>
        <button ref={el => ctaRefs.current[1] = el!}>
          Contact Me
        </button>
      </div>
    </section>
  );
}

// ============================================================================
// MIGRATION CHECKLIST
// ============================================================================

/**
 * Step-by-Step Migration Process:
 * 
 * 1. Identify all GSAP animations in component
 * 2. Map to appropriate hooks:
 *    - gsap.from/to with ScrollTrigger → useGsapScrollReveal
 *    - Hover scale/glow effects → useGsapHoverEffects
 *    - Sequential animations → useGsapTimeline
 *    - Parallax/cursor effects → useGsapParallax
 *    - Theme transitions → useGsapThemeReactivity
 * 
 * 3. Replace magic numbers with constants:
 *    - duration: 0.3 → DURATIONS.fast
 *    - ease: 'power3.out' → EASES.entrance
 *    - stagger: 0.12 → STAGGERS.normal
 * 
 * 4. Remove manual cleanup code (hooks handle it)
 * 
 * 5. Test with:
 *    - Dynamic content loading
 *    - Theme switching
 *    - Reduced motion preference
 *    - Different viewport sizes
 * 
 * 6. Enable debug mode during development:
 *    useGsapScrollReveal(ref, { ..., debug: true, markers: true })
 */

export { NewSkillsSection, NewHeroSection };

// Mock data for examples
const skills = [
  { id: 1, name: 'React' },
  { id: 2, name: 'TypeScript' },
  { id: 3, name: 'GSAP' }
];
