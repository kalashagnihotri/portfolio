/**
 * CTAButtons Component
 * 
 * Call-to-action buttons with smooth scroll targeting and hover animations
 * Features theme-aware styling and accessible keyboard navigation
 * Supports custom scroll targets and action handlers
 */

import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Button } from './index';
import { scrollToElement } from '../utils/helpers';

/**
 * CTA Buttons component for hero section
 * @param {array} buttons - Array of button configurations
 * @param {string} className - Additional CSS classes
 * @param {string} layout - Layout direction: 'horizontal', 'vertical'
 * @param {string} gap - Gap between buttons: 'sm', 'md', 'lg'
 */
const CTAButtons = ({ 
  buttons = [],
  className = '',
  layout = 'horizontal',
  gap = 'md'
}) => {
  const { isDark } = useTheme();
  
  // Default button configuration
  const defaultButtons = [
    {
      text: 'See My Work',
      variant: 'primary',
      size: 'lg',
      scrollTarget: 'projects',
      action: 'scroll',
      ariaLabel: 'Navigate to projects section'
    },
    {
      text: 'Contact Me',
      variant: 'outline',
      size: 'lg',
      scrollTarget: 'contact',
      action: 'scroll',
      ariaLabel: 'Navigate to contact section'
    }
  ];
  
  const buttonsToRender = buttons.length > 0 ? buttons : defaultButtons;
  
  // Handle button actions
  const handleButtonClick = (button) => {
    switch (button.action) {
      case 'scroll':
        if (button.scrollTarget) {
          scrollToElement(button.scrollTarget, 80); // 80px offset for fixed headers
        }
        break;
      case 'link':
        if (button.href) {
          if (button.external) {
            window.open(button.href, '_blank', 'noopener,noreferrer');
          } else {
            window.location.href = button.href;
          }
        }
        break;
      case 'custom':
        if (button.onClick) {
          button.onClick();
        }
        break;
      default:
        console.log('Button clicked:', button.text);
    }
  };
  
  // Layout classes
  const layoutClasses = {
    horizontal: 'flex flex-col sm:flex-row',
    vertical: 'flex flex-col'
  };
  
  // Gap classes
  const gapClasses = {
    sm: 'gap-3',
    md: 'gap-4 sm:gap-6',
    lg: 'gap-6 sm:gap-8'
  };
  
  return (
    <div 
      className={`
        ${layoutClasses[layout]} 
        ${gapClasses[gap]}
        items-center justify-center sm:justify-start
        ${className}
      `}
      role="group"
      aria-label="Hero section call-to-action buttons"
    >
      {buttonsToRender.map((button, index) => (
        <Button
          key={index}
          text={button.text}
          variant={button.variant || 'primary'}
          size={button.size || 'lg'}
          onClick={() => handleButtonClick(button)}
          className={`
            relative overflow-hidden group
            transform transition-all duration-300 ease-out
            hover:scale-105 active:scale-95
            focus:scale-105
            ${button.variant === 'primary' 
              ? `hover:shadow-neon ${isDark ? 'hover:shadow-neon-cyan/50' : 'hover:shadow-electric-purple/50'}` 
              : ''
            }
            ${button.className || ''}
          `}
          aria-label={button.ariaLabel || button.text}
        >
          {/* Button content */}
          <span className="relative z-10 flex items-center gap-2">
            {button.icon && (
              <span className="text-lg" aria-hidden="true">
                {button.icon}
              </span>
            )}
            {button.text}
          </span>
          
          {/* Animated background overlay */}
          <div 
            className={`
              absolute inset-0 opacity-0 group-hover:opacity-100 
              transition-opacity duration-300
              ${button.variant === 'primary'
                ? `bg-gradient-to-r ${isDark 
                    ? 'from-neon-cyan/20 to-electric-purple/20' 
                    : 'from-electric-purple/20 to-neon-cyan/20'
                  }`
                : `${isDark ? 'bg-neon-cyan/10' : 'bg-electric-purple/10'}`
              }
            `}
          />
          
          {/* Ripple effect on click */}
          <div className="absolute inset-0 overflow-hidden rounded-lg">
            <div 
              className={`
                absolute inset-0 transform scale-0 group-active:scale-100
                transition-transform duration-200
                ${isDark ? 'bg-neon-cyan/30' : 'bg-electric-purple/30'}
                rounded-full
              `}
            />
          </div>
        </Button>
      ))}
      
      {/* Scroll hint arrow (only show on larger screens) */}
      <div className="hidden lg:flex flex-col items-center mt-8">
        <div 
          className={`
            animate-bounce text-sm font-medium mb-2
            ${isDark ? 'text-text-dark/70' : 'text-text-light/70'}
          `}
        >
          Scroll to explore
        </div>
        <div 
          className={`
            w-6 h-6 border-r-2 border-b-2 transform rotate-45
            ${isDark ? 'border-neon-cyan' : 'border-electric-purple'}
            animate-pulse
          `}
          aria-hidden="true"
        />
      </div>
    </div>
  );
};

export default React.memo(CTAButtons);