/**
 * TypewriterText Component
 * 
 * Advanced typewriter effect with word glow and dynamic text animation
 * Features customizable typing speed, cursor blinking, and highlight effects
 * Based on detailed_animations.md specifications
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ANIMATION_CONFIG, createGsapContext, getAnimationDuration } from '../../lib/gsap/core';

interface TypewriterTextProps {
  /**
   * Array of text strings to cycle through (new API)
   */
  texts?: string[];
  
  /**
   * Single text string to type (legacy API - backward compatibility)
   */
  text?: string;
  
  /**
   * Animation duration in seconds (legacy API)
   */
  duration?: number;
  
  /**
   * Start delay in seconds (legacy API)
   */
  delay?: number;
  
  /**
   * Words that should have glow effect (case-insensitive)
   */
  glowWords?: string[];
  
  /**
   * Typing speed (characters per second)
   */
  typingSpeed?: number;
  
  /**
   * Delay before starting to type (in seconds)
   */
  startDelay?: number;
  
  /**
   * Delay between text cycles (in seconds)
   */
  cycleDelay?: number;
  
  /**
   * Show blinking cursor
   */
  showCursor?: boolean;
  
  /**
   * Loop through texts infinitely
   */
  loop?: boolean;
  
  /**
   * CSS classes for the container
   */
  className?: string;
  
  /**
   * CSS classes for glow words
   */
  glowClassName?: string;
  
  /**
   * Glow color for specific words ('cyan' | 'purple' | custom color)
   * Maps words to their glow colors
   * Example: { 'React': 'cyan', 'GSAP': 'purple' }
   */
  glowColors?: Record<string, 'cyan' | 'purple' | string>;
  
  /**
   * Callback when typing animation completes
   */
  onComplete?: () => void;
  
  /**
   * Callback when each character is typed
   */
  onCharacterType?: (character: string, index: number) => void;
}

