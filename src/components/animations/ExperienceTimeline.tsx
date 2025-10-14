/**
 * ExperienceTimeline Component
 * 
 * Animated timeline with scroll-triggered reveals and company logo animations
 * Features path drawing animations and smooth transitions between timeline items
 * Based on detailed_animations.md specifications
 */

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  ANIMATION_CONFIG, 
  createGsapContext, 
  getAnimationDuration
} from '../../lib/gsap/core';

interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  duration: string;
  description: string;
  technologies: string[];
  logo?: string;
  website?: string;
  achievements: string[];
  startDate: Date;
  endDate?: Date;
  isCurrentPosition: boolean;
}

interface ExperienceTimelineProps {
  /**
   * Array of experience items from Firestore
   */
  experiences: ExperienceItem[];
  
  /**
   * Enable path drawing animation
   */
  pathAnimation?: boolean;
  
  /**
   * Enable company logo animations
   */
  logoAnimations?: boolean;
  
  /**
   * Timeline orientation
   */
  orientation?: 'vertical' | 'horizontal';
  
  /**
   * Animation speed multiplier
   */
  speed?: number;
  
  /**
   * On experience select callback
   */
  onExperienceSelect?: (experience: ExperienceItem) => void;
  
  /**
   * Custom CSS classes
   */
  className?: string;
}

interface TimelineNode {
  element: HTMLDivElement | null;
  pathElement: SVGPathElement | null;
  isVisible: boolean;
  animationProgress: number;
}

