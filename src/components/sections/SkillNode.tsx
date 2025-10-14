/**
 * SkillNode Component
 * 
 * Individual skill bubble with category-based styling and hover effects.
 * Part of the Skills Section orbital galaxy layout.
 * 
 * Features:
 * - Category-based color coding (Frontend: cyan, Backend: purple, etc.)
 * - GSAP hover effects (scale, glow)
 * - Keyboard accessibility
 * - Proficiency indicator (optional)
 */

import React, { useRef, memo } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useGsapHoverEffects } from '@/hooks/animations';
import { DURATIONS } from '@/hooks/animations/gsapConfig';
import type { Skill } from '@/types';

interface SkillNodeProps {
  skill: Skill;
  position?: { x: number; y: number }; // Position in orbit (percentage or pixels)
  size?: 'small' | 'medium' | 'large';
  showProficiency?: boolean;
  onClick?: (skill: Skill) => void;
  onHover?: (skill: Skill | null) => void;
  index?: number; // For stagger animations
}

// Category color mapping (matches skill_map.md specifications)
const CATEGORY_COLORS: Record<string, { light: string; dark: string; glow: string }> = {
  frontend: {
    light: 'bg-cyan-100 border-cyan-400 text-cyan-900',
    dark: 'bg-cyan-950/40 border-cyan-400 text-cyan-100',
    glow: '#00ffff' // neon-cyan
  },
  Frontend: { // Legacy support
    light: 'bg-cyan-100 border-cyan-400 text-cyan-900',
    dark: 'bg-cyan-950/40 border-cyan-400 text-cyan-100',
    glow: '#00ffff'
  },
  backend: {
    light: 'bg-purple-100 border-purple-400 text-purple-900',
    dark: 'bg-purple-950/40 border-purple-400 text-purple-100',
    glow: '#9b59b6' // electric-purple
  },
  Backend: { // Legacy support
    light: 'bg-purple-100 border-purple-400 text-purple-900',
    dark: 'bg-purple-950/40 border-purple-400 text-purple-100',
    glow: '#9b59b6'
  },
  database: {
    light: 'bg-green-100 border-green-400 text-green-900',
    dark: 'bg-green-950/40 border-green-400 text-green-100',
    glow: '#22c55e' // green-500
  },
  Database: { // Legacy support
    light: 'bg-green-100 border-green-400 text-green-900',
    dark: 'bg-green-950/40 border-green-400 text-green-100',
    glow: '#22c55e'
  },
  tools: {
    light: 'bg-orange-100 border-orange-400 text-orange-900',
    dark: 'bg-orange-950/40 border-orange-400 text-orange-100',
    glow: '#f97316' // orange-500
  },
  Tools: { // Legacy support
    light: 'bg-orange-100 border-orange-400 text-orange-900',
    dark: 'bg-orange-950/40 border-orange-400 text-orange-100',
    glow: '#f97316'
  },
  '3D': {
    light: 'bg-pink-100 border-pink-400 text-pink-900',
    dark: 'bg-pink-950/40 border-pink-400 text-pink-100',
    glow: '#ec4899' // pink-500
  },
  Animation: {
    light: 'bg-pink-100 border-pink-400 text-pink-900',
    dark: 'bg-pink-950/40 border-pink-400 text-pink-100',
    glow: '#ec4899' // pink-500
  },
  // Default fallback
  default: {
    light: 'bg-gray-100 border-gray-400 text-gray-900',
    dark: 'bg-gray-950/40 border-gray-400 text-gray-100',
    glow: '#9ca3af' // gray-400
  }
};

const SIZE_CLASSES = {
  small: 'w-16 h-16 text-xs',
  medium: 'w-20 h-20 text-sm',
  large: 'w-24 h-24 text-base'
};

const SkillNode: React.FC<SkillNodeProps> = memo(({
  skill,
  position,
  size = 'medium',
  showProficiency = false,
  onClick,
  onHover,
  index = 0
}) => {
  const { theme } = useTheme();
  const nodeRef = useRef<HTMLButtonElement>(null);

  // Get category colors
  const categoryKey = skill.category || 'default';
  const colors = CATEGORY_COLORS[categoryKey] || CATEGORY_COLORS.default;
  const glowColor = colors.glow;

  // GSAP hover effects
  useGsapHoverEffects([nodeRef], {
    scale: 1.15,
    duration: DURATIONS.fast,
    glowColor,
    glowIntensity: 0.7,
    onHoverStart: () => onHover?.(skill),
    onHoverEnd: () => onHover?.(null)
  });

  // Calculate proficiency width (0-100%)
  const proficiencyWidth = skill.proficiency || 0;

  // Position styles
  const positionStyles = position
    ? {
        position: 'absolute' as const,
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: 'translate(-50%, -50%)'
      }
    : {};

  return (
    <button
      ref={nodeRef}
      onClick={() => onClick?.(skill)}
      className={`
        skill-node
        ${SIZE_CLASSES[size]}
        ${theme === 'dark' ? colors.dark : colors.light}
        border-2
        rounded-full
        flex flex-col items-center justify-center
        cursor-pointer
        transition-all duration-300
        hover:shadow-lg
        focus:outline-none focus:ring-2 focus:ring-offset-2
        ${theme === 'dark' ? 'focus:ring-cyan-400' : 'focus:ring-cyan-600'}
        backdrop-blur-sm
        relative
        group
      `}
      style={positionStyles}
      aria-label={`${skill.name} skill${skill.proficiency ? `, proficiency ${skill.proficiency}%` : ''}`}
      tabIndex={0}
    >
      {/* Skill icon (if provided) */}
      {skill.icon && (
        <img
          src={skill.icon}
          alt=""
          className="w-8 h-8 object-contain mb-1"
          loading="lazy"
        />
      )}

      {/* Skill name */}
      <span className="font-semibold text-center leading-tight px-1">
        {skill.name}
      </span>

      {/* Proficiency indicator (optional circular progress) */}
      {showProficiency && skill.proficiency !== undefined && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-12 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-500"
            style={{ width: `${proficiencyWidth}%` }}
            aria-label={`Proficiency: ${proficiencyWidth}%`}
          />
        </div>
      )}

      {/* Glow effect layer (visible on hover) */}
      <div
        className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          boxShadow: `0 0 20px ${glowColor}, 0 0 40px ${glowColor}40`
        }}
        aria-hidden="true"
      />
    </button>
  );
});

SkillNode.displayName = 'SkillNode';

export default SkillNode;
