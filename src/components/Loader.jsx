/**
 * Loading Spinner Component
 * 
 * Animated loader with multiple variants for different use cases
 * Theme-aware with cyberpunk styling and smooth animations
 * Supports text labels and different sizes
 */

import React from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Loader component with customizable appearance
 * @param {string} variant - Loader style: 'spinner', 'dots', 'pulse', 'bars'
 * @param {string} size - Size: 'sm', 'md', 'lg', 'xl'
 * @param {string} text - Optional loading text
 * @param {string} className - Additional CSS classes
 * @param {boolean} fullScreen - Whether to show as fullscreen overlay
 */
const Loader = ({ 
  variant = 'spinner', 
  size = 'md', 
  text = '', 
  className = '',
  fullScreen = false 
}) => {
  const { isDark } = useTheme();

  // Size configurations
  const sizeConfig = {
    sm: { spinner: 'w-4 h-4', text: 'text-sm' },
    md: { spinner: 'w-8 h-8', text: 'text-base' },
    lg: { spinner: 'w-12 h-12', text: 'text-lg' },
    xl: { spinner: 'w-16 h-16', text: 'text-xl' }
  };

  const currentSize = sizeConfig[size];

  // Theme-aware colors
  const primaryColor = isDark ? 'border-neon-cyan' : 'border-electric-purple';
  const secondaryColor = isDark ? 'border-neon-cyan/20' : 'border-electric-purple/20';
  const textColor = isDark ? 'text-text-dark' : 'text-text-light';

  // Spinner variant
  const SpinnerLoader = () => (
    <div
      className={`
        ${currentSize.spinner} border-4 border-t-transparent rounded-full animate-spin
        ${primaryColor} ${secondaryColor}
      `}
      style={{
        borderTopColor: 'transparent',
        animation: 'spin 1s linear infinite'
      }}
    />
  );

  // Dots variant
  const DotsLoader = () => (
    <div className="flex space-x-2">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className={`
            w-3 h-3 rounded-full
            ${isDark ? 'bg-neon-cyan' : 'bg-electric-purple'}
          `}
          style={{
            animation: `bounce 1.4s ease-in-out ${index * 0.16}s infinite both`
          }}
        />
      ))}
    </div>
  );

  // Pulse variant
  const PulseLoader = () => (
    <div className="flex space-x-1">
      {[0, 1, 2, 3].map((index) => (
        <div
          key={index}
          className={`
            w-1 ${currentSize.spinner.includes('4') ? 'h-4' : 
                 currentSize.spinner.includes('8') ? 'h-8' :
                 currentSize.spinner.includes('12') ? 'h-12' : 'h-16'}
            rounded-full
            ${isDark ? 'bg-neon-cyan' : 'bg-electric-purple'}
          `}
          style={{
            animation: `pulse 1.2s ease-in-out ${index * 0.1}s infinite both`
          }}
        />
      ))}
    </div>
  );

  // Bars variant
  const BarsLoader = () => (
    <div className="flex items-end space-x-1">
      {[0, 1, 2, 3, 4].map((index) => (
        <div
          key={index}
          className={`
            w-2 bg-gradient-to-t rounded-t
            ${isDark 
              ? 'from-neon-cyan to-electric-purple' 
              : 'from-electric-purple to-neon-cyan'
            }
          `}
          style={{
            height: '20px',
            animation: `bars 1s ease-in-out ${index * 0.1}s infinite both`
          }}
        />
      ))}
    </div>
  );

  // Select loader variant
  const renderLoader = () => {
    switch (variant) {
      case 'dots':
        return <DotsLoader />;
      case 'pulse':
        return <PulseLoader />;
      case 'bars':
        return <BarsLoader />;
      default:
        return <SpinnerLoader />;
    }
  };

  // Main loader content
  const loaderContent = (
    <div className={`flex flex-col items-center justify-center space-y-3 ${className}`}>
      {renderLoader()}
      {text && (
        <p className={`${currentSize.text} ${textColor} font-medium animate-pulse font-body`}>
          {text}
        </p>
      )}
    </div>
  );

  // Full screen overlay
  if (fullScreen) {
    return (
      <div className={`
        fixed inset-0 z-50 flex items-center justify-center
        ${isDark ? 'bg-dark/90' : 'bg-light/90'}
        backdrop-blur-sm
      `}>
        {loaderContent}
      </div>
    );
  }

  return loaderContent;
};

// CSS keyframes (add to global styles)
const loaderStyles = `
@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

@keyframes pulse {
  0%, 40%, 100% {
    transform: scaleY(0.4);
  }
  20% {
    transform: scaleY(1);
  }
}

@keyframes bars {
  0%, 40%, 100% {
    transform: scaleY(0.4);
    opacity: 0.5;
  }
  20% {
    transform: scaleY(1);
    opacity: 1;
  }
}
`;

export default Loader;
export { loaderStyles };