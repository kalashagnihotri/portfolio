/**
 * Projects Section Component
 * 
 * Cinematic project showcase with scroll-triggered animations, parallax effects, and interactive cards
 * Features dynamic content from Firestore and comprehensive animation system
 */

import React, { useRef, useEffect } from 'react';
import { useProjects, useFeaturedProjects } from '@/lib/react-query';
import { ProjectShowcase } from '@/components/animations/ProjectShowcase';
import { createSectionEntrance } from '@/lib/gsap/scroll-animations';
import { cn } from '@/lib/utils';
import type { BaseComponentProps } from '@/types';

interface ProjectsSectionProps extends BaseComponentProps {}

/**
 * Projects Section with scroll-triggered animations
 */
export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ className }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const projectsContainerRef = useRef<HTMLDivElement>(null);
  
  const { data: allProjects, isLoading, error } = useProjects();
  const { data: featuredProjects } = useFeaturedProjects();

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

    // Projects container animation
    if (projectsContainerRef.current) {
      const projectsCleanup = createSectionEntrance(
        sectionRef.current,
        projectsContainerRef.current.children,
        {
          animation: 'fadeInUp',
          stagger: 0.3,
          duration: 1.0,
          scrollConfig: {
            start: 'top 70%',
            end: 'bottom 30%'
          }
        }
      );
      cleanups.push(projectsCleanup);
    }

    return () => {
      cleanups.forEach(cleanup => cleanup());
    };
  }, [isLoading]);

  if (error) {
    return (
      <section className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-500 mb-4">Failed to load projects</h2>
          <p className="text-gray-600 dark:text-gray-400">{error.message}</p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={cn(
        'relative min-h-screen py-20 bg-gradient-to-b from-gray-800 via-gray-900 to-black',
        className
      )}
    >
      {/* Animated background grid */}
      <div className="absolute inset-0 bg-grid-cyan/[0.03] bg-grid" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/50" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div ref={headerRef} className="text-center mb-20">
          <h2 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              My Projects
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Explore my portfolio of interactive experiences, full-stack applications, and creative experiments 
            that showcase modern web development techniques.
          </p>
          <div className="mt-8 h-1 w-32 bg-gradient-to-r from-cyan-500 to-purple-600 mx-auto rounded-full"></div>
        </div>

        {isLoading ? (
          // Loading skeleton
          <div className="space-y-12">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-gray-800/30 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 animate-pulse"
              >
                <div className="grid lg:grid-cols-2 gap-8 items-center">
                  <div className="space-y-4">
                    <div className="h-8 bg-gradient-to-r from-gray-700 to-gray-600 rounded w-3/4"></div>
                    <div className="h-4 bg-gradient-to-r from-gray-700 to-gray-600 rounded w-full"></div>
                    <div className="h-4 bg-gradient-to-r from-gray-700 to-gray-600 rounded w-5/6"></div>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4].map((j) => (
                        <div key={j} className="h-8 w-20 bg-gradient-to-r from-gray-700 to-gray-600 rounded"></div>
                      ))}
                    </div>
                  </div>
                  <div className="h-64 bg-gradient-to-r from-gray-700 to-gray-600 rounded-xl"></div>
                </div>
              </div>
            ))}
          </div>
        ) : allProjects && allProjects.length > 0 ? (
          <div ref={projectsContainerRef} className="space-y-8">
            {/* Featured Projects First */}
            {featuredProjects && featuredProjects.length > 0 && (
              <div className="mb-16">
                <h3 className="text-3xl font-bold text-cyan-400 mb-8 text-center">Featured Projects</h3>
                <ProjectShowcase 
                  projects={featuredProjects || []} 
                  className="mb-12"
                />
              </div>
            )}

            {/* All Projects */}
            <div className="mb-12">
              <h3 className="text-3xl font-bold text-white mb-8 text-center">All Projects</h3>
              <ProjectShowcase 
                projects={allProjects || []}
              />
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
              <div className="text-center bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
                <div className="text-3xl font-bold text-cyan-400 mb-2">
                  {allProjects.length}+
                </div>
                <div className="text-gray-400">Projects Built</div>
              </div>
              <div className="text-center bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
                <div className="text-3xl font-bold text-purple-400 mb-2">
                  {new Set((allProjects || []).flatMap((p: any) => p.techStack || [])).size}+
                </div>
                <div className="text-gray-400">Technologies</div>
              </div>
              <div className="text-center bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
                <div className="text-3xl font-bold text-pink-400 mb-2">
                  {featuredProjects?.length || 0}
                </div>
                <div className="text-gray-400">Featured</div>
              </div>
              <div className="text-center bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
                <div className="text-3xl font-bold text-green-400 mb-2">
                  {(allProjects || []).filter((p: any) => p.status === 'completed').length}
                </div>
                <div className="text-gray-400">Completed</div>
              </div>
            </div>

            {/* Call to Action */}
            <div className="text-center mt-16">
              <div className="inline-flex items-center gap-4">
                <button
                  onClick={() => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-semibold rounded-lg hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-cyan-500/25"
                >
                  View Experience
                </button>
                <button
                  onClick={() => window.open('https://github.com/kalashagnihotri', '_blank')}
                  className="px-8 py-4 border-2 border-cyan-500 text-cyan-400 font-semibold rounded-lg hover:bg-cyan-500 hover:text-white transition-all duration-300"
                >
                  See More on GitHub
                </button>
              </div>
            </div>
          </div>
        ) : (
          // Empty state
          <div className="text-center py-20">
            <div className="mb-8">
              <svg className="w-24 h-24 text-gray-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-400 mb-4">No Projects Yet</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              Projects will appear here when they're added to Firestore. Check back soon!
            </p>
          </div>
        )}
      </div>
    </section>
  );
};