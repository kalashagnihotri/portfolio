/**
 * Main Layout Component
 * 
 * Wraps the entire application with theme provider and global layout structure
 * Handles responsive container, theme context, and consistent spacing
 * Provides consistent header/footer structure and scroll management
 */

import React from 'react';
import { ThemeProvider } from '../context/ThemeContext';
import ThemeToggle from './ThemeToggle';

/**
 * Layout wrapper for the entire application
 * @param {React.ReactNode} children - Page content to render
 * @param {boolean} showThemeToggle - Whether to show theme toggle button
 * @param {string} className - Additional CSS classes for main content
 */
const Layout = ({ children, showThemeToggle = true, className = '' }) => {
  return (
    <ThemeProvider>
      <div className="min-h-screen transition-colors duration-300 bg-light dark:bg-dark">
        {/* Theme Toggle Button */}
        {showThemeToggle && <ThemeToggle />}
        
        {/* Main Content */}
        <main className={`relative z-10 ${className}`}>
          {children}
        </main>
        
        {/* Global Background Elements */}
        <div className="fixed inset-0 pointer-events-none z-0">
          {/* Gradient overlays for visual depth */}
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-transparent via-transparent to-neon-cyan/5 dark:to-electric-purple/5" />
          <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-gradient-to-tl from-electric-purple/3 via-transparent to-transparent dark:from-neon-cyan/3" />
        </div>
      </div>
    </ThemeProvider>
  );
};

/**
 * Container component for consistent max-width and padding
 * @param {React.ReactNode} children - Content to wrap
 * @param {string} size - Container size: 'sm', 'md', 'lg', 'xl', 'full'
 * @param {string} className - Additional CSS classes
 */
export const Container = ({ children, size = 'xl', className = '' }) => {
  const sizeClasses = {
    sm: 'max-w-3xl',
    md: 'max-w-5xl', 
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    full: 'max-w-full'
  };

  return (
    <div className={`
      ${sizeClasses[size]} mx-auto px-4 sm:px-6 lg:px-8 
      ${className}
    `}>
      {children}
    </div>
  );
};

/**
 * Section wrapper with consistent spacing and optional background
 * @param {React.ReactNode} children - Section content
 * @param {string} id - Section ID for navigation
 * @param {string} className - Additional CSS classes
 * @param {boolean} fullHeight - Whether section should be full viewport height
 * @param {string} background - Background variant: 'default', 'alternate', 'gradient'
 */
export const Section = ({ 
  children, 
  id, 
  className = '', 
  fullHeight = false,
  background = 'default' 
}) => {
  const backgroundClasses = {
    default: '',
    alternate: 'bg-gray-50 dark:bg-gray-900',
    gradient: 'bg-gradient-to-br from-neon-cyan/5 to-electric-purple/5 dark:from-electric-purple/5 dark:to-neon-cyan/5'
  };

  return (
    <section 
      id={id}
      className={`
        relative py-16 md:py-24 lg:py-32
        ${fullHeight ? 'min-h-screen flex items-center' : ''}
        ${backgroundClasses[background]}
        ${className}
      `}
    >
      {children}
    </section>
  );
};

export default Layout;