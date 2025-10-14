/**
 * AboutSection Component
 * 
 * Complete About section with split layout, avatar, storytelling, and timeline
 * Features: GSAP animations, Firestore data, responsive design, theme-aware styling
 * Per about_section.md specifications
 */

import React, { useRef, Suspense, lazy } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useAboutData } from '@/lib/react-query';
import { useGsapScrollReveal, DURATIONS } from '@/hooks/animations';
import { Loader } from '@/components/common/Loader';
import ErrorFallback from '@/components/ErrorFallback';
import type { BaseComponentProps } from '@/types';

// Lazy load sub-components for performance
const AboutAvatar = lazy(() => import('./AboutAvatar'));
const AboutText = lazy(() => import('./AboutText'));
const AboutTimeline = lazy(() => import('./AboutTimeline'));
const ContactMini = lazy(() => import('./ContactMini'));

interface AboutSectionProps extends BaseComponentProps {}

/**
 * About Section - Scroll-triggered storytelling with 3D avatar
 */
export const AboutSection: React.FC<AboutSectionProps> = ({ className = '' }) => {
  const { isDark } = useTheme() as { isDark: boolean };
  const sectionRef = useRef<HTMLElement>(null);
  const leftColumnRef = useRef<HTMLDivElement>(null);
  const rightColumnRef = useRef<HTMLDivElement>(null);
  
  // Fetch dynamic content from Firestore
  const { data: aboutData, isLoading, error } = useAboutData();
  
  // Fallback content if Firestore fails
  const fallbackData = {
    name: 'Krish',
    role: 'B.Tech IT Student / Full-Stack Developer',
    intro: "Hi, I'm Krish — I build experiences that blend logic with creativity.",
    description: "Final year B.Tech IT student with experience in full-stack development, interactive web animations, and problem-solving. I create dynamic, interactive, and visually engaging web experiences.",
    avatar: undefined,
    contact: {
      email: 'krish@example.com',
      linkedin: 'https://linkedin.com/in/krish',
      github: 'https://github.com/krish'
    }
  };
  
  const displayData = aboutData || fallbackData;
  
  // Scroll reveal for columns
  useGsapScrollReveal(leftColumnRef, {
    x: -40,
    duration: DURATIONS.entrance,
    start: 'top 75%',
    once: true
  });
  
  useGsapScrollReveal(rightColumnRef, {
    x: 40,
    duration: DURATIONS.entrance,
    start: 'top 75%',
    once: true,
    delay: 0.2
  });
  
  // Log warning if Firestore data fails
  React.useEffect(() => {
    if (error) {
      console.warn('AboutSection: Failed to load data from Firestore, using fallback content');
    }
  }, [error]);
  
  // Handle error state
  if (error && !aboutData) {
    return (
      <ErrorFallback 
        error={error} 
        section="About" 
        onRetry={() => window.location.reload()} 
      />
    );
  }
  
  return (
    <section 
      ref={sectionRef}
      id="about"
      className={`
        relative w-full min-h-screen
        py-24 md:py-32
        overflow-hidden
        ${isDark ? 'bg-background-dark' : 'bg-background-light'}
        ${className}
      `}
      aria-label="About section"
    >
      {/* Animated gradient background */}
      <div 
        className={`
          absolute inset-0 -z-10
          ${isDark 
            ? 'bg-gradient-to-br from-background-dark via-neon-cyan/5 to-electric-purple/5' 
            : 'bg-gradient-to-br from-background-light via-electric-purple/5 to-neon-cyan/5'
          }
        `}
        aria-hidden="true"
      />
      
      {/* Cyberpunk neon waves */}
      <div 
        className="absolute inset-0 -z-10 opacity-10"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 20% 50%, rgba(0, 255, 255, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(155, 89, 182, 0.1) 0%, transparent 50%)'
            : 'radial-gradient(circle at 20% 50%, rgba(155, 89, 182, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(0, 255, 255, 0.1) 0%, transparent 50%)'
        }}
        aria-hidden="true"
      />
      
      {/* Content container */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[60vh]">
            <Loader variant="neon" size="lg" />
          </div>
        ) : (
          <Suspense fallback={
            <div className="flex items-center justify-center min-h-[60vh]">
              <Loader variant="neon" size="md" />
            </div>
          }>
            {/* Split layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
              {/* Left column: Avatar */}
              <div ref={leftColumnRef} className="flex flex-col items-center lg:items-start space-y-8">
                <AboutAvatar 
                  avatarUrl={displayData.avatar}
                  name={displayData.name}
                />
                
                {/* Contact links */}
                <ContactMini 
                  email={displayData.contact?.email}
                  linkedin={displayData.contact?.linkedin}
                  github={displayData.contact?.github}
                  className="w-full"
                />
              </div>
              
              {/* Right column: Text + Timeline */}
              <div ref={rightColumnRef} className="space-y-12">
                <AboutText 
                  name={displayData.name}
                  role={displayData.role}
                  intro={displayData.intro}
                  description={displayData.description}
                />
                
                <AboutTimeline />
              </div>
            </div>
          </Suspense>
        )}
      </div>
    </section>
  );
};

export default React.memo(AboutSection);