interface TypewriterState {
  currentTextIndex: number;
  currentCharIndex: number;
  isTyping: boolean;
  isDeleting: boolean;
  isPaused: boolean;
  displayText: string;
  isComplete: boolean;
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  texts: textsProp,
  text: textProp,
  duration,
  delay,
  glowWords = [],
  glowColors = {},
  typingSpeed = 30, // characters per second
  startDelay = 0,
  cycleDelay = 2,
  showCursor = true,
  loop = true,
  className = '',
  glowClassName = 'text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)] animate-pulse',
  onComplete,
  onCharacterType
}) => {
  // Predefined glow styles for neon theme
  const glowStyles = {
    cyan: 'text-cyan-400 drop-shadow-[0_0_15px_rgba(0,255,255,0.9)] font-semibold',
    purple: 'text-purple-400 drop-shadow-[0_0_15px_rgba(155,89,182,0.9)] font-semibold',
  };
  
  // Handle backward compatibility - convert single text to array
  const texts = textsProp || (textProp ? [textProp] : []);
  
  // Early return if no texts provided
  if (!texts || texts.length === 0) {
    return <span className={className}></span>;
  }
  
  // Handle legacy duration/delay props
  const effectiveStartDelay = delay !== undefined ? delay : startDelay;
  const effectiveTypingSpeed = duration !== undefined 
    ? (textProp?.length || 10) / duration // Calculate speed from duration
    : typingSpeed;
  
  // Disable cursor and looping for legacy single-text API
  const effectiveShowCursor = textProp ? false : showCursor;
  const effectiveLoop = textProp ? false : loop;
  
  const containerRef = useRef<HTMLSpanElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  
  const [state, setState] = useState<TypewriterState>({
    currentTextIndex: 0,
    currentCharIndex: 0,
    isTyping: false,
    isDeleting: false,
    isPaused: false,
    displayText: '',
    isComplete: false
  });

  // Calculate typing interval based on speed (use effective speed for legacy API support)
  const typingInterval = 1000 / effectiveTypingSpeed;

  // Apply glow effect to specified words
  const applyGlowEffect = useCallback((text: string): string => {
    if (glowWords.length === 0 && Object.keys(glowColors).length === 0) return text;
    
    let processedText = text;
    
    // Apply glow colors from glowColors map
    Object.entries(glowColors).forEach(([word, color]) => {
      const glowClass = glowStyles[color as keyof typeof glowStyles] || glowStyles.cyan;
      const regex = new RegExp(`\\b(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'gi');
      processedText = processedText.replace(regex, `<span class="${glowClass}">$1</span>`);
    });
    
    // Apply default glow to remaining glowWords
    glowWords.forEach(word => {
      // Skip if already colored
      if (glowColors[word]) return;
      
      const regex = new RegExp(`\\b(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'gi');
      processedText = processedText.replace(regex, `<span class="${glowClassName}">$1</span>`);
    });
    
    return processedText;
  }, [glowWords, glowClassName, glowColors, glowStyles]);

  // Animate cursor blinking
  useEffect(() => {
    if (!effectiveShowCursor || !cursorRef.current) return;

    const cleanup = createGsapContext(() => {
      timelineRef.current = gsap.timeline({ repeat: -1, yoyo: true });
      
      timelineRef.current.to(cursorRef.current, {
        opacity: 0,
        duration: getAnimationDuration(0.5),
        ease: ANIMATION_CONFIG.eases.smooth
      });
    });

    cleanupRef.current = cleanup;

    return cleanup;
  }, [effectiveShowCursor]);

  // Main typing animation logic
  useEffect(() => {
    // Validate texts prop
    if (!texts || !Array.isArray(texts) || texts.length === 0) return;

    let timeoutId: NodeJS.Timeout;
    let startTimeoutId: NodeJS.Timeout;

    const typeCharacter = () => {
      setState(prev => {
        // Safety check for texts array
        if (!texts || prev.currentTextIndex >= texts.length) {
          return prev;
        }
        
        const currentText = texts[prev.currentTextIndex];
        
        if (prev.isDeleting) {
          // Deleting characters
          if (prev.currentCharIndex > 0) {
            const newCharIndex = prev.currentCharIndex - 1;
            const newDisplayText = currentText.substring(0, newCharIndex);
            
            return {
              ...prev,
              currentCharIndex: newCharIndex,
              displayText: newDisplayText
            };
          } else {
            // Finished deleting, move to next text
            const nextTextIndex = effectiveLoop 
              ? (prev.currentTextIndex + 1) % texts.length
              : Math.min(prev.currentTextIndex + 1, texts.length - 1);
            
            return {
              ...prev,
              currentTextIndex: nextTextIndex,
              isDeleting: false,
              isTyping: nextTextIndex < texts.length || effectiveLoop,
              isPaused: true
            };
          }
        } else {
          // Typing characters
          if (prev.currentCharIndex < currentText.length) {
            const newCharIndex = prev.currentCharIndex + 1;
            const newDisplayText = currentText.substring(0, newCharIndex);
            const typedChar = currentText[prev.currentCharIndex];
            
            // Call character callback
            if (onCharacterType) {
              onCharacterType(typedChar, prev.currentCharIndex);
            }
            
            return {
              ...prev,
              currentCharIndex: newCharIndex,
              displayText: newDisplayText
            };
          } else {
            // Finished typing current text
            if (prev.currentTextIndex === texts.length - 1 && !effectiveLoop) {
              // Animation complete
              if (onComplete) {
                onComplete();
              }
              return {
                ...prev,
                isTyping: false,
                isComplete: true
              };
            } else {
              // Pause before deleting or moving to next
              return {
                ...prev,
                isTyping: false,
                isPaused: true
              };
            }
          }
        }
      });
    };

    const scheduleNext = () => {
      setState(prev => {
        if (prev.isComplete) return prev;

        if (prev.isPaused) {
          // Handle pause state
          if (!prev.isDeleting && prev.currentCharIndex === texts[prev.currentTextIndex].length) {
            // Pause after completing text, then start deleting
            timeoutId = setTimeout(() => {
              setState(s => ({ ...s, isDeleting: true, isPaused: false }));
            }, cycleDelay * 1000);
          } else if (prev.isDeleting && prev.currentCharIndex === 0) {
            // Pause after deleting, then start typing next
            timeoutId = setTimeout(() => {
              setState(s => ({ ...s, isTyping: true, isPaused: false }));
            }, 200); // Short pause between texts
          }
          return prev;
        }

        if (prev.isTyping || prev.isDeleting) {
          // Calculate dynamic delay (faster for spaces, slower for punctuation)
          const currentChar = texts[prev.currentTextIndex][prev.isDeleting ? prev.currentCharIndex - 1 : prev.currentCharIndex];
          let delay = typingInterval;
          
          if (currentChar === ' ') {
            delay *= 0.5; // Faster for spaces
          } else if (/[.!?]/.test(currentChar)) {
            delay *= 2; // Slower for punctuation
          }

          timeoutId = setTimeout(typeCharacter, delay);
        }

        return prev;
      });
    };

    // Start animation after initial delay
    if (effectiveStartDelay > 0) {
      startTimeoutId = setTimeout(() => {
        setState(prev => ({ ...prev, isTyping: true }));
      }, effectiveStartDelay * 1000);
    } else {
      setState(prev => ({ ...prev, isTyping: true }));
    }

    scheduleNext();

    return () => {
      clearTimeout(timeoutId);
      clearTimeout(startTimeoutId);
    };
  }, [texts, effectiveTypingSpeed, effectiveStartDelay, cycleDelay, effectiveLoop, onComplete, onCharacterType]);

  // Update display when state changes
  useEffect(() => {
    if (!containerRef.current) return;

    const processedText = applyGlowEffect(state.displayText);
    containerRef.current.innerHTML = processedText;
  }, [state.displayText, applyGlowEffect]);

  // Handle character animation effects
  useEffect(() => {
    if (!containerRef.current || state.displayText.length === 0) return;

    const cleanup = createGsapContext(() => {
      const lastChar = containerRef.current?.lastElementChild || containerRef.current?.lastChild;
      
      if (lastChar && lastChar.nodeType === Node.ELEMENT_NODE) {
        // Animate new character entrance
        gsap.fromTo(lastChar as Element, 
          { 
            opacity: 0, 
            scale: 0.8, 
            y: -10 
          }, 
          { 
            opacity: 1, 
            scale: 1, 
            y: 0, 
            duration: getAnimationDuration(ANIMATION_CONFIG.durations.micro),
            ease: ANIMATION_CONFIG.eases.pop 
          }
        );
      }
    });

    return cleanup;
  }, [state.currentCharIndex]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, []);

  return (
    <span className={`inline-flex items-center ${className}`}>
      <span 
        ref={containerRef}
        className="inline-block min-h-[1em]"
        aria-live="polite"
        role="text"
      >
        {/* Initial empty state */}
      </span>
      {effectiveShowCursor && (
        <span
          ref={cursorRef}
          className="inline-block w-[2px] h-[1em] bg-current ml-1 animate-pulse"
          aria-hidden="true"
        >
          |
        </span>
      )}
    </span>
  );
};

export default TypewriterText;