export const ExperienceTimeline: React.FC<ExperienceTimelineProps> = ({
  experiences,
  pathAnimation = true,
  logoAnimations = true,
  orientation = 'vertical',
  speed: _speed = 1,
  onExperienceSelect,
  className = ''
}) => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const experienceRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const nodeRefs = useRef<Map<string, TimelineNode>>(new Map());
  const cleanupRef = useRef<(() => void) | null>(null);
  const masterTimelineRef = useRef<gsap.core.Timeline | null>(null);
  
  const [selectedExperience, setSelectedExperience] = useState<string | null>(null);
  const [timelineProgress, setTimelineProgress] = useState(0);

  // Sort experiences by start date (most recent first)
  const sortedExperiences = [...experiences].sort((a, b) => 
    new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );

  // Calculate total timeline path
  const calculateTimelinePath = () => {
    if (orientation === 'vertical') {
      const height = sortedExperiences.length * 200; // 200px per experience
      return `M 50 20 L 50 ${height + 20}`;
    } else {
      const width = sortedExperiences.length * 300; // 300px per experience
      return `M 20 50 L ${width + 20} 50`;
    }
  };

  // Initialize timeline nodes
  useEffect(() => {
    const newNodes = new Map<string, TimelineNode>();
    sortedExperiences.forEach(exp => {
      newNodes.set(exp.id, {
        element: null,
        pathElement: null,
        isVisible: false,
        animationProgress: 0
      });
    });
    nodeRefs.current = newNodes;
  }, [sortedExperiences]);

  // Setup scroll-triggered animations
  useEffect(() => {
    if (!timelineRef.current || sortedExperiences.length === 0) return;

    const cleanup = createGsapContext(() => {
      masterTimelineRef.current = gsap.timeline();

      // Animate timeline path drawing
      if (pathAnimation && pathRef.current) {
        const pathLength = pathRef.current.getTotalLength();
        
        gsap.set(pathRef.current, {
          strokeDasharray: pathLength,
          strokeDashoffset: pathLength
        });

        ScrollTrigger.create({
          trigger: timelineRef.current,
          start: 'top 80%',
          end: 'bottom 20%',
          scrub: 1,
          onUpdate: (self) => {
            const progress = self.progress;
            setTimelineProgress(progress);
            
            if (pathRef.current) {
              gsap.set(pathRef.current, {
                strokeDashoffset: pathLength * (1 - progress)
              });
            }
          }
        });
      }

      // Animate individual experience items
      sortedExperiences.forEach((experience, index) => {
        const experienceElement = experienceRefs.current.get(experience.id);
        if (!experienceElement) return;

        // Initial state
        gsap.set(experienceElement, {
          x: orientation === 'vertical' ? (index % 2 === 0 ? -100 : 100) : 0,
          y: orientation === 'horizontal' ? (index % 2 === 0 ? -50 : 50) : 0,
          opacity: 0,
          scale: 0.8
        });

        // Create scroll trigger for each experience
        ScrollTrigger.create({
          trigger: experienceElement,
          start: 'top 85%',
          end: 'bottom 15%',
          toggleActions: 'play none none reverse',
          onEnter: () => {
            // Entrance animation
            const tl = gsap.timeline();
            
            tl.to(experienceElement, {
              x: 0,
              y: 0,
              opacity: 1,
              scale: 1,
              duration: getAnimationDuration(ANIMATION_CONFIG.durations.entrance),
              ease: ANIMATION_CONFIG.eases.entrance,
              delay: index * 0.1
            });

            // Animate logo if present
            if (logoAnimations) {
              const logoElement = experienceElement.querySelector('.company-logo');
              if (logoElement) {
                tl.fromTo(logoElement, 
                  { 
                    scale: 0, 
                    rotation: -180 
                  }, 
                  { 
                    scale: 1, 
                    rotation: 0, 
                    duration: getAnimationDuration(ANIMATION_CONFIG.durations.text),
                    ease: ANIMATION_CONFIG.eases.pop 
                  }, 
                  '-=0.3'
                );
              }
            }

            // Animate timeline node
            const nodeElement = experienceElement.querySelector('.timeline-node');
            if (nodeElement) {
              tl.fromTo(nodeElement,
                {
                  scale: 0,
                  backgroundColor: 'rgba(156, 163, 175, 0.3)' // gray-400
                },
                {
                  scale: 1,
                  backgroundColor: experience.isCurrentPosition 
                    ? 'rgba(34, 211, 238, 1)' // cyan-400
                    : 'rgba(147, 51, 234, 1)', // purple-600
                  duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
                  ease: ANIMATION_CONFIG.eases.pop
                },
                '-=0.5'
              );
            }

            // Update node state
            const node = nodeRefs.current.get(experience.id);
            if (node) {
              nodeRefs.current.set(experience.id, {
                ...node,
                isVisible: true,
                animationProgress: 1
              });
            }
          },
          onLeave: () => {
            // Optional: fade out when scrolling past
            gsap.to(experienceElement, {
              opacity: 0.6,
              scale: 0.95,
              duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
              ease: ANIMATION_CONFIG.eases.smooth
            });
          },
          onEnterBack: () => {
            // Re-enter animation
            gsap.to(experienceElement, {
              opacity: 1,
              scale: 1,
              duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
              ease: ANIMATION_CONFIG.eases.smooth
            });
          }
        });
      });
    });

    cleanupRef.current = cleanup;
    return cleanup;
  }, [sortedExperiences, pathAnimation, logoAnimations, orientation]);

  // Handle experience selection
  const handleExperienceClick = (experience: ExperienceItem) => {
    setSelectedExperience(experience.id);
    
    if (onExperienceSelect) {
      onExperienceSelect(experience);
    }

    // Animate selection
    const experienceElement = experienceRefs.current.get(experience.id);
    if (experienceElement) {
      gsap.to(experienceElement, {
        scale: 1.02,
        duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
        ease: ANIMATION_CONFIG.eases.pop,
        yoyo: true,
        repeat: 1
      });

      // Pulse the timeline node
      const nodeElement = experienceElement.querySelector('.timeline-node');
      if (nodeElement) {
        gsap.to(nodeElement, {
          scale: 1.3,
          duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
          ease: ANIMATION_CONFIG.eases.pop,
          yoyo: true,
          repeat: 1
        });
      }
    }
  };

  // Individual experience card component
  const ExperienceCard = ({ experience, index }: { experience: ExperienceItem; index: number }) => {
    const isLeft = index % 2 === 0;
    const isSelected = selectedExperience === experience.id;
    
    return (
      <div 
        className={`relative flex items-center mb-8 ${
          orientation === 'vertical' 
            ? (isLeft ? 'flex-row' : 'flex-row-reverse') 
            : 'flex-col'
        }`}
      >
        {/* Timeline Node */}
        <div className="timeline-node relative z-10">
          <div
            className={`w-6 h-6 rounded-full border-4 border-gray-800 ${
              orientation === 'vertical' ? 'mx-8' : 'my-4'
            }`}
            style={{
              backgroundColor: experience.isCurrentPosition ? '#22d3ee' : '#9333ea'
            }}
          >
            {/* Pulse effect for current position */}
            {experience.isCurrentPosition && (
              <div
                className="absolute inset-0 rounded-full animate-ping"
                style={{
                  backgroundColor: '#22d3ee',
                  opacity: 0.4
                }}
              />
            )}
          </div>
        </div>

        {/* Experience Content */}
        <div
          ref={(el) => {
            if (el) experienceRefs.current.set(experience.id, el);
          }}
          onClick={() => handleExperienceClick(experience)}
          className={`
            flex-1 max-w-md cursor-pointer group relative
            bg-gray-900/50 backdrop-blur-sm rounded-xl p-6
            border border-gray-700 hover:border-gray-600
            transition-all duration-300
            ${isSelected ? 'ring-2 ring-cyan-400' : ''}
          `}
        >
          {/* Company Logo */}
          {experience.logo && (
            <div className="company-logo w-12 h-12 mb-4 rounded-lg overflow-hidden bg-gray-800 flex items-center justify-center">
              <img 
                src={experience.logo} 
                alt={`${experience.company} logo`}
                className="w-8 h-8 object-contain"
              />
            </div>
          )}

          {/* Content */}
          <div className="space-y-3">
            {/* Header */}
            <div>
              <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">
                {experience.position}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-cyan-400 font-medium">{experience.company}</span>
                {experience.website && (
                  <a
                    href={experience.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.25 5.5a.75.75 0 00-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 00.75-.75v-4a.75.75 0 011.5 0v4A2.25 2.25 0 0112.75 17h-8.5A2.25 2.25 0 012 14.75v-8.5A2.25 2.25 0 014.25 4h5a.75.75 0 010 1.5h-5z" clipRule="evenodd" />
                      <path fillRule="evenodd" d="M6.194 12.753a.75.75 0 001.06.053L16.5 4.44v2.81a.75.75 0 001.5 0v-4.5a.75.75 0 00-.75-.75h-4.5a.75.75 0 000 1.5h2.553l-9.056 8.194a.75.75 0 00-.053 1.06z" clipRule="evenodd" />
                    </svg>
                  </a>
                )}
              </div>
              <p className="text-gray-400 text-sm flex items-center gap-2">
                {experience.duration}
                {experience.isCurrentPosition && (
                  <span className="px-2 py-1 bg-green-500 text-white text-xs rounded-full">
                    Current
                  </span>
                )}
              </p>
            </div>

            {/* Description */}
            <p className="text-gray-300 text-sm leading-relaxed">
              {experience.description}
            </p>

            {/* Achievements */}
            {experience.achievements.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-400 mb-2">Key Achievements:</h4>
                <ul className="space-y-1">
                  {experience.achievements.slice(0, 3).map((achievement, idx) => (
                    <li key={idx} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-cyan-400 mt-1">•</span>
                      <span>{achievement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Technologies */}
            <div className="flex flex-wrap gap-2">
              {experience.technologies.slice(0, 6).map((tech, idx) => (
                <span
                  key={idx}
                  className="px-2 py-1 bg-gray-800 text-cyan-400 text-xs rounded-md border border-gray-700"
                >
                  {tech}
                </span>
              ))}
              {experience.technologies.length > 6 && (
                <span className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-md">
                  +{experience.technologies.length - 6} more
                </span>
              )}
            </div>
          </div>

          {/* Hover glow effect */}
          <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none border-2 border-cyan-400/30" />
        </div>
      </div>
    );
  };

  // Timeline progress indicator
  const TimelineProgress = () => (
    <div className="fixed right-8 top-1/2 transform -translate-y-1/2 z-20 hidden lg:flex flex-col items-center">
      <div className="w-1 h-32 bg-gray-700 rounded-full relative overflow-hidden">
        <div
          className="w-full bg-gradient-to-t from-cyan-400 to-purple-500 rounded-full transition-all duration-300"
          style={{
            height: `${timelineProgress * 100}%`,
            transform: 'translateY(0)'
          }}
        />
      </div>
      <div className="mt-2 text-xs text-gray-400">
        {Math.round(timelineProgress * 100)}%
      </div>
    </div>
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
      if (masterTimelineRef.current) {
        masterTimelineRef.current.kill();
      }
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return (
    <div className={`relative w-full max-w-4xl mx-auto ${className}`}>
      {/* Timeline Progress Indicator */}
      <TimelineProgress />
      
      {/* Timeline Container */}
      <div
        ref={timelineRef}
        className={`relative ${
          orientation === 'vertical' ? 'space-y-0' : 'flex space-x-8 overflow-x-auto'
        }`}
      >
        {/* SVG Timeline Path */}
        <svg
          className={`absolute ${
            orientation === 'vertical' 
              ? 'left-1/2 transform -translate-x-1/2 w-1 h-full'
              : 'top-1/2 transform -translate-y-1/2 w-full h-1'
          } pointer-events-none z-0`}
          style={{
            minHeight: orientation === 'vertical' ? `${sortedExperiences.length * 200}px` : '2px',
            minWidth: orientation === 'horizontal' ? `${sortedExperiences.length * 300}px` : '2px'
          }}
        >
          <defs>
            <linearGradient id="timelineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#22d3ee', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#9333ea', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          <path
            ref={pathRef}
            d={calculateTimelinePath()}
            stroke="url(#timelineGradient)"
            strokeWidth="2"
            fill="none"
            className="drop-shadow-lg"
          />
        </svg>

        {/* Experience Items */}
        <div className={orientation === 'vertical' ? 'relative z-10' : 'flex gap-8'}>
          {sortedExperiences.map((experience, index) => (
            <ExperienceCard
              key={experience.id}
              experience={experience}
              index={index}
            />
          ))}
        </div>
      </div>

      {/* Experience Count */}
      <div className="text-center mt-8 text-gray-400">
        {sortedExperiences.length} professional experiences
      </div>
    </div>
  );
};

export default ExperienceTimeline;