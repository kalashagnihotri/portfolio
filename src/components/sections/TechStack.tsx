/**
 * TechStack Section
 * 
 * Displays the 3D interactive skill network visualization.
 * Features a gradient text header and integrates SkillNetwork3D component.
 * 
 * Responsive:
 * - Desktop: Full 3D interactive experience
 * - Mobile: Touch-enabled with auto-rotation
 */

import React, { lazy, Suspense, useRef } from 'react';
import { useGsapScrollReveal } from '@/hooks/animations';
import Loader from '@/components/Loader';
import ErrorBoundary from '@/components/AppErrorBoundary';

// Lazy load the 3D component for performance
const SkillNetwork3D = lazy(() => import('@/components/SkillNetwork3D/SkillNetwork3D'));

export const TechStack: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  // Scroll reveal animation
  useGsapScrollReveal(sectionRef, {
    targets: () => [headerRef.current].filter(Boolean),
    animation: 'fadeInUp',
    y: 40,
    start: 'top 80%',
    once: true,
  });

  return (
    <section
      ref={sectionRef}
      id="tech-stack"
      className="relative min-h-screen py-20 px-6 md:px-12 lg:px-20"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-neon-cyan/5 to-transparent pointer-events-none" />

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div ref={headerRef} className="text-center mb-12 opacity-0">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
            <span className="text-gradient bg-gradient-to-r from-neon-cyan via-electric-purple to-neon-cyan bg-clip-text text-transparent">
              Tech Stack
            </span>
          </h2>
          
          <p className="text-sm md:text-base text-gray-400 dark:text-gray-500 max-w-2xl mx-auto">
            Tools I use to build magic ✨
          </p>

          <p className="text-xs md:text-sm text-gray-500 dark:text-gray-600 mt-4 max-w-xl mx-auto">
            Explore the interactive 3D skill network. Drag nodes, hover for details, and discover the technologies that power my work.
          </p>
        </div>

        {/* 3D Skill Network */}
        <div className="relative">
          <ErrorBoundary>
            <Suspense
              fallback={
                <div className="flex items-center justify-center h-[600px]">
                  <Loader variant="neon" size="lg" />
                </div>
              }
            >
              <SkillNetwork3D />
            </Suspense>
          </ErrorBoundary>
        </div>

        {/* Desktop instructions */}
        <div className="hidden md:block mt-8 text-center">
          <div className="inline-flex items-center gap-6 text-xs text-gray-400 dark:text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-neon-cyan/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-neon-cyan" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                </svg>
              </div>
              <span>Click & Drag</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-electric-purple/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-electric-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <span>Hover for Details</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-neon-cyan/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-neon-cyan" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                </svg>
              </div>
              <span>Scroll to Zoom</span>
            </div>
          </div>
        </div>

        {/* Mobile instructions */}
        <div className="md:hidden mt-8 text-center">
          <div className="inline-flex flex-col gap-3 text-xs text-gray-400 dark:text-gray-500">
            <div className="flex items-center justify-center gap-2">
              <div className="w-6 h-6 rounded-full bg-neon-cyan/20 flex items-center justify-center">
                <svg className="w-3 h-3 text-neon-cyan" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
                </svg>
              </div>
              <span>Tap & drag to explore</span>
            </div>

            <div className="flex items-center justify-center gap-2">
              <div className="w-6 h-6 rounded-full bg-electric-purple/20 flex items-center justify-center">
                <svg className="w-3 h-3 text-electric-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
                </svg>
              </div>
              <span>Pinch to zoom</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechStack;
