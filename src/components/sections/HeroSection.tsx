/**
 * Hero Section Component
 * 
 * Full-screen hero section with typewriter effect, 3D floating shapes, and CTAs
 * Features: GSAP animations, Three.js 3D elements, Firestore dynamic content
 * Per hero_section.md specifications
 */

import React, { useRef, Suspense, lazy } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useAboutData } from '@/lib/react-query';
import { TypewriterText } from '@/components/animations';
import CTAButtons from '@/components/common/CTAButtons';
import { useGsapScrollReveal, STAGGERS } from '@/hooks/animations';
import type { CTAButton } from '@/components/common/CTAButtons';
import ErrorFallback from '@/components/ErrorFallback';
import { Loader } from '@/components/common/Loader';
import type { BaseComponentProps } from '@/types';

// Lazy-load heavy 3D components for performance
const FloatingShapes = lazy(() => import('@/components/FloatingShapes'));

interface HeroSectionProps extends BaseComponentProps {}

/**
 * Hero Section - Full-screen introduction with 3D elements
 */
export const HeroSection: React.FC<HeroSectionProps> = ({ className = '' }) => {
  const { isDark } = useTheme() as { isDark: boolean };
  const sectionRef = useRef<HTMLElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  
  // Fetch dynamic content from Firestore
  const { data: aboutData, isLoading, error } = useAboutData();
  
  // Fallback content if Firestore fails
  const fallbackIntro = "Hi, I'm Krish — I build experiences that blend logic with creativity.";
  const introText = aboutData?.intro || fallbackIntro;
  const role = aboutData?.role || 'Full-Stack Developer';
  
  // Extract glow words from intro (words to highlight)
  const glowWords = {
    'Krish': 'cyan',
    'build': 'purple',
    'experiences': 'cyan',
    'logic': 'purple',
    'creativity': 'cyan'
  };
  
  // CTA buttons configuration
  const ctaButtons: CTAButton[] = [
    {
      text: 'See My Work',
      action: 'scroll',
      scrollTarget: '#projects',
      variant: 'primary',
      size: 'lg',
      ariaLabel: 'Scroll to projects section'
    },
    {
      text: 'Contact Me',
      action: 'scroll',
      scrollTarget: '#contact',
      variant: 'outline',
      size: 'lg',
      ariaLabel: 'Scroll to contact section'
    }
  ];
  
  // Scroll reveal animations for text layer
  useGsapScrollReveal(textLayerRef, {
    y: 60,
    start: 'top 80%',
    once: true
  });
  
  // Staggered reveal for CTA buttons container
  useGsapScrollReveal(ctaRef, {
    stagger: STAGGERS.normal,
    y: 40,
    start: 'top 80%',
    once: true,
    animateChildren: true
  });
  
  // Scroll hint animation (bounce arrow)
  useGsapScrollReveal(scrollHintRef, {
    y: 20,
    start: 'top 80%',
    once: true
  });
  
  // Log warning if Firestore data fails
  React.useEffect(() => {
    if (error) {
      console.warn('HeroSection: Failed to load data from Firestore, using fallback content');
    }
  }, [error]);
  
  // Handle error state
  if (error && !aboutData) {
    return (
      <ErrorFallback 
        error={error} 
        section="Hero" 
        onRetry={() => window.location.reload()} 
      />
    );
  }
  
  return (
    <section 
      ref={sectionRef}
      id="hero"
      className={`
        relative w-full h-screen min-h-[600px]
        flex items-center justify-center
        overflow-hidden
        ${isDark ? 'bg-background-dark' : 'bg-background-light'}
        ${className}
      `}
      aria-label="Hero section"
    >
      {/* Background gradient overlay */}
      <div 
        className={`
          absolute inset-0 
          ${isDark 
            ? 'bg-gradient-to-br from-neon-cyan/5 via-transparent to-electric-purple/5' 
            : 'bg-gradient-to-br from-electric-purple/5 via-transparent to-neon-cyan/5'
          }
        `}
        aria-hidden="true"
      />
      
      {/* 3D Visual Layer (background) */}
      <div className="absolute inset-0 z-0 opacity-60">
        <Suspense fallback={
          <div className="flex items-center justify-center h-full">
            <Loader variant="neon" size="md" />
          </div>
        }>
          {/* FloatingShapes component already includes Canvas */}
          <FloatingShapes 
            shapes={[
              { type: 'box', position: [-3, 2, 0], color: isDark ? '#00ffff' : '#9b59b6', scale: 1.2 },
              { type: 'sphere', position: [4, -1, -2], color: isDark ? '#9b59b6' : '#00ffff', scale: 1.5 },
              { type: 'pyramid', position: [-2, -3, 1], color: isDark ? '#00ffff' : '#9b59b6', scale: 1 },
              { type: 'octahedron', position: [3, 3, -1], color: isDark ? '#9b59b6' : '#00ffff', scale: 0.8 }
            ]}
            showParticles={true}
          />
        </Suspense>
      </div>
      
      {/* Text Layer (foreground) */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        <div 
          ref={textLayerRef}
          className="max-w-4xl mx-auto text-center lg:text-left"
        >
          {/* Main heading with typewriter effect */}
          <h1 
            className={`
              text-4xl sm:text-5xl md:text-6xl lg:text-7xl 
              font-bold mb-6
              ${isDark ? 'text-text-dark' : 'text-text-light'}
            `}
          >
            {isLoading ? (
              <Loader variant="neon" size="sm" />
            ) : (
              <TypewriterText
                text={introText}
                glowColors={glowWords}
                typingSpeed={40}
                startDelay={0.5}
                showCursor={true}
                className="leading-tight"
              />
            )}
          </h1>
          
          {/* Role subtitle */}
          <p 
            className={`
              text-xl sm:text-2xl md:text-3xl mb-8
              ${isDark ? 'text-text-dark/70' : 'text-text-light/70'}
            `}
          >
            {role}
          </p>
          
          {/* CTA Buttons */}
          <div ref={ctaRef} className="mb-12">
            <CTAButtons 
              buttons={ctaButtons}
              layout="horizontal"
              gap="md"
              showScrollHint={false}
            />
          </div>
        </div>
      </div>
      
      {/* Scroll Hint Arrow */}
      <div 
        ref={scrollHintRef}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20"
      >
        <div className="flex flex-col items-center animate-bounce">
          <span 
            className={`
              text-sm font-medium mb-2
              ${isDark ? 'text-text-dark/70' : 'text-text-light/70'}
            `}
          >
            Scroll to explore
          </span>
          <div 
            className={`
              w-6 h-6 border-r-2 border-b-2 transform rotate-45
              ${isDark ? 'border-neon-cyan' : 'border-electric-purple'}
              animate-pulse
            `}
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
};