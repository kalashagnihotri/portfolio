/**
 * TypewriterText Component
 * 
 * Animated typewriter effect with neon glow on key words
 * Features smooth character-by-character animation and theme-aware styling
 * Supports customizable glow words and animation speed
 */

import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * TypewriterText component with neon glow effects
 * @param {string} text - Text to animate with typewriter effect
 * @param {array} glowWords - Array of words to apply neon glow effect
 * @param {number} speed - Animation speed in milliseconds per character
 * @param {string} className - Additional CSS classes
 * @param {function} onComplete - Callback when animation completes
 * @param {boolean} loop - Whether to loop the animation
 */
const TypewriterText = ({ 
  text = "Hi, I'm Krish — I build experiences that blend logic with creativity.",
  glowWords = ['Krish', 'experiences', 'logic', 'creativity'],
  speed = 80,
  className = '',
  onComplete,
  loop = false
}) => {
  const { isDark } = useTheme();
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [showCursor, setShowCursor] = useState(true);

  // Typewriter animation effect
  useEffect(() => {
    // Don't start animation if text is empty or undefined
    if (!text || text.length === 0) return;
    
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, speed);

      return () => clearTimeout(timeout);
    } else if (!isComplete) {
      setIsComplete(true);
      if (onComplete) onComplete();
      
      // Handle looping
      if (loop) {
        setTimeout(() => {
          setDisplayedText('');
          setCurrentIndex(0);
          setIsComplete(false);
        }, 2000);
      }
    }
  }, [currentIndex, text, speed, isComplete, loop, onComplete]);

  // Reset animation when text changes
  useEffect(() => {
    if (text) {
      setDisplayedText('');
      setCurrentIndex(0);
      setIsComplete(false);
    }
  }, [text]);

  // Cursor blinking effect
  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 530);

    return () => clearInterval(cursorInterval);
  }, []);

  // Process text to apply glow effects to specific words
  const processTextWithGlow = (text) => {
    const words = text.split(' ');
    
    return words.map((word, index) => {
      // Remove punctuation for comparison
      const cleanWord = word.replace(/[^\w]/g, '');
      const isGlowWord = glowWords.some(glowWord => 
        cleanWord.toLowerCase().includes(glowWord.toLowerCase())
      );
      
      if (isGlowWord) {
        return (
          <span
            key={index}
            className={`
              inline-block animate-glow font-bold
              ${isDark 
                ? 'text-neon-cyan drop-shadow-[0_0_15px_rgba(0,255,255,0.9)] shadow-neon' 
                : 'text-electric-purple drop-shadow-[0_0_15px_rgba(155,89,182,0.9)] shadow-neon'
              }
              transition-all duration-300 hover:scale-105
            `}
            style={{
              textShadow: isDark 
                ? '0 0 10px #00ffff, 0 0 20px #00ffff, 0 0 30px #00ffff' 
                : '0 0 10px #9b59b6, 0 0 20px #9b59b6, 0 0 30px #9b59b6'
            }}
          >
            {word}{index < words.length - 1 ? ' ' : ''}
          </span>
        );
      }
      
      return (
        <span key={index}>
          {word}{index < words.length - 1 ? ' ' : ''}
        </span>
      );
    });
  };

  return (
    <div className={`font-heading ${className}`}>
      <span className={`
        inline-block leading-tight
        ${isDark ? 'text-text-dark' : 'text-text-light'}
      `}>
        {processTextWithGlow(displayedText)}
        <span 
          className={`
            inline-block w-0.5 ml-1 bg-current
            transition-opacity duration-150
            ${showCursor ? 'opacity-100' : 'opacity-0'}
            ${isDark ? 'bg-neon-cyan' : 'bg-electric-purple'}
            h-[0.8em]
          `}
          aria-hidden="true"
        />
      </span>
    </div>
  );
};

export default React.memo(TypewriterText);