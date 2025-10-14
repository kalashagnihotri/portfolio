/**
 * Contact Section Component
 * 
 * Interactive contact form with animations and comprehensive contact information
 * Features dynamic content from Firestore and comprehensive animation system
 */

import React, { useRef, useEffect } from 'react';
import { useContactInfo } from '@/lib/react-query';
import { ContactInteractions } from '@/components/animations/ContactInteractions';
import { createSectionEntrance } from '@/lib/gsap/scroll-animations';
import { cn } from '@/lib/utils';
import type { BaseComponentProps } from '@/types';

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface ContactSectionProps extends BaseComponentProps {}

/**
 * Contact Section with scroll-triggered animations
 */
export const ContactSection: React.FC<ContactSectionProps> = ({ className }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  
  const { data: contactInfo, isLoading, error } = useContactInfo();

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

    // Content entrance animation
    if (contentRef.current) {
      const contentCleanup = createSectionEntrance(
        sectionRef.current,
        contentRef.current.children,
        {
          animation: 'fadeInUp',
          stagger: 0.2,
          duration: 1.0,
          scrollConfig: {
            start: 'top 70%',
            end: 'bottom 30%'
          }
        }
      );
      cleanups.push(contentCleanup);
    }

    return () => {
      cleanups.forEach(cleanup => cleanup());
    };
  }, [isLoading]);

  // Handle form submission
  const handleFormSubmit = async (formData: ContactFormData): Promise<boolean> => {
    try {
      // TODO: Implement actual form submission logic
      console.log('Form submitted:', formData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Return success (in real implementation, handle actual submission)
      return true;
    } catch (error) {
      console.error('Form submission error:', error);
      return false;
    }
  };

  if (error) {
    console.error('Contact section error:', error);
  }

  return (
    <section
      id="contact"
      ref={sectionRef}
      className={cn(
        'relative min-h-screen py-20 bg-gradient-to-b from-gray-800 via-black to-gray-900',
        className
      )}
    >
      {/* Background elements */}
      <div className="absolute inset-0 bg-grid-cyan/[0.02] bg-grid" />
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div ref={headerRef} className="text-center mb-16">
          <h2 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
              Get In Touch
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Ready to bring your ideas to life? Let's discuss your next project and create something amazing together.
          </p>
          <div className="mt-8 h-1 w-32 bg-gradient-to-r from-cyan-500 to-purple-600 mx-auto rounded-full"></div>
        </div>

        <div ref={contentRef} className="grid lg:grid-cols-2 gap-16 items-start">
          
          {/* Contact Information */}
          <div className="space-y-8">
            <div>
              <h3 className="text-3xl font-bold text-white mb-8">Let's Connect</h3>
              <p className="text-lg text-gray-400 leading-relaxed mb-8">
                I'm always excited to work on interesting projects and collaborate with passionate people. 
                Whether you have a project in mind or just want to chat about technology, I'd love to hear from you.
              </p>
            </div>

            {/* Contact Methods */}
            <div className="space-y-6">
              {contactInfo?.email && (
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="flex items-center gap-4 p-4 bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 hover:border-cyan-500/50 transition-all duration-300 group"
                >
                  <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                    </svg>
                  </div>
                  <div>
                    <div className="text-white font-semibold">Email</div>
                    <div className="text-gray-400">{contactInfo.email}</div>
                  </div>
                </a>
              )}

              <a
                href="https://linkedin.com/in/kalashagnihotri"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300 group"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-700 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </div>
                <div>
                  <div className="text-white font-semibold">LinkedIn</div>
                  <div className="text-gray-400">Professional Profile</div>
                </div>
              </a>

              <a
                href="https://github.com/kalashagnihotri"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300 group"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-700 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                </div>
                <div>
                  <div className="text-white font-semibold">GitHub</div>
                  <div className="text-gray-400">Code Repository</div>
                </div>
              </a>
            </div>

            {/* Availability Status */}
            {contactInfo?.availability && (
              <div className="p-4 bg-green-900/20 border border-green-500/30 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <div>
                    <div className="text-green-400 font-semibold">Currently Available</div>
                    <div className="text-gray-400 text-sm">
                      {contactInfo.responseTime ? `Responds ${contactInfo.responseTime}` : 'Open to new opportunities'}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Contact Form */}
          <div>
            <ContactInteractions
              onSubmit={handleFormSubmit}
              className="bg-gray-800/30 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50"
            />
          </div>
        </div>

        {/* Footer CTA */}
        <div className="text-center mt-20 pt-12 border-t border-gray-700/50">
          <p className="text-gray-400 mb-6">
            Ready to start your next project?
          </p>
          <div className="inline-flex items-center gap-4">
            <button
              onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-6 py-3 border-2 border-cyan-500 text-cyan-400 font-semibold rounded-lg hover:bg-cyan-500 hover:text-white transition-all duration-300"
            >
              View My Work
            </button>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-semibold rounded-lg hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-cyan-500/25"
            >
              Back to Top
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};