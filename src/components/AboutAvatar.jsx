/**
 * AboutAvatar Component
 * 
 * Floating avatar with 3D effects and parallax animation
 * Features smooth hover interactions and theme-aware styling
 */

import React, { useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

/**
 * AboutAvatar component with floating animations and parallax
 * @param {string} avatar - Avatar image URL
 * @param {string} name - Person's name for alt text
 * @param {string} className - Additional CSS classes
 */
const AboutAvatar = ({ 
  avatar, 
  name, 
  className = '' 
}) => {
  const { isDark } = useTheme();
  const avatarRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!avatarRef.current || !containerRef.current) return;

    const ctx = gsap.context(() => {
      // Initial floating animation
      gsap.to(avatarRef.current, {
        y: -10,
        duration: 2,
        ease: "power2.inOut",
        yoyo: true,
        repeat: -1
      });

      // Parallax effect on scroll
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;
          gsap.to(avatarRef.current, {
            y: progress * -50,
            rotation: progress * 5,
            duration: 0.3,
            ease: "none"
          });
        }
      });

      // Hover interactions
      const avatar = avatarRef.current;
      
      const handleMouseEnter = () => {
        gsap.to(avatar, {
          scale: 1.05,
          rotation: 5,
          duration: 0.3,
          ease: "back.out(1.7)"
        });
      };

      const handleMouseLeave = () => {
        gsap.to(avatar, {
          scale: 1,
          rotation: 0,
          duration: 0.3,
          ease: "back.out(1.7)"
        });
      };

      avatar.addEventListener('mouseenter', handleMouseEnter);
      avatar.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        avatar.removeEventListener('mouseenter', handleMouseEnter);
        avatar.removeEventListener('mouseleave', handleMouseLeave);
      };
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`
        flex items-center justify-center
        ${className}
      `}
    >
      <div className="relative">
        {/* Glow background effects */}
        <div className={`
          absolute inset-0 rounded-full blur-xl opacity-30
          ${isDark 
            ? 'bg-gradient-to-r from-neon-cyan to-electric-purple' 
            : 'bg-gradient-to-r from-electric-purple to-neon-cyan'
          }
          animate-pulse
        `} />
        
        {/* Rotating border ring */}
        <div className={`
          absolute inset-0 rounded-full p-1
          ${isDark
            ? 'bg-gradient-to-r from-neon-cyan via-electric-purple to-neon-cyan'
            : 'bg-gradient-to-r from-electric-purple via-neon-cyan to-electric-purple'
          }
          animate-spin
        `} style={{ animationDuration: '8s' }}>
          <div className="w-full h-full rounded-full bg-light dark:bg-dark" />
        </div>

        {/* Avatar image */}
        <div 
          ref={avatarRef}
          className={`
            relative w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden
            cursor-pointer transform-gpu
            ${isDark 
              ? 'shadow-[0_0_30px_rgba(0,255,255,0.3)]' 
              : 'shadow-[0_0_30px_rgba(155,89,182,0.3)]'
            }
          `}
        >
          {avatar ? (
            <img 
              src={avatar}
              alt={`${name}'s avatar`}
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          
          {/* Fallback avatar */}
          <div 
            className={`
              w-full h-full flex items-center justify-center
              ${avatar ? 'hidden' : 'flex'}
              ${isDark 
                ? 'bg-gradient-to-br from-gray-800 to-gray-900 text-neon-cyan' 
                : 'bg-gradient-to-br from-gray-100 to-gray-200 text-electric-purple'
              }
            `}
          >
            <span className="text-6xl font-bold">
              {name ? name.charAt(0).toUpperCase() : '?'}
            </span>
          </div>
        </div>

        {/* Floating particles around avatar */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className={`
                absolute w-2 h-2 rounded-full
                ${isDark ? 'bg-neon-cyan' : 'bg-electric-purple'}
                opacity-60 animate-ping
              `}
              style={{
                top: `${15 + i * 12}%`,
                left: `${10 + (i % 2) * 75}%`,
                animationDelay: `${i * 0.5}s`,
                animationDuration: '2s'
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(AboutAvatar);