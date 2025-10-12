/**
 * AboutSection Component
 * 
 * Complete About section with dynamic Firestore content and scroll storytelling
 * Features avatar animations, text reveals, timeline, and contact links
 * Implements cyberpunk theme with neon accents and backdrop effects
 */

import React, { useRef, useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useFetchCollection } from '../hooks/useFetchCollection';
import { COLLECTIONS } from '../firebase/config';
import { Section, Container } from '../components/Layout';
import AboutAvatar from '../components/AboutAvatar';
import AboutText from '../components/AboutText';
import AboutTimeline from '../components/AboutTimeline';
import ContactMini from '../components/ContactMini';
import ErrorFallback from '../components/ErrorFallback';
import { Loader } from '../components/index';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

/**
 * AboutSection component with dynamic content and animations
 * @param {string} className - Additional CSS classes
 */
const AboutSection = ({ className = '' }) => {
  const { isDark } = useTheme();
  const sectionRef = useRef(null);
  const backgroundRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  // Fetch about data from Firestore - specific document 'profile'
  const { 
    data: aboutMeData, 
    loading, 
    error 
  } = useFetchCollection(COLLECTIONS.ABOUT_ME);

  // Process the data - find the 'profile' document or use first available
  const aboutData = React.useMemo(() => {
    if (aboutMeData && aboutMeData.length > 0) {
      // Look for document with id 'profile' or use first document
      const profileDoc = aboutMeData.find(doc => doc.id === 'profile') || aboutMeData[0];
      return profileDoc;
    }
    return null;
  }, [aboutMeData]);

  // Background gradient animation on scroll
  useEffect(() => {
    if (!sectionRef.current || !backgroundRef.current) return;

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        // Parallax background gradient
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
          onUpdate: (self) => {
            const progress = self.progress;
            gsap.to(backgroundRef.current, {
              background: isDark 
                ? `linear-gradient(135deg, 
                    hsl(${200 + progress * 60}, 100%, ${5 + progress * 10}%) 0%, 
                    hsl(${280 + progress * 40}, 80%, ${8 + progress * 12}%) 100%)`
                : `linear-gradient(135deg, 
                    hsl(${220 + progress * 40}, 30%, ${92 - progress * 15}%) 0%, 
                    hsl(${280 + progress * 30}, 20%, ${88 - progress * 12}%) 100%)`,
              duration: 0.3,
              ease: "none"
            });
          }
        });
      }

      // Section visibility trigger
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 50%",
        end: "bottom 50%",
        onEnter: () => setIsVisible(true),
        onLeave: () => setIsVisible(false),
        onEnterBack: () => setIsVisible(true),
        onLeaveBack: () => setIsVisible(false)
      });

    }, sectionRef);

    return () => ctx.revert();
  }, [isDark]);

  // Handle error state - show error message without fallback data
  if (error) {
    console.error('Failed to load about content from Firestore profile document:', error.message);
    return (
      <Section 
        id="about"
        className={`
          relative overflow-hidden min-h-screen flex items-center justify-center
          ${className}
        `}
      >
        <Container>
          <ErrorFallback 
            error={error}
            section="About Section"
            onRetry={() => window.location.reload()}
            className="max-w-2xl mx-auto"
          />
        </Container>
      </Section>
    );
  }

  // Handle missing data - don't render section if no data
  if (!loading && !aboutData) {
    return (
      <Section 
        id="about"
        className={`
          relative overflow-hidden min-h-screen flex items-center justify-center
          ${className}
        `}
      >
        <Container>
          <div className="text-center p-8">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">
              About Section Unavailable
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              No data found in Firestore. Please populate your database.
            </p>
          </div>
        </Container>
      </Section>
    );
  }

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <Section 
      id="about"
      className={`
        relative overflow-hidden
        ${className}
      `}
    >
      <Container className="relative z-10 py-24 md:py-32 lg:py-40">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 xl:gap-20 items-center">
          
          {/* Avatar skeleton */}
          <div className="order-2 lg:order-1 flex items-center justify-center">
            <div className={`
              w-64 h-64 md:w-80 md:h-80 rounded-full 
              bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800
              animate-pulse
            `} />
          </div>

          {/* Text skeleton */}
          <div className="order-1 lg:order-2 space-y-8">
            <div className="space-y-4">
              <div className={`
                h-12 md:h-16 w-3/4 rounded-lg
                bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800
                animate-pulse
              `} />
              <div className={`
                h-6 w-1/2 rounded-lg
                bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800
                animate-pulse
              `} />
            </div>
            
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={`
                    h-6 w-full rounded-lg
                    bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800
                    animate-pulse
                  `}
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
            
            {/* Contact skeleton */}
            <div className="flex space-x-4 pt-8">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={`
                    w-16 h-16 rounded-2xl
                    bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800
                    animate-pulse
                  `}
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );

  // Show loading skeleton during data fetch
  if (loading) {
    return <LoadingSkeleton />;
  }

  // Use data directly from Firestore (no fallbacks)
  const displayData = aboutData;

  return (
    <Section 
      ref={sectionRef}
      id="about"
      className={`
        relative overflow-hidden
        ${className}
      `}
      role="main"
      aria-labelledby="about-heading"
    >
      {/* Animated background */}
      <div 
        ref={backgroundRef}
        className={`
          absolute inset-0 transition-all duration-1000
          ${isDark 
            ? 'bg-gradient-to-br from-gray-900 via-purple-900/20 to-cyan-900/10' 
            : 'bg-gradient-to-br from-gray-50 via-purple-50/30 to-cyan-50/20'
          }
        `}
      />

      {/* Floating background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Neon waves */}
        <div className={`
          absolute top-1/4 -left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20
          ${isDark 
            ? 'bg-gradient-to-r from-neon-cyan to-electric-purple' 
            : 'bg-gradient-to-r from-electric-purple/30 to-neon-cyan/30'
          }
          ${isVisible ? 'animate-pulse' : ''}
        `} />
        
        <div className={`
          absolute bottom-1/4 -right-1/4 w-80 h-80 rounded-full blur-3xl opacity-15
          ${isDark 
            ? 'bg-gradient-to-l from-electric-purple to-neon-cyan' 
            : 'bg-gradient-to-l from-neon-cyan/30 to-electric-purple/30'
          }
          ${isVisible ? 'animate-pulse' : ''}
        `} style={{ animationDelay: '1s' }} />

        {/* Grid pattern */}
        <div 
          className={`
            absolute inset-0 opacity-10
            ${isDark ? 'bg-neon-cyan' : 'bg-electric-purple'}
          `}
          style={{
            backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
            backgroundSize: '30px 30px'
          }}
        />
      </div>

      <Container className="relative z-10 py-24 md:py-32 lg:py-40">
        {/* Hidden heading for accessibility */}
        <h1 id="about-heading" className="sr-only">
          About {displayData.name} - {displayData.role}
        </h1>
        


        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 xl:gap-20 items-center">
          
          {/* Left side - Avatar */}
          <div className="order-2 lg:order-1 flex items-center justify-center">
            <AboutAvatar 
              avatar={displayData.avatar}
              name={displayData.name}
            />
          </div>

          {/* Right side - Text content */}
          <div className="order-1 lg:order-2 space-y-12">
            <AboutText
              name={displayData.name}
              role={displayData.role}
              description={displayData.description}
            />

            {/* Contact mini section */}
            <ContactMini 
              contact={displayData.contact}
              className="pt-8"
            />
          </div>
        </div>

        {/* Timeline section */}
        <div className="mt-24 md:mt-32">
          <AboutTimeline timeline={aboutData?.timeline} />
        </div>

        {/* Section divider */}
        <div className="mt-24 flex items-center justify-center">
          <div className={`
            w-32 h-1 rounded-full
            ${isDark 
              ? 'bg-gradient-to-r from-transparent via-neon-cyan to-transparent' 
              : 'bg-gradient-to-r from-transparent via-electric-purple to-transparent'
            }
            animate-pulse
          `} />
        </div>
      </Container>

      {/* Loading overlay for data fetch */}
      {loading && (
        <div className="absolute inset-0 bg-light/90 dark:bg-dark/90 flex items-center justify-center z-20">
          <Loader 
            variant="spinner" 
            size="lg" 
            text="Loading about content..."
          />
        </div>
      )}
    </Section>
  );
};

export default AboutSection;