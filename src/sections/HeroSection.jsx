/**
 * HeroSection Component
 * 
 * Main hero section integrating TypewriterText, FloatingShapes, and CTAButtons
 * Features full-screen layout, responsive design, and dynamic content from Firestore
 * Includes GSAP animations and performance optimizations
 */

import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useFetchCollection } from '../hooks/useFetchCollection';
import { COLLECTIONS } from '../firebase/config';
import { Section, Container } from '../components/Layout';
import TypewriterText from '../components/TypewriterText';
import FloatingShapes from '../components/FloatingShapes';
import CTAButtons from '../components/CTAButtons';
import { Loader } from '../components/index';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

/**
 * HeroSection component with dynamic content and animations
 * @param {object} heroData - Override data for hero content
 * @param {boolean} showShapes - Whether to show 3D shapes
 * @param {boolean} showParticles - Whether to show code particles
 * @param {string} className - Additional CSS classes
 */
const HeroSection = ({ 
  heroData = null,
  showShapes = true,
  showParticles = true,
  className = ''
}) => {
  const { isDark } = useTheme();
  const heroRef = useRef();
  const textLayerRef = useRef();
  const shapesLayerRef = useRef();
  const [animationsComplete, setAnimationsComplete] = useState(false);
  
  // Fetch hero data from Firestore
  const { 
    data: aboutMeData, 
    loading: aboutMeLoading, 
    error: aboutMeError 
  } = useFetchCollection(COLLECTIONS.ABOUT_ME, { enabled: !heroData });
  
  // Process hero content - STRICT Firestore dependency
  const heroContent = React.useMemo(() => {
    if (heroData) return heroData;
    
    if (aboutMeData && aboutMeData.length > 0) {
      // Look for 'profile' document or use first available
      const profileDoc = aboutMeData.find(doc => doc.id === 'profile') || aboutMeData[0];
      
      return {
        introText: profileDoc.introText || profileDoc.intro,
        glowWords: profileDoc.glowWords,
        ctaButtons: profileDoc.ctaButtons || [],
        avatar: profileDoc.avatar,
        subtitle: profileDoc.subtitle
      };
    }
    
    // NO FALLBACK - Require Firestore data
    return null;
  }, [heroData, aboutMeData]);
  
  // GSAP animations - only run when heroContent is available
  useEffect(() => {
    // Don't animate if no content is loaded or refs are null
    if (!heroContent || !textLayerRef.current || !shapesLayerRef.current) return;

    const ctx = gsap.context(() => {
      // Initial states
      gsap.set([textLayerRef.current, shapesLayerRef.current], {
        opacity: 0,
        y: 30
      });
      
      // Animation timeline
      const tl = gsap.timeline({
        onComplete: () => setAnimationsComplete(true)
      });
      
      // Animate text layer
      tl.to(textLayerRef.current, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power3.out"
      })
      // Animate shapes layer with slight delay
      .to(shapesLayerRef.current, {
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: "power3.out"
      }, "-=0.5");
      
    }, heroRef);
    
    return () => ctx.revert();
  }, [heroContent]);
  
  // ScrollTrigger for scroll hint
  useEffect(() => {
    if (animationsComplete) {
      ScrollTrigger.create({
        trigger: heroRef.current,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          // Add subtle parallax effect to shapes
          if (shapesLayerRef.current) {
            gsap.to(shapesLayerRef.current, {
              y: self.progress * 50,
              duration: 0.3,
              ease: "none"
            });
          }
        }
      });
    }
    
    return () => ScrollTrigger.getAll().forEach(trigger => trigger.kill());
  }, [animationsComplete]);
  
  // Handle Firestore errors
  useEffect(() => {
    if (aboutMeError) {
      console.warn('Failed to load hero content from Firestore:', aboutMeError.message);
    }
  }, [aboutMeError]);

  // Show error state if no hero content available
  if (!aboutMeLoading && !heroContent) {
    return (
      <Section 
        id="hero"
        fullHeight={true}
        className="relative overflow-hidden flex items-center justify-center"
      >
        <Container className="relative z-10 h-full">
          <div className="h-full flex items-center justify-center text-center">
            <div className="space-y-4">
              <h1 className="text-2xl font-bold text-red-500 dark:text-red-400">
                Hero Content Missing
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Unable to load hero content from Firestore. Please ensure the 'aboutMe' collection contains profile data.
              </p>
            </div>
          </div>
        </Container>
      </Section>
    );
  }

  // Show loading state
  if (aboutMeLoading || !heroContent) {
    return (
      <Section 
        id="hero"
        fullHeight={true}
        className="relative overflow-hidden flex items-center justify-center"
      >
        <Container className="relative z-10 h-full">
          <div className="h-full flex items-center justify-center">
            <div className="animate-pulse text-gray-400">Loading hero content...</div>
          </div>
        </Container>
      </Section>
    );
  }

  return (
    <Section 
      ref={heroRef}
      id="hero"
      fullHeight={true}
      className={`
        relative overflow-hidden
        flex items-center justify-center
        ${className}
      `}
    >
      <Container className="relative z-10 h-full">
        <div className={`
          grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 xl:gap-16
          h-full items-center
          py-16 sm:py-20 lg:py-0
          px-4 sm:px-6 lg:px-0
          hero-content
          ${aboutMeLoading && !heroData ? 'opacity-0' : 'opacity-100'}
          transition-opacity duration-300 ease-in-out
        `}>
          
          {/* Text Layer - Left Side */}
          <div 
            ref={textLayerRef}
            className="
              space-y-6 sm:space-y-8 lg:space-y-10 
              text-center lg:text-left
              order-2 lg:order-1
              max-w-2xl lg:max-w-none mx-auto lg:mx-0
            "
          >
            {/* Avatar (if available) */}
            {heroContent.avatar && (
              <div className="flex justify-center lg:justify-start mb-6">
                <div className="
                  w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden
                  border-4 border-neon-cyan dark:border-electric-purple
                  shadow-neon dark:shadow-neon-cyan/50
                ">
                  <img 
                    src={heroContent.avatar}
                    alt={`${heroContent.name || 'Profile'} avatar`}
                    className="w-full h-full object-cover"
                    loading="eager"
                  />
                </div>
              </div>
            )}
            
            {/* Main Intro Text with Typewriter */}
            <div className="space-y-6">
              <TypewriterText
                text={heroContent.introText}
                glowWords={heroContent.glowWords}
                speed={60}
                className="text-fluid-4xl lg:text-fluid-5xl font-bold leading-tight"
                onComplete={() => {
                  // Trigger CTA button animations when typewriter completes
                  gsap.fromTo('.cta-buttons > *', {
                    opacity: 0,
                    y: 20,
                    scale: 0.9
                  }, {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.6,
                    stagger: 0.1,
                    ease: "back.out(1.7)"
                  });
                }}
              />
              
              {/* Subtitle (if available) */}
              {heroContent.subtitle && (
                <p className={`
                  text-fluid-lg lg:text-fluid-xl opacity-0 animate-fade-in
                  ${isDark ? 'text-text-dark/80' : 'text-text-light/80'}
                  max-w-2xl mx-auto lg:mx-0 font-light
                `} style={{ animationDelay: '2s', animationFillMode: 'forwards' }}>
                  {heroContent.subtitle}
                </p>
              )}
            </div>
            
            {/* CTA Buttons */}
            <div className="cta-buttons pt-2 sm:pt-4">
              <CTAButtons 
                buttons={heroContent.ctaButtons}
                layout="horizontal"
                gap="lg"
                className="w-full justify-center lg:justify-start"
              />
            </div>
          </div>
          
          {/* Visual Layer - Right Side */}
          <div 
            ref={shapesLayerRef}
            className="
              relative h-64 sm:h-80 md:h-96 lg:h-full
              order-1 lg:order-2
              flex items-center justify-center
              overflow-hidden rounded-lg lg:rounded-none
            "
          >
            {showShapes && (
              <FloatingShapes 
                showParticles={showParticles}
                className="absolute inset-0"
              />
            )}
            
            {/* Gradient overlay for depth */}
            <div className="
              absolute inset-0 pointer-events-none
              bg-gradient-to-l from-transparent via-transparent 
              to-light/10 dark:to-dark/10
              lg:bg-gradient-to-r lg:from-light/20 lg:dark:from-dark/20 
              lg:to-transparent
            " />
          </div>
        </div>
      </Container>
      
      {/* Loading overlay */}
      {(aboutMeLoading && !heroData) && (
        <div className="absolute inset-0 bg-light/90 dark:bg-dark/90 flex items-center justify-center z-20">
          <Loader 
            variant="spinner" 
            size="lg" 
            text="Loading hero content..."
          />
        </div>
      )}
      
      {/* Content visibility control */}
      <style jsx>{`
        .hero-content {
          opacity: ${aboutMeLoading && !heroData ? 0 : 1};
          transition: opacity 0.3s ease-in-out;
        }
      `}</style>
      
      {/* Background decorative elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Gradient orbs */}
        <div className={`
          absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20
          bg-gradient-to-r from-neon-cyan to-electric-purple
          animate-pulse
        `} />
        <div className={`
          absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-15
          bg-gradient-to-l from-electric-purple to-neon-cyan
          animate-pulse
        `} style={{ animationDelay: '1s' }} />
      </div>
    </Section>
  );
};

export default HeroSection;