/**
 * SkillTooltip Component
 * 
 * Floating tooltip for detailed skill information
 * Features smooth animations and theme-aware styling
 */

import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Skill Tooltip with enhanced information display
 * @param {Object} skill - Skill data object
 * @param {string} className - Additional CSS classes
 */
const SkillTooltip = ({ skill, className = '' }) => {
  const { isDark } = useTheme();
  const [position, setPosition] = useState({ x: 0, y: 0 });

  // Update tooltip position based on mouse
  useEffect(() => {
    const handleMouseMove = (e) => {
      // Offset tooltip to avoid cursor overlap
      const offsetX = 20;
      const offsetY = -10;
      
      setPosition({
        x: e.clientX + offsetX,
        y: e.clientY + offsetY
      });
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Category descriptions for enhanced information
  const getCategoryDescription = (category) => {
    const descriptions = {
      'Frontend': 'User Interface & Experience',
      'Backend': 'Server & API Development',
      'Database': 'Data Management & Storage',
      'Tools': 'Development & Productivity',
      'Animation': 'Motion Graphics & Interactions',
      '3D / Visualization': '3D Graphics & Data Visualization',
      'Programming Language': 'Core Programming Language'
    };
    return descriptions[category] || 'Technology Tool';
  };

  // Skill level estimation (mock data for demo)
  const getSkillLevel = (skillName) => {
    const levels = {
      'React': 'Expert',
      'JavaScript': 'Expert',
      'Node.js': 'Advanced',
      'MongoDB': 'Intermediate',
      'GSAP': 'Advanced',
      'Three.js': 'Intermediate'
    };
    return levels[skillName] || 'Proficient';
  };

  return (
    <div
      className={`
        fixed z-50 pointer-events-none
        transform -translate-x-1/2 -translate-y-full
        transition-all duration-200 ease-out
        ${className}
      `}
      style={{
        left: position.x,
        top: position.y
      }}
    >
      {/* Tooltip Container */}
      <div className={`
        relative p-4 rounded-xl shadow-2xl
        border backdrop-blur-sm
        ${isDark 
          ? 'bg-gray-900/95 border-gray-700 text-white' 
          : 'bg-white/95 border-gray-200 text-gray-900'
        }
        min-w-[200px] max-w-[280px]
      `}>
        
        {/* Skill Header */}
        <div className="flex items-center space-x-3 mb-3">
          {/* Skill Icon */}
          {skill.icon && (
            <div className="flex-shrink-0">
              <img
                src={skill.icon}
                alt={`${skill.name} icon`}
                className="w-8 h-8 object-contain"
              />
            </div>
          )}
          
          {/* Skill Name */}
          <div>
            <h3 className="font-bold text-lg leading-tight">
              {skill.name}
            </h3>
            <p className={`
              text-sm
              ${isDark ? 'text-gray-400' : 'text-gray-600'}
            `}>
              {getCategoryDescription(skill.category)}
            </p>
          </div>
        </div>

        {/* Skill Details */}
        <div className="space-y-2">
          {/* Category Badge */}
          <div className="flex items-center justify-between">
            <span className={`
              text-xs font-medium
              ${isDark ? 'text-gray-300' : 'text-gray-700'}
            `}>
              Category
            </span>
            <span 
              className={`
                px-2 py-1 rounded-full text-xs font-medium
                ${isDark ? 'bg-gray-800' : 'bg-gray-100'}
              `}
              style={{ 
                color: skill.color,
                backgroundColor: `${skill.color}15`
              }}
            >
              {skill.category}
            </span>
          </div>

          {/* Skill Level */}
          <div className="flex items-center justify-between">
            <span className={`
              text-xs font-medium
              ${isDark ? 'text-gray-300' : 'text-gray-700'}
            `}>
              Proficiency
            </span>
            <span className={`
              text-xs font-bold
              ${isDark ? 'text-neon-cyan' : 'text-sky-600'}
            `}>
              {getSkillLevel(skill.name)}
            </span>
          </div>

          {/* Visual Skill Bar */}
          <div className="mt-3">
            <div className={`
              w-full h-1 rounded-full
              ${isDark ? 'bg-gray-700' : 'bg-gray-200'}
            `}>
              <div
                className="h-1 rounded-full transition-all duration-500"
                style={{
                  backgroundColor: skill.color,
                  width: `${getSkillLevel(skill.name) === 'Expert' ? 95 : 
                          getSkillLevel(skill.name) === 'Advanced' ? 80 : 65}%`
                }}
              />
            </div>
          </div>
        </div>

        {/* Tooltip Arrow */}
        <div className={`
          absolute top-full left-1/2 transform -translate-x-1/2
          w-0 h-0 border-l-4 border-r-4 border-t-6
          border-l-transparent border-r-transparent
          ${isDark ? 'border-t-gray-900' : 'border-t-white'}
        `} />
      </div>
    </div>
  );
};

export default React.memo(SkillTooltip);