/**
 * CTAButtons Component (Enhanced with GSAP)
 * 
 * Call-to-action buttons with GSAP-powered hover animations
 * Features: modular hooks, smooth scroll, glow effects, accessibility
 * Per hero_section.md specifications
 */

import React, { useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useGsapHoverEffects, DURATIONS } from '../../hooks/animations';
import { scrollToElement } from '../../utils/helpers';

export interface CTAButton {
  text: string;
  action: 'scroll' | 'link' | 'custom';
  scrollTarget?: string;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
}

interface CTAButtonsProps {
  buttons?: CTAButton[];
  className?: string;
  layout?: 'horizontal' | 'vertical';
  gap?: 'sm' | 'md' | 'lg';
  showScrollHint?: boolean;
}

/**
 * CTA Buttons component for hero section
 */
const CTAButtons: React.FC<CTAButtonsProps> = ({ 
  buttons = [],
  className = '',
  layout = 'horizontal',
  gap = 'md',
  showScrollHint = true
}) => {
  const { isDark } = useTheme() as { isDark: boolean };
  const buttonRefs = useRef<HTMLButtonElement[]>([]);
  
  // Apply GSAP hover effects to all buttons
  useGsapHoverEffects(buttonRefs, {
    scale: 1.05,
    duration: DURATIONS.fast,
    glowColor: isDark ? '#00ffff' : '#9b59b6',
    glowIntensity: 0.6
  });
  
  // Handle button actions
  const handleButtonClick = (button: CTAButton) => {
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
  
  // Size classes
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg'
  };
  
  // Variant classes
  const getVariantClasses = (variant: string = 'primary') => {
    switch (variant) {
      case 'primary':
        return isDark
          ? 'bg-gradient-to-r from-neon-cyan to-electric-purple text-white border-2 border-neon-cyan'
          : 'bg-gradient-to-r from-electric-purple to-neon-cyan text-white border-2 border-electric-purple';
      case 'secondary':
        return isDark
          ? 'bg-background-dark/80 text-neon-cyan border-2 border-neon-cyan/50'
          : 'bg-background-light/80 text-electric-purple border-2 border-electric-purple/50';
      case 'outline':
        return isDark
          ? 'bg-transparent text-neon-cyan border-2 border-neon-cyan hover:bg-neon-cyan/10'
          : 'bg-transparent text-electric-purple border-2 border-electric-purple hover:bg-electric-purple/10';
      default:
        return getVariantClasses('primary');
    }
  };
  
  // Don't render if no buttons provided
  if (!buttons || buttons.length === 0) {
    return null;
  }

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
      {buttons.map((button, index) => (
        <button
          key={index}
          ref={el => {
            if (el) buttonRefs.current[index] = el;
          }}
          onClick={() => handleButtonClick(button)}
          className={`
            relative overflow-hidden group
            ${sizeClasses[button.size || 'lg']}
            ${getVariantClasses(button.variant)}
            rounded-lg font-semibold
            transform transition-all duration-300 ease-out
            active:scale-95
            focus:outline-none focus:ring-2 focus:ring-offset-2
            ${isDark ? 'focus:ring-neon-cyan' : 'focus:ring-electric-purple'}
            ${button.className || ''}
          `}
          aria-label={button.ariaLabel || button.text}
        >
          {/* Button content */}
          <span className="relative z-10 flex items-center justify-center gap-2">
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
        </button>
      ))}
      
      {/* Scroll hint arrow (only show on larger screens) */}
      {showScrollHint && (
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
      )}
    </div>
  );
};

export default React.memo(CTAButtons);
