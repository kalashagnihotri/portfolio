/**
 * Theme Toggle Component
 * 
 * Floating action button for switching between light and dark themes
 * Features smooth animations and cyberpunk-styled icons
 * Positioned as a fixed overlay for accessibility across all pages
 */

import React from 'react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme, isDark } = useTheme();

  // Sun icon for light mode
  const SunIcon = () => (
    <svg 
      className="w-5 h-5" 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={2} 
        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" 
      />
    </svg>
  );

  // Moon icon for dark mode  
  const MoonIcon = () => (
    <svg 
      className="w-5 h-5" 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={2} 
        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" 
      />
    </svg>
  );

  return (
    <button
      onClick={toggleTheme}
      className={`
        fixed top-6 right-6 z-50 p-3 rounded-full 
        transition-all duration-300 ease-out
        transform hover:scale-110 active:scale-95
        focus:outline-none focus:ring-2 focus:ring-offset-2
        ${isDark 
          ? 'bg-card-dark text-neon-cyan border-2 border-neon-cyan/30 hover:border-neon-cyan hover:shadow-neon hover:shadow-neon-cyan/50 focus:ring-neon-cyan focus:ring-offset-dark' 
          : 'bg-card-light text-electric-purple border-2 border-electric-purple/30 hover:border-electric-purple hover:shadow-lg hover:shadow-electric-purple/30 focus:ring-electric-purple focus:ring-offset-light'
        }
        backdrop-blur-sm shadow-lg
      `}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <div className="relative">
        {/* Icon transition wrapper */}
        <div className={`
          transition-all duration-300 transform
          ${isDark ? 'rotate-0 scale-100' : 'rotate-180 scale-0'}
        `}>
          {isDark ? <MoonIcon /> : <SunIcon />}
        </div>
        
        {/* Alternate icon for smooth transition */}
        <div className={`
          absolute inset-0 transition-all duration-300 transform
          ${isDark ? 'rotate-180 scale-0' : 'rotate-0 scale-100'}
        `}>
          {isDark ? <SunIcon /> : <MoonIcon />}
        </div>
      </div>
      
      {/* Glow effect on hover */}
      <div className={`
        absolute inset-0 rounded-full opacity-0 hover:opacity-100 transition-opacity duration-300
        ${isDark 
          ? 'bg-neon-cyan/10 shadow-neon shadow-neon-cyan/30' 
          : 'bg-electric-purple/10 shadow-lg shadow-electric-purple/20'
        }
      `} />
    </button>
  );
};

export default ThemeToggle;