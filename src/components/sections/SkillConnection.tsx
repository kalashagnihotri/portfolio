/**
 * SkillConnection Component
 * 
 * SVG line connecting a skill node to the central hub.
 * Features animated draw-in effect and theme-aware glow.
 * 
 * Features:
 * - Animated SVG path with GSAP DrawSVG-like effect
 * - Category-based color coding
 * - Smooth fade-in/draw-in animation
 * - Responsive to theme changes
 */

import React, { useRef, useEffect, memo } from 'react';
import gsap from 'gsap';
import { DURATIONS, EASES } from '@/hooks/animations/gsapConfig';

interface SkillConnectionProps {
  from: { x: number; y: number }; // Center hub position (pixels or %)
  to: { x: number; y: number }; // Skill node position (pixels or %)
  category?: string;
  delay?: number; // Stagger delay for animation
  isActive?: boolean; // Highlighted state
}

// Category color mapping (same as SkillNode)
const CATEGORY_GLOW_COLORS: Record<string, string> = {
  frontend: '#00ffff', // cyan
  Frontend: '#00ffff', // cyan (legacy)
  backend: '#9b59b6', // purple
  Backend: '#9b59b6', // purple (legacy)
  database: '#22c55e', // green
  Database: '#22c55e', // green (legacy)
  tools: '#f97316', // orange
  Tools: '#f97316', // orange (legacy)
  '3D': '#ec4899', // pink
  Animation: '#ec4899', // pink
  default: '#9ca3af' // gray
};

const SkillConnection: React.FC<SkillConnectionProps> = memo(({
  from,
  to,
  category = 'default',
  delay = 0,
  isActive = false
}) => {
  const pathRef = useRef<SVGPathElement>(null);
  const glowColor = CATEGORY_GLOW_COLORS[category] || CATEGORY_GLOW_COLORS.default;

  // Animate path on mount (draw-in effect)
  useEffect(() => {
    if (!pathRef.current) return;

    const path = pathRef.current;
    const pathLength = path.getTotalLength();

    // Set up initial state (path hidden)
    gsap.set(path, {
      strokeDasharray: pathLength,
      strokeDashoffset: pathLength,
      opacity: 0
    });

    // Animate path drawing in
    const tl = gsap.timeline({ delay });
    tl.to(path, {
      strokeDashoffset: 0,
      opacity: 0.6,
      duration: DURATIONS.entrance,
      ease: EASES.entrance
    });

    return () => {
      tl.kill();
    };
  }, [delay]);

  // Create curved path (quadratic bezier for organic look)
  const createCurvedPath = () => {
    // Control point for curve (midpoint with slight offset for curve)
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    
    // Offset perpendicular to line for curve
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const curveStrength = Math.min(distance * 0.15, 50); // Max 50 units curve
    
    const controlX = midX - (dy / distance) * curveStrength;
    const controlY = midY + (dx / distance) * curveStrength;

    return `M ${from.x} ${from.y} Q ${controlX} ${controlY} ${to.x} ${to.y}`;
  };

  return (
    <path
      ref={pathRef}
      d={createCurvedPath()}
      stroke={glowColor}
      strokeWidth={isActive ? 0.5 : 0.3}
      fill="none"
      opacity={0.6}
      className="transition-all duration-300"
      style={{
        filter: isActive ? `url(#glow-${category})` : 'none'
      }}
    />
  );
});

SkillConnection.displayName = 'SkillConnection';

export default SkillConnection;
