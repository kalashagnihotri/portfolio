/**
 * AboutTimeline Component
 * 
 * Visual timeline showing key journey moments
 * Features: GSAP scroll reveals, fade/scale animations, responsive design
 * Per about_section.md specifications
 */

import React, { useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useGsapScrollReveal, STAGGERS, DURATIONS } from '@/hooks/animations';

interface TimelineItem {
  year: string;
  title: string;
  description: string;
  icon?: string;
}

interface AboutTimelineProps {
  items?: TimelineItem[];
  className?: string;
}

/**
 * Visual timeline with key moments
 */
export const AboutTimeline: React.FC<AboutTimelineProps> = ({
  items = [
    {
      year: '2021',
      title: 'Started B.Tech IT',
      description: 'Began my journey in Information Technology, discovering passion for web development',
      icon: '🎓'
    },
    {
      year: '2023',
      title: 'First Internship',
      description: 'Full-stack development internship, building real-world applications',
      icon: '💼'
    },
    {
      year: '2024',
      title: 'Current Goals',
      description: 'Finalizing B.Tech, mastering advanced animations and 3D web experiences',
      icon: '🚀'
    }
  ],
  className = ''
}) => {
  const { isDark } = useTheme() as { isDark: boolean };
  const timelineRef = useRef<HTMLDivElement>(null);
  
  // Staggered scroll reveal for timeline items
  useGsapScrollReveal(timelineRef, {
    y: 40,
    stagger: STAGGERS.slow,
    duration: DURATIONS.text,
    start: 'top 80%',
    once: true,
    animateChildren: true
  });
  
  return (
    <div 
      className={`
        relative
        ${className}
      `}
    >
      {/* Section Title */}
      <h3 
        className={`
          text-2xl md:text-3xl font-bold mb-8
          ${isDark ? 'text-text-dark' : 'text-text-light'}
        `}
      >
        My Journey
      </h3>
      
      {/* Timeline container */}
      <div ref={timelineRef} className="relative">
        {/* Vertical line */}
        <div 
          className={`
            absolute left-[20px] top-0 bottom-0 w-0.5
            hidden md:block
            ${isDark ? 'bg-neon-cyan/30' : 'bg-electric-purple/30'}
          `}
          aria-hidden="true"
        />
        
        {/* Timeline items */}
        <div className="space-y-8">
          {items.map((item, index) => (
            <div
              key={index}
              className="relative flex gap-6 md:gap-8"
            >
              {/* Timeline dot */}
              <div 
                className={`
                  flex-shrink-0 w-10 h-10
                  rounded-full
                  flex items-center justify-center
                  border-4
                  z-10
                  transition-all duration-300
                  hover:scale-110
                  ${isDark 
                    ? 'bg-card-dark border-neon-cyan' 
                    : 'bg-card-light border-electric-purple'
                  }
                `}
                style={{
                  boxShadow: isDark 
                    ? '0 0 20px rgba(0, 255, 255, 0.5)' 
                    : '0 0 20px rgba(155, 89, 182, 0.5)'
                }}
              >
                <span className="text-lg">{item.icon || '•'}</span>
              </div>
              
              {/* Content card */}
              <div 
                className={`
                  flex-1 p-6 rounded-lg
                  backdrop-blur-sm
                  border
                  transition-all duration-300
                  hover:scale-[1.02]
                  hover:-translate-y-1
                  ${isDark 
                    ? 'bg-card-dark/50 border-border-dark hover:border-neon-cyan/50' 
                    : 'bg-card-light/50 border-border-light hover:border-electric-purple/50'
                  }
                `}
              >
                {/* Year badge */}
                <div 
                  className={`
                    inline-block px-3 py-1 rounded-full text-sm font-bold mb-3
                    ${isDark 
                      ? 'bg-neon-cyan/20 text-neon-cyan' 
                      : 'bg-electric-purple/20 text-electric-purple'
                    }
                  `}
                >
                  {item.year}
                </div>
                
                {/* Title */}
                <h4 
                  className={`
                    text-xl font-semibold mb-2
                    ${isDark ? 'text-text-dark' : 'text-text-light'}
                  `}
                >
                  {item.title}
                </h4>
                
                {/* Description */}
                <p 
                  className={`
                    text-base leading-relaxed
                    ${isDark ? 'text-text-dark/70' : 'text-text-light/70'}
                  `}
                >
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(AboutTimeline);
