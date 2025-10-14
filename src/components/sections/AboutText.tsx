/**
 * AboutText Component
 * 
 * Scroll-triggered storytelling text blocks
 * Features: GSAP scroll reveals, stagger animation, responsive layout
 * Per about_section.md specifications
 */

import React, { useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useGsapScrollReveal, STAGGERS, DURATIONS } from '@/hooks/animations';

interface AboutTextProps {
  name?: string;
  role?: string;
  intro?: string;
  description?: string;
  className?: string;
}

/**
 * Storytelling text blocks with scroll animations
 */
export const AboutText: React.FC<AboutTextProps> = ({
  name = 'Kalash',
  role = 'B.Tech IT Student / Full-Stack Developer',
  intro = "Hi, I'm Kalash — I build experiences that blend logic with creativity.",
  description = "Final year B.Tech IT student with experience in full-stack development, interactive web animations, and problem-solving. I create dynamic, interactive, and visually engaging web experiences.",
  className = ''
}) => {
  const { isDark } = useTheme() as { isDark: boolean };
  const containerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paragraphsRef = useRef<HTMLDivElement>(null);
  
  // Scroll reveal for heading
  useGsapScrollReveal(headingRef, {
    y: 40,
    duration: DURATIONS.text,
    start: 'top 85%',
    once: true
  });
  
  // Staggered reveal for paragraphs
  useGsapScrollReveal(paragraphsRef, {
    y: 30,
    stagger: STAGGERS.normal,
    duration: DURATIONS.text,
    start: 'top 85%',
    once: true,
    animateChildren: true
  });
  
  // Split description into paragraphs (split by periods for natural breaks)
  const paragraphs = description.split('. ').filter(p => p.trim());
  
  return (
    <div 
      ref={containerRef}
      className={`
        space-y-8
        ${className}
      `}
    >
      {/* Section Heading */}
      <div ref={headingRef}>
        <h2 
          className={`
            text-4xl md:text-5xl font-bold mb-3
            ${isDark ? 'text-text-dark' : 'text-text-light'}
          `}
        >
          About{' '}
          <span 
            className={`
              ${isDark ? 'text-neon-cyan' : 'text-electric-purple'}
              drop-shadow-[0_0_15px_currentColor]
            `}
          >
            {name}
          </span>
        </h2>
        
        <p 
          className={`
            text-xl md:text-2xl font-medium
            ${isDark ? 'text-text-dark/70' : 'text-text-light/70'}
          `}
        >
          {role}
        </p>
      </div>
      
      {/* Glowing divider */}
      <div 
        className={`
          h-1 w-24 rounded-full
          ${isDark ? 'bg-gradient-to-r from-neon-cyan to-electric-purple' : 'bg-gradient-to-r from-electric-purple to-neon-cyan'}
          shadow-lg
        `}
        style={{
          boxShadow: isDark 
            ? '0 0 20px rgba(0, 255, 255, 0.5)' 
            : '0 0 20px rgba(155, 89, 182, 0.5)'
        }}
      />
      
      {/* Intro quote */}
      <blockquote 
        className={`
          text-lg md:text-xl italic
          pl-6 border-l-4
          ${isDark 
            ? 'border-neon-cyan text-text-dark/90' 
            : 'border-electric-purple text-text-light/90'
          }
        `}
      >
        "{intro}"
      </blockquote>
      
      {/* Description paragraphs */}
      <div ref={paragraphsRef} className="space-y-6">
        {paragraphs.map((paragraph, index) => (
          <div
            key={index}
            className={`
              p-6 rounded-lg
              backdrop-blur-sm
              border
              transition-all duration-300
              hover:scale-[1.02]
              ${isDark 
                ? 'bg-card-dark/50 border-border-dark hover:border-neon-cyan/50' 
                : 'bg-card-light/50 border-border-light hover:border-electric-purple/50'
              }
            `}
          >
            <p 
              className={`
                text-base md:text-lg leading-relaxed
                ${isDark ? 'text-text-dark/80' : 'text-text-light/80'}
              `}
            >
              {paragraph.trim()}{index < paragraphs.length - 1 ? '.' : ''}
            </p>
          </div>
        ))}
      </div>
      
      {/* Key highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        {[
          { label: 'Experience', value: '3+ Years', icon: '💼' },
          { label: 'Projects', value: '20+ Built', icon: '🚀' },
          { label: 'Focus', value: 'Full-Stack', icon: '⚡' }
        ].map((stat, index) => (
          <div
            key={index}
            className={`
              p-4 rounded-lg text-center
              border-2
              transition-all duration-300
              hover:scale-105
              ${isDark 
                ? 'border-neon-cyan/30 bg-neon-cyan/5 hover:border-neon-cyan' 
                : 'border-electric-purple/30 bg-electric-purple/5 hover:border-electric-purple'
              }
            `}
          >
            <div className="text-3xl mb-2">{stat.icon}</div>
            <div 
              className={`
                text-2xl font-bold mb-1
                ${isDark ? 'text-neon-cyan' : 'text-electric-purple'}
              `}
            >
              {stat.value}
            </div>
            <div 
              className={`
                text-sm font-medium
                ${isDark ? 'text-text-dark/60' : 'text-text-light/60'}
              `}
            >
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default React.memo(AboutText);
