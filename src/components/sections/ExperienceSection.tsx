/**
 * Experience Section Component
 * 
 * Professional timeline with scroll-triggered animations and interactive elements
 * Features dynamic content from Firestore and comprehensive animation system
 */

import React, { useRef, useEffect } from 'react';
import { useExperience } from '@/lib/react-query';
import { ExperienceTimeline } from '@/components/animations/ExperienceTimeline';
import { createSectionEntrance } from '@/lib/gsap/scroll-animations';
import { cn } from '@/lib/utils';
import type { BaseComponentProps } from '@/types';

interface ExperienceSectionProps extends BaseComponentProps {}

/**
 * Experience Section with scroll-triggered animations
 */
export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ className }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  
  const { data: experienceData, isLoading, error } = useExperience();

  // Initialize scroll-triggered animations
  useEffect(() => {
    if (!sectionRef.current || isLoading) return;

    const cleanups: Array<() => void> = [];

    // Header entrance animation
    if (headerRef.current) {
      const headerCleanup = createSectionEntrance(
        sectionRef.current,
        [headerRef.current],
        {
          animation: 'fadeInUp',
          duration: 1.2,
          scrollConfig: {
            start: 'top 85%',
            end: 'bottom 15%'
          }
        }
      );
      cleanups.push(headerCleanup);
    }

    return () => {
      cleanups.forEach(cleanup => cleanup());
    };
  }, [isLoading]);

  if (error) {
    return (
      <section className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-500 mb-4">Failed to load experience data</h2>
          <p className="text-gray-600 dark:text-gray-400">{error.message}</p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="experience"
      ref={sectionRef}
      className={cn(
        'relative min-h-screen py-20 bg-gradient-to-b from-black via-gray-900 to-gray-800',
        className
      )}
    >
      {/* Background elements */}
      <div className="absolute inset-0 bg-grid-purple/[0.02] bg-grid" />
      <div className="absolute inset-0 bg-gradient-to-r from-purple-900/10 via-transparent to-cyan-900/10" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div ref={headerRef} className="text-center mb-20">
          <h2 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="bg-gradient-to-r from-purple-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Experience
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            My professional journey through various roles, projects, and learning experiences 
            that have shaped my expertise in technology and development.
          </p>
          <div className="mt-8 h-1 w-32 bg-gradient-to-r from-purple-500 to-cyan-600 mx-auto rounded-full"></div>
        </div>

        {isLoading ? (
          // Loading skeleton
          <div className="space-y-12 max-w-4xl mx-auto">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="relative pl-8 pb-12"
              >
                {/* Timeline line skeleton */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-gray-700 to-gray-600"></div>
                
                {/* Timeline dot skeleton */}
                <div className="absolute left-2 top-2 w-4 h-4 bg-gradient-to-r from-gray-700 to-gray-600 rounded-full animate-pulse"></div>
                
                {/* Content skeleton */}
                <div className="bg-gray-800/30 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50 ml-8">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="h-6 bg-gradient-to-r from-gray-700 to-gray-600 rounded w-2/3 mb-2 animate-pulse"></div>
                      <div className="h-4 bg-gradient-to-r from-gray-700 to-gray-600 rounded w-1/2 animate-pulse"></div>
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-r from-gray-700 to-gray-600 rounded-lg animate-pulse"></div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gradient-to-r from-gray-700 to-gray-600 rounded w-full animate-pulse"></div>
                    <div className="h-4 bg-gradient-to-r from-gray-700 to-gray-600 rounded w-3/4 animate-pulse"></div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    {[1, 2, 3].map((j) => (
                      <div key={j} className="h-6 w-16 bg-gradient-to-r from-gray-700 to-gray-600 rounded animate-pulse"></div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : experienceData && experienceData.length > 0 ? (
          <div ref={timelineRef}>
            {/* Experience Timeline Component */}
            <ExperienceTimeline 
              experiences={experienceData || []}
              className="max-w-4xl mx-auto"
            />

            {/* Experience Summary Stats */}
            <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
                <div className="text-4xl font-bold text-purple-400 mb-2">
                  {experienceData.length}+
                </div>
                <div className="text-gray-400">Positions</div>
                <div className="text-sm text-gray-500 mt-1">Professional roles</div>
              </div>
              
              <div className="text-center bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
                <div className="text-4xl font-bold text-cyan-400 mb-2">
                  {new Set(experienceData.flatMap((exp: any) => exp.technologies || [])).size}+
                </div>
                <div className="text-gray-400">Technologies</div>
                <div className="text-sm text-gray-500 mt-1">Tools & frameworks</div>
              </div>
              
              <div className="text-center bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
                <div className="text-4xl font-bold text-blue-400 mb-2">
                  {experienceData.filter((exp: any) => !exp.endDate).length}
                </div>
                <div className="text-gray-400">Current</div>
                <div className="text-sm text-gray-500 mt-1">Active roles</div>
              </div>
            </div>

            {/* Skills gained section */}
            <div className="mt-16 bg-gradient-to-br from-purple-900/20 to-cyan-900/20 rounded-2xl p-8 border border-purple-500/30">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">
                Key Skills Developed
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {Array.from(new Set(experienceData.flatMap((exp: any) => exp.technologies || []))).map((tech: any) => (
                  <div
                    key={tech}
                    className="bg-gray-800/50 backdrop-blur-sm border border-gray-600/50 rounded-lg p-3 text-center hover:scale-105 transition-transform duration-300 hover:border-purple-500/50"
                  >
                    <span className="text-white font-medium text-sm">{tech}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Call to Action */}
            <div className="text-center mt-16">
              <div className="inline-flex items-center gap-4">
                <button
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 bg-gradient-to-r from-purple-500 to-cyan-600 text-white font-semibold rounded-lg hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-purple-500/25"
                >
                  Let's Work Together
                </button>
                <button
                  onClick={() => window.open('https://linkedin.com/in/kalashagnihotri', '_blank')}
                  className="px-8 py-4 border-2 border-purple-500 text-purple-400 font-semibold rounded-lg hover:bg-purple-500 hover:text-white transition-all duration-300"
                >
                  View LinkedIn
                </button>
              </div>
            </div>
          </div>
        ) : (
          // Empty state
          <div className="text-center py-20">
            <div className="mb-8">
              <svg className="w-24 h-24 text-gray-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6M8 8a2 2 0 012-2h4a2 2 0 012 2v6a2 2 0 01-2 2H10a2 2 0 01-2-2V8z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-400 mb-4">No Experience Data</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              Experience timeline will appear here when data is added to Firestore.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};