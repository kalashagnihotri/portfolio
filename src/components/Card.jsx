/**
 * Reusable Card Component
 * 
 * Flexible card component for projects, skills, and experience items
 * Features theme-aware styling, hover animations, and modular content slots
 * Supports images, tech stacks, and interactive elements
 */

import React from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Card component for displaying content with consistent styling
 * @param {string} title - Card title
 * @param {string} description - Card description text
 * @param {string} image - Image URL for card header
 * @param {string} imageAlt - Alt text for image
 * @param {array} techStack - Array of technology tags
 * @param {string} link - Optional external link URL
 * @param {function} onClick - Click handler for entire card
 * @param {React.ReactNode} children - Custom content for card body
 * @param {React.ReactNode} footer - Custom footer content
 * @param {string} className - Additional CSS classes
 * @param {boolean} featured - Whether this is a featured card (enhanced styling)
 * @param {object} props - Additional props
 */
const Card = ({
  title,
  description,
  image,
  imageAlt = '',
  techStack = [],
  link,
  onClick,
  children,
  footer,
  className = '',
  featured = false,
  ...props
}) => {
  const { isDark } = useTheme();

  // Base card styles with theme awareness
  const baseStyles = `
    rounded-xl overflow-hidden transition-all duration-300 ease-out
    transform hover:scale-103 hover:-translate-y-1
    border-2 cursor-pointer
    ${isDark 
      ? 'bg-card-dark border-border-dark hover:border-neon-cyan' 
      : 'bg-card-light border-border-light hover:border-electric-purple'
    }
    ${isDark ? 'hover:shadow-neon hover:shadow-neon-cyan/20' : 'hover:shadow-xl hover:shadow-electric-purple/20'}
  `;

  // Featured card enhancement
  const featuredStyles = featured ? `
    ${isDark 
      ? 'border-neon-cyan shadow-neon shadow-neon-cyan/30' 
      : 'border-electric-purple shadow-lg shadow-electric-purple/30'
    }
    relative before:absolute before:inset-0 before:bg-gradient-to-br 
    ${isDark 
      ? 'before:from-neon-cyan/5 before:to-electric-purple/5' 
      : 'before:from-electric-purple/5 before:to-neon-cyan/5'
    }
    before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300
  ` : '';

  // Handle card click
  const handleClick = (e) => {
    e.preventDefault();
    if (onClick) {
      onClick(e);
    } else if (link) {
      window.open(link, '_blank', 'noopener,noreferrer');
    }
  };

  // Combined styles
  const cardClasses = `${baseStyles} ${featuredStyles} ${className}`.replace(/\s+/g, ' ').trim();

  return (
    <div 
      className={cardClasses}
      onClick={handleClick}
      role={onClick || link ? 'button' : 'article'}
      tabIndex={onClick || link ? 0 : undefined}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && (onClick || link)) {
          e.preventDefault();
          handleClick(e);
        }
      }}
      {...props}
    >
      {/* Image Section */}
      {image && (
        <div className="relative overflow-hidden">
          <img
            src={image}
            alt={imageAlt || title}
            className="w-full h-48 object-cover transition-transform duration-300 hover:scale-110"
            loading="lazy"
          />
          {featured && (
            <div className="absolute top-2 right-2">
              <div className={`
                px-2 py-1 rounded-full text-xs font-bold
                ${isDark 
                  ? 'bg-neon-cyan text-dark' 
                  : 'bg-electric-purple text-white'
                }
                animate-glow
              `}>
                Featured
              </div>
            </div>
          )}
        </div>
      )}

      {/* Content Section */}
      <div className="p-6 relative z-10">
        {/* Title */}
        {title && (
          <h3 className={`
            text-xl font-bold mb-3 font-heading
            ${isDark ? 'text-text-dark' : 'text-text-light'}
            group-hover:text-transparent group-hover:bg-gradient-to-r 
            ${isDark 
              ? 'group-hover:from-neon-cyan group-hover:to-electric-purple' 
              : 'group-hover:from-electric-purple group-hover:to-neon-cyan'
            }
            group-hover:bg-clip-text transition-all duration-300
          `}>
            {title}
          </h3>
        )}

        {/* Description */}
        {description && (
          <p className={`
            text-sm mb-4 line-clamp-3 font-body
            ${isDark ? 'text-text-dark/80' : 'text-text-light/80'}
          `}>
            {description}
          </p>
        )}

        {/* Custom Children Content */}
        {children && (
          <div className="mb-4">
            {children}
          </div>
        )}

        {/* Tech Stack */}
        {techStack && techStack.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {techStack.map((tech, index) => (
              <span
                key={index}
                className={`
                  px-3 py-1 rounded-full text-xs font-medium font-code
                  ${isDark 
                    ? 'bg-border-dark text-neon-cyan border border-neon-cyan/30' 
                    : 'bg-gray-100 text-electric-purple border border-electric-purple/30'
                  }
                  transition-all duration-200 hover:scale-105
                `}
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        {/* Footer Content */}
        {footer && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Card;