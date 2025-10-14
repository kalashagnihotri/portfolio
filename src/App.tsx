/**
 * Main Application Component
 * 
 * Complete portfolio with comprehensive scroll-triggered animations
 * Features all sections with GSAP animations, dynamic Firestore content, and responsive design
 */

import React, { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { QueryProvider } from './components/providers/QueryProvider';
import { 
  HeroSection, 
  AboutSection,
  TechStack,
  ProjectsSection, 
  ExperienceSection, 
  ContactSection 
} from './components/sections';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

/**
 * Main App component with comprehensive scroll animations
 */
const App: React.FC = () => {
  // Initialize global GSAP settings for smooth scroll animations
  useEffect(() => {
    // Configure ScrollTrigger defaults
    ScrollTrigger.defaults({
      scroller: window,
      start: "top 80%",
      end: "bottom 20%",
      toggleActions: "play none none reverse"
    });

    // Handle resize events to refresh ScrollTrigger calculations
    const handleResize = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener('resize', handleResize);

    // Set up smooth scrolling behavior
    gsap.config({
      force3D: true,
      nullTargetWarn: false
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      ScrollTrigger.killAll();
    };
  }, []);

  // Initialize scroll progress indicator animation
  useEffect(() => {
    const updateScrollProgress = () => {
      const scrollProgress = document.getElementById('scroll-progress');
      if (scrollProgress) {
        const scrollTop = window.scrollY;
        const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercentage = scrollTop / documentHeight;
        
        gsap.set(scrollProgress, {
          scaleX: Math.min(Math.max(scrollPercentage, 0), 1),
          transformOrigin: "left center"
        });
      }
    };

    // Initialize with current scroll position
    updateScrollProgress();

    // Update on scroll with throttling for performance
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateScrollProgress();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <QueryProvider>
      <div className="min-h-screen bg-gray-900 text-white overflow-x-hidden selection:bg-cyan-400/20 selection:text-cyan-300">
        
        {/* Scroll progress indicator */}
        <div 
          id="scroll-progress"
          className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-purple-600 transform origin-left scale-x-0 z-50"
        />

        {/* Main Portfolio Sections with Scroll Animations */}
        <main className="relative">
          <HeroSection className="min-h-screen" />
          <AboutSection />
          <TechStack />
          <ProjectsSection />
          <ExperienceSection />
          <ContactSection />
        </main>

        {/* Development indicator */}
        {process.env.NODE_ENV === 'development' && (
          <div className="fixed bottom-4 right-4 bg-black/80 backdrop-blur-sm rounded-lg p-3 text-xs font-mono z-50 hidden lg:block">
            <div className="text-cyan-400">🎭 Scroll Animations Active</div>
            <div className="text-gray-400">GSAP ScrollTrigger: ✓</div>
            <div className="text-gray-400">6 Sections: ✓</div>
            <div className="text-purple-400">3D Skills Network: ✓</div>
          </div>
        )}
      </div>
    </QueryProvider>
  );
};

export default App;