/**
 * SkillNode Component
 * 
 * Individual skill icon with hover effects and animations
 * Features glow effects, responsive scaling, and accessibility support
 */

import React, { forwardRef, useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Skill Node with interactive animations
 * @param {Object} skill - Skill data object
 * @param {Object} position - X,Y position percentages
 * @param {Function} onHover - Hover event handler
 * @param {Function} onLeave - Leave event handler
 * @param {Object} mousePosition - Current mouse position for parallax
 * @param {string} className - Additional CSS classes
 */
const SkillNode = forwardRef(({ 
  skill, 
  position, 
  onHover, 
  onLeave,
  mousePosition = { x: 50, y: 50 },
  className = '' 
}, ref) => {
  const { isDark } = useTheme();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Parallax offset calculation
  const parallaxX = (mousePosition.x - 50) * 0.02;
  const parallaxY = (mousePosition.y - 50) * 0.02;

  // Handle image loading
  useEffect(() => {
    if (skill.icon) {
      const img = new Image();
      img.onload = () => setImageLoaded(true);
      img.onerror = () => setImageError(true);
      img.src = skill.icon;
    }
  }, [skill.icon]);

  // Get initials if no icon
  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div
      ref={ref}
      className={`
        absolute transform -translate-x-1/2 -translate-y-1/2
        cursor-pointer group
        ${className}
      `}
      style={{
        left: `${position.x + parallaxX}%`,
        top: `${position.y + parallaxY}%`,
        zIndex: 10
      }}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onFocus={onHover}
      onBlur={onLeave}
      tabIndex={0}
      role="button"
      aria-label={`${skill.name} - ${skill.category}`}
    >
      {/* Glow Effect Background */}
      <div 
        className={`
          absolute inset-0 rounded-full blur-md opacity-0
          group-hover:opacity-30 group-focus:opacity-30
          transition-opacity duration-300
        `}
        style={{
          backgroundColor: skill.color,
          width: '120%',
          height: '120%',
          left: '-10%',
          top: '-10%'
        }}
      />

      {/* Outer Ring */}
      <div 
        className={`
          relative w-16 h-16 md:w-20 md:h-20 rounded-full p-1
          transition-all duration-300
          ${isDark 
            ? 'bg-gray-800 hover:bg-gray-700 border border-gray-600' 
            : 'bg-white hover:bg-gray-50 border border-gray-200'
          }
          group-hover:border-2 group-focus:border-2
          shadow-lg hover:shadow-xl
        `}
        style={{
          borderColor: skill.color,
          boxShadow: `0 4px 20px ${skill.color}20`
        }}
      >
        {/* Inner Content */}
        <div className={`
          w-full h-full rounded-full flex items-center justify-center
          ${isDark ? 'bg-gray-900' : 'bg-gray-50'}
          transition-colors duration-300
        `}>
          
          {/* Skill Icon or Initials */}
          {!imageError && skill.icon ? (
            <>
              {/* Loading State */}
              {!imageLoaded && (
                <div className={`
                  w-8 h-8 md:w-10 md:h-10 rounded
                  ${isDark ? 'bg-gray-700' : 'bg-gray-300'}
                  animate-pulse
                `} />
              )}
              
              {/* Actual Icon */}
              <img
                src={skill.icon}
                alt={`${skill.name} icon`}
                className={`
                  w-8 h-8 md:w-10 md:h-10 object-contain
                  transition-all duration-300
                  group-hover:scale-110 group-focus:scale-110
                  ${imageLoaded ? 'opacity-100' : 'opacity-0'}
                `}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageError(true)}
                loading="lazy"
              />
            </>
          ) : (
            /* Fallback Initials */
            <span 
              className={`
                text-sm md:text-base font-bold
                transition-all duration-300
                group-hover:scale-110 group-focus:scale-110
              `}
              style={{ color: skill.color }}
            >
              {getInitials(skill.name)}
            </span>
          )}
        </div>
      </div>

      {/* Pulse Animation Ring */}
      <div 
        className={`
          absolute inset-0 rounded-full
          animate-ping opacity-20
          pointer-events-none
        `}
        style={{
          backgroundColor: skill.color,
          animationDuration: '3s'
        }}
      />

      {/* Skill Name Label (Hidden by default, shown on hover) */}
      <div className={`
        absolute top-full left-1/2 transform -translate-x-1/2
        mt-2 px-2 py-1 rounded text-xs font-medium
        opacity-0 group-hover:opacity-100 group-focus:opacity-100
        transition-opacity duration-300
        ${isDark 
          ? 'bg-gray-800 text-white border border-gray-600' 
          : 'bg-white text-gray-900 border border-gray-200'
        }
        whitespace-nowrap pointer-events-none
        shadow-lg z-20
      `}>
        {skill.name}
      </div>
    </div>
  );
});

SkillNode.displayName = 'SkillNode';

export default React.memo(SkillNode);