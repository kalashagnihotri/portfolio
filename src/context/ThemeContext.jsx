/**
 * Theme Context Provider
 * 
 * Manages global theme state (light/dark mode) with persistence
 * Provides theme toggle functionality and CSS class management
 * Follows the cyberpunk color palette defined in tailwind.config.js
 */

import React, { createContext, useContext, useEffect, useState } from 'react';

// Theme context with default values
const ThemeContext = createContext({
  theme: 'dark', // Default to dark theme for cyberpunk aesthetic
  toggleTheme: () => {},
  isLight: false,
  isDark: true,
});

// Custom hook for consuming theme context
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Theme provider component
export const ThemeProvider = ({ children }) => {
  // Initialize theme from localStorage or default to dark
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('portfolio-theme') || 'dark';
    }
    return 'dark';
  });

  // Toggle between light and dark themes
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  };

  // Apply theme class to document and persist to localStorage
  useEffect(() => {
    const root = window.document.documentElement;
    
    // Remove existing theme classes
    root.classList.remove('light', 'dark');
    
    // Add current theme class
    root.classList.add(theme);
    
    // Persist theme preference
    localStorage.setItem('portfolio-theme', theme);
    
    // Update CSS custom properties for theme-aware styling
    if (theme === 'dark') {
      root.style.setProperty('--bg-primary', '#0d0d0d');
      root.style.setProperty('--bg-secondary', '#1a1a1a');
      root.style.setProperty('--text-primary', '#f0f0f0');
      root.style.setProperty('--text-secondary', '#a1a1aa');
      root.style.setProperty('--border-color', '#374151');
    } else {
      root.style.setProperty('--bg-primary', '#fefefe');
      root.style.setProperty('--bg-secondary', '#ffffff');
      root.style.setProperty('--text-primary', '#111111');
      root.style.setProperty('--text-secondary', '#6b7280');
      root.style.setProperty('--border-color', '#e5e7eb');
    }
  }, [theme]);

  // Context value with computed properties
  const value = {
    theme,
    toggleTheme,
    isLight: theme === 'light',
    isDark: theme === 'dark',
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};