/**
 * AboutText Component
 * 
 * Scroll-triggered storytelling with animated text blocks
 * Features fade-in animations and neon glow effects on key words
 */

import React, { useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

/**
 * AboutText component with scroll animations
 * @param {string} name - Person's name
 * @param {string} role - Professional role
 * @param {string} description - About description
 * @param {string} className - Additional CSS classes
 */
const AboutText = ({ 
  name,
  role,
  description = '',
  className = ''
}) => {
  const { isDark } = useTheme();
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const roleRef = useRef(null);
  const paragraphsRef = useRef([]);

  // Split description into paragraphs for animated storytelling
  const paragraphs = description.split('.').filter(p => p.trim().length > 0);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Set initial states
      gsap.set([titleRef.current, roleRef.current], {
        opacity: 0,
        y: 30
      });

      gsap.set(paragraphsRef.current, {
        opacity: 0,
        y: 20
      });

      // Title animation
      ScrollTrigger.create({
        trigger: titleRef.current,
        start: "top 85%",
        end: "bottom 15%",
        onEnter: () => {
          gsap.to(titleRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out"
          });
        }
      });

      // Role animation
      ScrollTrigger.create({
        trigger: roleRef.current,
        start: "top 85%",
        end: "bottom 15%",
        onEnter: () => {
          gsap.to(roleRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: 0.2,
            ease: "power3.out"
          });
        }
      });

      // Staggered paragraph animations
      paragraphsRef.current.forEach((paragraph, index) => {
        if (!paragraph) return;
        
        ScrollTrigger.create({
          trigger: paragraph,
          start: "top 90%",
          end: "bottom 10%",
          onEnter: () => {
            gsap.to(paragraph, {
              opacity: 1,
              y: 0,
              duration: 0.8,
              delay: index * 0.1,
              ease: "power3.out"
            });
          }
        });
      });

      // Name glow effect on scroll
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top center",
        end: "bottom center",
        onEnter: () => {
          const nameElement = titleRef.current?.querySelector('.name-glow');
          if (nameElement) {
            gsap.to(nameElement, {
              textShadow: isDark 
                ? '0 0 20px #00ffff, 0 0 40px #00ffff' 
                : '0 0 20px #9b59b6, 0 0 40px #9b59b6',
              duration: 0.5,
              ease: "power2.out"
            });
          }
        }
      });

    }, sectionRef);

    return () => ctx.revert();
  }, [isDark, paragraphs.length]);

  // Don't render if no name provided
  if (!name) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <p className="text-red-500 dark:text-red-400">About content missing from Firestore</p>
      </div>
    );
  }

  // Process name for glow effect
  const processNameWithGlow = (text) => {
    return text.split(' ').map((word, index) => {
      const isNameWord = word.toLowerCase().includes(name.toLowerCase());
      
      if (isNameWord) {
        return (
          <span
            key={index}
            className={`
              name-glow font-bold
              ${isDark 
                ? 'text-neon-cyan' 
                : 'text-electric-purple'
              }
              transition-all duration-300
            `}
          >
            {word}{index < text.split(' ').length - 1 ? ' ' : ''}
          </span>
        );
      }
      
      return (
        <span key={index}>
          {word}{index < text.split(' ').length - 1 ? ' ' : ''}
        </span>
      );
    });
  };

  return (
    <div 
      ref={sectionRef}
      className={`
        space-y-8 md:space-y-10
        ${className}
      `}
    >
      {/* Section Title */}
      <div 
        ref={titleRef}
        className="space-y-2"
      >
        <h2 className={`
          text-4xl md:text-5xl lg:text-6xl font-bold leading-tight
          ${isDark ? 'text-text-dark' : 'text-text-light'}
        `}>
          Meet {processNameWithGlow(name)}
        </h2>
        
        <div 
          ref={roleRef}
          className={`
            text-lg md:text-xl lg:text-2xl font-light
            ${isDark ? 'text-text-dark/80' : 'text-text-light/80'}
          `}
        >
          {role}
        </div>
      </div>

      {/* Glowing separator line */}
      <div className={`
        w-24 h-1 rounded-full
        ${isDark 
          ? 'bg-gradient-to-r from-neon-cyan to-electric-purple shadow-neon' 
          : 'bg-gradient-to-r from-electric-purple to-neon-cyan shadow-neon'
        }
      `} />

      {/* Story paragraphs */}
      <div className="space-y-6 md:space-y-8">
        {paragraphs.map((paragraph, index) => (
          <div
            key={index}
            ref={(el) => (paragraphsRef.current[index] = el)}
            className={`
              text-base md:text-lg lg:text-xl leading-relaxed
              ${isDark ? 'text-text-dark/90' : 'text-text-light/90'}
              backdrop-blur-sm bg-white/5 dark:bg-black/5
              p-6 md:p-8 rounded-2xl
              border border-white/10 dark:border-white/5
            `}
          >
            {paragraph.trim()}.
          </div>
        ))}
      </div>

      {/* Journey timeline indicators */}
      <div className="flex items-center space-x-4 pt-6">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className={`
              w-3 h-3 rounded-full
              ${isDark 
                ? 'bg-neon-cyan/60 shadow-[0_0_10px_rgba(0,255,255,0.6)]' 
                : 'bg-electric-purple/60 shadow-[0_0_10px_rgba(155,89,182,0.6)]'
              }
              animate-pulse
            `}
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
        <div className={`
          text-sm font-medium
          ${isDark ? 'text-neon-cyan' : 'text-electric-purple'}
        `}>
          My Journey
        </div>
      </div>
    </div>
  );
};

export default React.memo(AboutText);