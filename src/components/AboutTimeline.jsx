/**
 * AboutTimeline Component
 * 
 * Visual timeline showcasing key moments in journey
 * Features scroll-triggered animations and neon accent effects
 */

import React, { useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

/**
 * AboutTimeline component with animated journey steps
 * @param {string} className - Additional CSS classes
 */
const AboutTimeline = ({ timeline = [], className = '' }) => {
  const { isDark } = useTheme();
  const timelineRef = useRef(null);
  const itemsRef = useRef([]);
  const lineRef = useRef(null);

  // Use timeline from props (Firestore data)
  const timelineData = timeline;

  useEffect(() => {
    if (!timelineRef.current) return;

    const ctx = gsap.context(() => {
      // Set initial states
      gsap.set(itemsRef.current, {
        opacity: 0,
        x: -50,
        scale: 0.8
      });

      gsap.set(lineRef.current, {
        scaleY: 0,
        transformOrigin: 'top center'
      });

      // Animate timeline line
      ScrollTrigger.create({
        trigger: timelineRef.current,
        start: "top 80%",
        end: "bottom 20%",
        onEnter: () => {
          gsap.to(lineRef.current, {
            scaleY: 1,
            duration: 1,
            ease: "power3.out"
          });
        }
      });

      // Animate timeline items with stagger
      itemsRef.current.forEach((item, index) => {
        if (!item) return;

        ScrollTrigger.create({
          trigger: item,
          start: "top 85%",
          end: "bottom 15%",
          onEnter: () => {
            gsap.to(item, {
              opacity: 1,
              x: 0,
              scale: 1,
              duration: 0.8,
              delay: index * 0.2,
              ease: "back.out(1.7)"
            });
          }
        });

        // Hover interactions
        const handleMouseEnter = () => {
          gsap.to(item, {
            scale: 1.05,
            duration: 0.3,
            ease: "power2.out"
          });
        };

        const handleMouseLeave = () => {
          gsap.to(item, {
            scale: 1,
            duration: 0.3,
            ease: "power2.out"
          });
        };

        item.addEventListener('mouseenter', handleMouseEnter);
        item.addEventListener('mouseleave', handleMouseLeave);

        return () => {
          item.removeEventListener('mouseenter', handleMouseEnter);
          item.removeEventListener('mouseleave', handleMouseLeave);
        };
      });

    }, timelineRef);

    return () => ctx.revert();
  }, []);

  // Don't render if no timeline data
  if (!timelineData || timelineData.length === 0) {
    return null;
  }

  return (
    <div 
      ref={timelineRef}
      className={`
        relative py-12 md:py-16
        ${className}
      `}
    >
      {/* Timeline line */}
      <div 
        ref={lineRef}
        className={`
          absolute left-8 md:left-12 top-0 w-1 h-full rounded-full
          ${isDark 
            ? 'bg-gradient-to-b from-neon-cyan to-electric-purple' 
            : 'bg-gradient-to-b from-electric-purple to-neon-cyan'
          }
          shadow-neon
        `}
      />

      {/* Timeline items */}
      <div className="space-y-8 md:space-y-12">
        {timelineData.map((item, index) => (
          <div
            key={index}
            ref={(el) => (itemsRef.current[index] = el)}
            className="relative flex items-start space-x-6 md:space-x-8"
          >
            {/* Timeline dot */}
            <div className={`
              relative z-10 flex items-center justify-center
              w-16 h-16 rounded-full
              ${isDark 
                ? 'bg-gradient-to-br from-neon-cyan to-electric-purple' 
                : 'bg-gradient-to-br from-electric-purple to-neon-cyan'
              }
              shadow-neon animate-pulse
            `}>
              <div className="w-12 h-12 bg-light dark:bg-dark rounded-full flex items-center justify-center">
                <span className="text-2xl">{item.icon}</span>
              </div>
            </div>

            {/* Content card */}
            <div className={`
              flex-1 p-6 md:p-8 rounded-2xl
              backdrop-blur-sm bg-white/10 dark:bg-black/10
              border border-white/20 dark:border-white/10
              ${isDark 
                ? 'shadow-[0_8px_32px_rgba(0,255,255,0.1)]' 
                : 'shadow-[0_8px_32px_rgba(155,89,182,0.1)]'
              }
              hover:border-white/30 dark:hover:border-white/20
              transition-all duration-300
            `}>
              <div className="flex items-center space-x-4 mb-3">
                <span className={`
                  text-lg font-bold
                  ${isDark ? 'text-neon-cyan' : 'text-electric-purple'}
                `}>
                  {item.year}
                </span>
                <div className={`
                  flex-1 h-px
                  ${isDark 
                    ? 'bg-gradient-to-r from-neon-cyan/50 to-transparent' 
                    : 'bg-gradient-to-r from-electric-purple/50 to-transparent'
                  }
                `} />
              </div>
              
              <h3 className={`
                text-xl md:text-2xl font-bold mb-2
                ${isDark ? 'text-text-dark' : 'text-text-light'}
              `}>
                {item.title}
              </h3>
              
              <p className={`
                text-base md:text-lg
                ${isDark ? 'text-text-dark/80' : 'text-text-light/80'}
              `}>
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Floating background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className={`
              absolute w-32 h-32 rounded-full blur-3xl opacity-20
              ${isDark 
                ? 'bg-gradient-to-r from-neon-cyan to-electric-purple' 
                : 'bg-gradient-to-r from-electric-purple to-neon-cyan'
              }
              animate-pulse
            `}
            style={{
              top: `${20 + i * 30}%`,
              right: `${10 + (i % 2) * 20}%`,
              animationDelay: `${i * 1}s`
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default React.memo(AboutTimeline);