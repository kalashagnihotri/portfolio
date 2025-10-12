/**
 * Reusable Button Component
 * 
 * Theme-aware button with hover animations and multiple variants
 * Supports neon glow effects and cyberpunk styling
 * Follows the project's design system and accessibility standards
 */

import React from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Button component with multiple variants and animations
 * @param {string} text - Button text content
 * @param {function} onClick - Click handler function
 * @param {string} variant - Button style variant: 'primary', 'secondary', 'outline', 'ghost'
 * @param {string} size - Button size: 'sm', 'md', 'lg'
 * @param {boolean} disabled - Whether button is disabled
 * @param {string} className - Additional CSS classes
 * @param {React.ReactNode} children - Button content (alternative to text)
 * @param {object} props - Additional props passed to button element
 */
const Button = ({ 
  text, 
  onClick, 
  variant = 'primary', 
  size = 'md', 
  disabled = false,
  className = '',
  children,
  ...props 
}) => {
  const { isDark } = useTheme();

  // Base button styles
  const baseStyles = `
    inline-flex items-center justify-center 
    font-medium rounded-lg transition-all duration-300 ease-out
    focus:outline-none focus:ring-2 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
    transform hover:scale-105 active:scale-95
    font-heading
  `;

  // Size variants
  const sizeStyles = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg'
  };

  // Style variants with theme awareness
  const variantStyles = {
    primary: `
      bg-gradient-to-r from-neon-cyan to-electric-purple 
      text-white border-2 border-transparent
      hover:shadow-neon hover:shadow-neon-cyan/50
      focus:ring-neon-cyan focus:ring-offset-2
      ${isDark ? 'focus:ring-offset-dark' : 'focus:ring-offset-light'}
    `,
    secondary: `
      ${isDark 
        ? 'bg-card-dark text-text-dark border-2 border-border-dark hover:border-neon-cyan' 
        : 'bg-card-light text-text-light border-2 border-border-light hover:border-electric-purple'
      }
      hover:shadow-lg transition-all duration-300
      focus:ring-electric-purple
      ${isDark ? 'focus:ring-offset-dark' : 'focus:ring-offset-light'}
    `,
    outline: `
      bg-transparent border-2 
      ${isDark 
        ? 'border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-dark' 
        : 'border-electric-purple text-electric-purple hover:bg-electric-purple hover:text-white'
      }
      hover:shadow-neon transition-all duration-300
      focus:ring-neon-cyan
      ${isDark ? 'focus:ring-offset-dark' : 'focus:ring-offset-light'}
    `,
    ghost: `
      bg-transparent border-2 border-transparent
      ${isDark ? 'text-text-dark hover:bg-card-dark' : 'text-text-light hover:bg-gray-100'}
      hover:border-neon-cyan transition-all duration-300
      focus:ring-neon-cyan
      ${isDark ? 'focus:ring-offset-dark' : 'focus:ring-offset-light'}
    `
  };

  // Combine all styles
  const buttonClasses = `
    ${baseStyles} 
    ${sizeStyles[size]} 
    ${variantStyles[variant]} 
    ${className}
  `.replace(/\s+/g, ' ').trim();

  return (
    <button
      className={buttonClasses}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children || text}
    </button>
  );
};

export default Button;