/**
 * BackgroundGrid Component
 * 
 * Animated particle/grid background layer for Skills Section.
 * Creates depth effect with subtle parallax movement.
 * 
 * Features:
 * - CSS-based grid pattern (performance-optimized)
 * - Subtle pulsing animation
 * - Theme-aware colors
 * - No heavy dependencies (pure CSS)
 */

import React, { memo } from 'react';
import { useTheme } from '@/context/ThemeContext';

interface BackgroundGridProps {
  animated?: boolean;
  density?: 'low' | 'medium' | 'high';
}

const BackgroundGrid: React.FC<BackgroundGridProps> = memo(({
  animated = true,
  density = 'medium'
}) => {
  const { theme } = useTheme();

  // Grid spacing based on density
  const gridSize = {
    low: '60px',
    medium: '40px',
    high: '25px'
  }[density];

  // Gradient colors based on theme
  const gradientColors = theme === 'dark'
    ? 'rgba(0, 255, 255, 0.03), rgba(155, 89, 182, 0.03)' // cyan + purple
    : 'rgba(0, 150, 150, 0.05), rgba(100, 50, 130, 0.05)';

  const gridColor = theme === 'dark' 
    ? 'rgba(0, 255, 255, 0.08)' 
    : 'rgba(0, 150, 150, 0.12)';

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: -1 }}
      aria-hidden="true"
    >
      {/* Gradient background */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${gradientColors})`
        }}
      />

      {/* Grid pattern */}
      <div
        className={`absolute inset-0 ${animated ? 'animate-pulse-slow' : ''}`}
        style={{
          backgroundImage: `
            linear-gradient(${gridColor} 1px, transparent 1px),
            linear-gradient(90deg, ${gridColor} 1px, transparent 1px)
          `,
          backgroundSize: `${gridSize} ${gridSize}`,
          opacity: 0.4
        }}
      />

      {/* Glowing orbs (decorative) */}
      <div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-10"
        style={{
          background: theme === 'dark' 
            ? 'radial-gradient(circle, #00ffff 0%, transparent 70%)'
            : 'radial-gradient(circle, #009999 0%, transparent 70%)'
        }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-10"
        style={{
          background: theme === 'dark' 
            ? 'radial-gradient(circle, #9b59b6 0%, transparent 70%)'
            : 'radial-gradient(circle, #7b3996 0%, transparent 70%)'
        }}
      />
    </div>
  );
});

BackgroundGrid.displayName = 'BackgroundGrid';

export default BackgroundGrid;
