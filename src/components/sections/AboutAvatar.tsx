/**
 * AboutAvatar Component
 * 
 * 3D floating avatar with parallax effect
 * Features: circular avatar, GSAP parallax, theme-aware glow, optimized image loading
 * Per about_section.md specifications
 */

import React, { useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useGsapParallax } from '@/hooks/animations';

interface AboutAvatarProps {
  avatarUrl?: string;
  name?: string;
  className?: string;
}

/**
 * Floating avatar with parallax effect
 */
export const AboutAvatar: React.FC<AboutAvatarProps> = ({
  avatarUrl,
  name = 'Kalash',
  className = ''
}) => {
  const { isDark } = useTheme() as { isDark: boolean };
  const avatarRef = useRef<HTMLDivElement>(null);
  
  // Scroll-based parallax effect (slower than scroll)
  useGsapParallax(avatarRef, {
    mode: 'scroll',
    speed: 0.3, // 30% of scroll speed (slower = more parallax)
    direction: 'vertical'
  });
  
  return (
    <div 
      ref={avatarRef}
      className={`
        relative w-full max-w-sm mx-auto
        ${className}
      `}
    >
      {/* Glow background effect */}
      <div 
        className={`
          absolute inset-0 rounded-full blur-3xl opacity-30
          ${isDark ? 'bg-neon-cyan' : 'bg-electric-purple'}
          animate-pulse
        `}
        aria-hidden="true"
      />
      
      {/* Avatar container with floating animation */}
      <div 
        className="
          relative z-10
          rounded-full overflow-hidden
          border-4 
          shadow-2xl
          transform transition-transform duration-300
          hover:scale-105
        "
        style={{
          borderColor: isDark ? '#00ffff' : '#9b59b6',
          boxShadow: isDark 
            ? '0 0 40px rgba(0, 255, 255, 0.3), 0 0 80px rgba(0, 255, 255, 0.1)' 
            : '0 0 40px rgba(155, 89, 182, 0.3), 0 0 80px rgba(155, 89, 182, 0.1)'
        }}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={`${name}'s avatar`}
            className="
              w-full h-full object-cover
              aspect-square
            "
            loading="lazy"
            onError={(e) => {
              // Fallback to placeholder if image fails to load
              e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=400&background=${isDark ? '00ffff' : '9b59b6'}&color=fff&bold=true`;
            }}
          />
        ) : (
          // Placeholder avatar if no image provided
          <div 
            className={`
              w-full aspect-square
              flex items-center justify-center
              text-6xl font-bold
              ${isDark ? 'bg-neon-cyan/10 text-neon-cyan' : 'bg-electric-purple/10 text-electric-purple'}
            `}
          >
            {name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      
      {/* Decorative ring orbits */}
      <div 
        className="
          absolute inset-0 -z-10
          rounded-full
          border-2 border-dashed
          opacity-20
          animate-spin-slow
        "
        style={{
          borderColor: isDark ? '#00ffff' : '#9b59b6',
          width: '110%',
          height: '110%',
          left: '-5%',
          top: '-5%',
          animationDuration: '20s'
        }}
        aria-hidden="true"
      />
      
      <div 
        className="
          absolute inset-0 -z-10
          rounded-full
          border-2 border-dotted
          opacity-10
          animate-spin-slow
        "
        style={{
          borderColor: isDark ? '#9b59b6' : '#00ffff',
          width: '120%',
          height: '120%',
          left: '-10%',
          top: '-10%',
          animationDuration: '30s',
          animationDirection: 'reverse'
        }}
        aria-hidden="true"
      />
    </div>
  );
};

export default React.memo(AboutAvatar);
