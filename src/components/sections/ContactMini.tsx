/**
 * ContactMini Component
 * 
 * Compact social links with glow effects
 * Features: Icon links, hover animations, accessibility
 * Per about_section.md specifications
 */

import React, { useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useGsapHoverEffects, DURATIONS } from '@/hooks/animations';

interface SocialLink {
  name: string;
  url: string;
  icon: string;
  ariaLabel: string;
}

interface ContactMiniProps {
  email?: string;
  linkedin?: string;
  github?: string;
  className?: string;
}

/**
 * Mini contact links with glow effects
 */
export const ContactMini: React.FC<ContactMiniProps> = ({
  email,
  linkedin,
  github,
  className = ''
}) => {
  const { isDark } = useTheme() as { isDark: boolean };
  const linksRef = useRef<HTMLAnchorElement[]>([]);
  
  // Apply hover effects to links
  useGsapHoverEffects(linksRef, {
    scale: 1.1,
    duration: DURATIONS.fast,
    glowColor: isDark ? '#00ffff' : '#9b59b6',
    glowIntensity: 0.8
  });
  
  const socialLinks: SocialLink[] = [
    ...(github ? [{
      name: 'GitHub',
      url: github,
      icon: '⚙️',
      ariaLabel: 'Visit GitHub profile'
    }] : []),
    ...(linkedin ? [{
      name: 'LinkedIn',
      url: linkedin,
      icon: '💼',
      ariaLabel: 'Visit LinkedIn profile'
    }] : []),
    ...(email ? [{
      name: 'Email',
      url: `mailto:${email}`,
      icon: '📧',
      ariaLabel: `Send email to ${email}`
    }] : [])
  ];
  
  if (socialLinks.length === 0) {
    return null;
  }
  
  return (
    <div 
      className={`
        flex flex-wrap gap-4
        ${className}
      `}
    >
      {socialLinks.map((link, index) => (
        <a
          key={index}
          ref={el => {
            if (el) linksRef.current[index] = el;
          }}
          href={link.url}
          target={link.name !== 'Email' ? '_blank' : undefined}
          rel={link.name !== 'Email' ? 'noopener noreferrer' : undefined}
          aria-label={link.ariaLabel}
          className={`
            flex items-center gap-2
            px-4 py-2 rounded-lg
            border-2
            font-medium text-sm
            transition-all duration-300
            hover:shadow-lg
            ${isDark 
              ? 'border-neon-cyan/30 bg-neon-cyan/5 hover:border-neon-cyan text-text-dark' 
              : 'border-electric-purple/30 bg-electric-purple/5 hover:border-electric-purple text-text-light'
            }
          `}
        >
          <span className="text-xl" aria-hidden="true">{link.icon}</span>
          <span>{link.name}</span>
        </a>
      ))}
    </div>
  );
};

export default React.memo(ContactMini);
