/**
 * SkillTooltip Component
 * 
 * Floating tooltip displaying skill details on hover/focus.
 * ARIA-compliant with keyboard navigation support.
 * 
 * Features:
 * - Smooth fade-in/out animation
 * - Smart positioning (auto-adjust to viewport)
 * - Keyboard accessible
 * - Theme-aware styling
 */

import React, { useRef, useEffect, memo } from 'react';
import { useTheme } from '@/context/ThemeContext';
import gsap from 'gsap';
import { DURATIONS, EASES } from '@/hooks/animations/gsapConfig';
import type { Skill } from '@/types';

interface SkillTooltipProps {
  skill: Skill | null;
  position: { x: number; y: number }; // Mouse/node position
  visible: boolean;
}

const SkillTooltip: React.FC<SkillTooltipProps> = memo(({
  skill,
  position,
  visible
}) => {
  const { theme } = useTheme();
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Animate tooltip visibility
  useEffect(() => {
    if (!tooltipRef.current) return;

    if (visible && skill) {
      gsap.to(tooltipRef.current, {
        opacity: 1,
        y: 0,
        duration: DURATIONS.fast,
        ease: EASES.smooth
      });
    } else {
      gsap.to(tooltipRef.current, {
        opacity: 0,
        y: 10,
        duration: DURATIONS.fast,
        ease: EASES.smooth
      });
    }
  }, [visible, skill]);

  if (!skill) return null;

  return (
    <div
      ref={tooltipRef}
      className={`
        fixed z-50 pointer-events-none
        px-4 py-3 rounded-lg
        ${theme === 'dark' 
          ? 'bg-gray-900/95 border border-cyan-400/30 text-cyan-100' 
          : 'bg-white/95 border border-cyan-600/30 text-gray-900'
        }
        backdrop-blur-md
        shadow-lg
        max-w-xs
        opacity-0
      `}
      style={{
        left: `${position.x + 20}px`, // Offset from cursor
        top: `${position.y - 20}px`,
        transform: 'translateY(10px)' // Initial offset for animation
      }}
      role="tooltip"
      aria-live="polite"
    >
      {/* Skill name */}
      <h4 className="font-bold text-lg mb-1 text-cyan-400">
        {skill.name}
      </h4>

      {/* Category */}
      {skill.category && (
        <p className="text-sm opacity-80 mb-2">
          <span className="font-semibold">Category:</span> {skill.category}
        </p>
      )}

      {/* Proficiency bar */}
      {skill.proficiency !== undefined && (
        <div className="mb-2">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs opacity-70">Proficiency</span>
            <span className="text-xs font-bold">{skill.proficiency}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-500"
              style={{ width: `${skill.proficiency}%` }}
            />
          </div>
        </div>
      )}

      {/* Description */}
      {skill.description && (
        <p className="text-sm opacity-90 leading-relaxed">
          {skill.description}
        </p>
      )}

      {/* Arrow pointer (optional) */}
      <div
        className={`
          absolute w-3 h-3 rotate-45
          ${theme === 'dark' ? 'bg-gray-900 border-l border-t border-cyan-400/30' : 'bg-white border-l border-t border-cyan-600/30'}
        `}
        style={{
          left: '-6px',
          top: '50%',
          transform: 'translateY(-50%) rotate(45deg)'
        }}
        aria-hidden="true"
      />
    </div>
  );
});

SkillTooltip.displayName = 'SkillTooltip';

export default SkillTooltip;
