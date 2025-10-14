/**
 * CustomCursor Component
 * 
 * Advanced magnetic cursor with gradient trail following mouse movement
 * Features hover state changes and smooth following animation
 * Based on detailed_animations.md specifications
 */

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ANIMATION_CONFIG, createGsapContext, getAnimationDuration } from '../../lib/gsap/core';

interface CustomCursorProps {
  /**
   * Enable/disable magnetic effect for interactive elements
   */
  magneticEnabled?: boolean;
  
  /**
   * Cursor size in pixels
   */
  size?: number;
  
  /**
   * Magnetic attraction distance
   */
  magneticDistance?: number;
  
  /**
   * Trail effect enabled
   */
  trailEnabled?: boolean;
  
  /**
   * Number of trail particles
   */
  trailCount?: number;
}

interface CursorState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  isHovering: boolean;
  hoverElement: Element | null;
  isVisible: boolean;
}

interface CursorStateStyle {
  scale: number;
  opacity: number;
  backgroundColor: string;
  borderColor: string;
  mixBlendMode: string;
}

const CURSOR_STATES: Record<string, CursorStateStyle> = {
  default: {
    scale: 1,
    opacity: 0.8,
    backgroundColor: 'rgba(34, 211, 238, 0.3)', // cyan-400 with transparency
    borderColor: 'rgba(34, 211, 238, 0.8)',
    mixBlendMode: 'difference'
  },
  hover: {
    scale: 1.5,
    opacity: 1,
    backgroundColor: 'rgba(147, 51, 234, 0.4)', // purple-600 with transparency  
    borderColor: 'rgba(147, 51, 234, 1)',
    mixBlendMode: 'difference'
  },
  link: {
    scale: 2,
    opacity: 1,
    backgroundColor: 'rgba(34, 211, 238, 0.2)',
    borderColor: 'rgba(34, 211, 238, 1)',
    mixBlendMode: 'exclusion'
  },
  button: {
    scale: 0.8,
    opacity: 0.9,
    backgroundColor: 'rgba(239, 68, 68, 0.3)', // red-500 with transparency
    borderColor: 'rgba(239, 68, 68, 1)',
    mixBlendMode: 'multiply'
  }
};

export const CustomCursor: React.FC<CustomCursorProps> = ({
  magneticEnabled = true,
  size = 20,
  magneticDistance = 80,
  trailEnabled = true,
  trailCount = 8
}) => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  
  const [cursorState, setCursorState] = useState<CursorState>({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    isHovering: false,
    hoverElement: null,
    isVisible: false
  });

  // Track mouse position and handle cursor visibility
  useEffect(() => {
    let animationId: number;
    let mouseX = 0;
    let mouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      setCursorState(prev => ({
        ...prev,
        targetX: mouseX,
        targetY: mouseY,
        isVisible: true
      }));
    };

    const handleMouseEnter = () => {
      setCursorState(prev => ({ ...prev, isVisible: true }));
    };

    const handleMouseLeave = () => {
      setCursorState(prev => ({ ...prev, isVisible: false }));
    };

    // Smooth cursor following animation
    const animate = () => {
      setCursorState(prev => {
        const deltaX = prev.targetX - prev.x;
        const deltaY = prev.targetY - prev.y;
        
        // Use easing for smooth following
        const easing = 0.15;
        const newX = prev.x + deltaX * easing;
        const newY = prev.y + deltaY * easing;
        
        return {
          ...prev,
          x: newX,
          y: newY
        };
      });
      
      animationId = requestAnimationFrame(animate);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseleave', handleMouseLeave);
    
    animate();

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationId);
    };
  }, []);

  // Handle hover states and magnetic effects
  useEffect(() => {
    if (!magneticEnabled) return;

    const cleanup = createGsapContext(() => {
      const handleElementHover = (element: Element) => {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        setCursorState(prev => ({
          ...prev,
          isHovering: true,
          hoverElement: element,
          targetX: centerX,
          targetY: centerY
        }));
      };

      const handleElementLeave = () => {
        setCursorState(prev => ({
          ...prev,
          isHovering: false,
          hoverElement: null
        }));
      };

      const handleGlobalMouseMove = (e: MouseEvent) => {
        if (cursorState.isHovering && cursorState.hoverElement) {
          const rect = cursorState.hoverElement.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          
          const distance = Math.sqrt(
            Math.pow(e.clientX - centerX, 2) + Math.pow(e.clientY - centerY, 2)
          );
          
          if (distance > magneticDistance) {
            handleElementLeave();
            return;
          }
          
          // Magnetic attraction calculation
          const magnetStrength = 1 - (distance / magneticDistance);
          const attractX = centerX + (e.clientX - centerX) * magnetStrength;
          const attractY = centerY + (e.clientY - centerY) * magnetStrength;
          
          setCursorState(prev => ({
            ...prev,
            targetX: attractX,
            targetY: attractY
          }));
        }
      };

      // Add hover listeners to interactive elements
      const interactiveElements = document.querySelectorAll(
        'a, button, [role="button"], input, textarea, select, .cursor-pointer, .interactive'
      );

      interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', () => handleElementHover(element));
        element.addEventListener('mouseleave', handleElementLeave);
      });

      document.addEventListener('mousemove', handleGlobalMouseMove);

      return () => {
        interactiveElements.forEach(element => {
          element.removeEventListener('mouseenter', () => handleElementHover(element));
          element.removeEventListener('mouseleave', handleElementLeave);
        });
        document.removeEventListener('mousemove', handleGlobalMouseMove);
      };
    });

    cleanupRef.current = cleanup;

    return cleanup;
  }, [magneticEnabled, magneticDistance, cursorState.isHovering, cursorState.hoverElement]);

  // Animate cursor based on state changes
  useEffect(() => {
    if (!cursorRef.current) return;

    const cursorElement = cursorRef.current;
    
    // Determine current cursor state
    let targetState = CURSOR_STATES.default;
    
    if (cursorState.hoverElement) {
      const element = cursorState.hoverElement;
      
      if (element.tagName.toLowerCase() === 'a') {
        targetState = CURSOR_STATES.link;
      } else if (element.tagName.toLowerCase() === 'button' || element.getAttribute('role') === 'button') {
        targetState = CURSOR_STATES.button;
      } else {
        targetState = CURSOR_STATES.hover;
      }
    }

    // Animate cursor properties
    gsap.to(cursorElement, {
      scale: targetState.scale,
      opacity: cursorState.isVisible ? targetState.opacity : 0,
      backgroundColor: targetState.backgroundColor,
      borderColor: targetState.borderColor,
      duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
      ease: ANIMATION_CONFIG.eases.smooth
    });

    // Update mix-blend-mode
    cursorElement.style.mixBlendMode = targetState.mixBlendMode as string;

  }, [cursorState.isHovering, cursorState.hoverElement, cursorState.isVisible]);

  // Create trail particles
  const renderTrail = () => {
    if (!trailEnabled) return null;

    return (
      <div
        ref={trailRef}
        className="fixed pointer-events-none z-[9998] mix-blend-mode-screen"
        style={{
          transform: `translate3d(${cursorState.x}px, ${cursorState.y}px, 0)`
        }}
      >
        {Array.from({ length: trailCount }, (_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500"
            style={{
              left: -1,
              top: -1,
              transform: `scale(${1 - i * 0.1})`,
              opacity: 1 - i * 0.15,
              animation: `trail-particle-${i} 0.6s ease-out infinite alternate`
            }}
          />
        ))}
      </div>
    );
  };

  // Don't render on mobile devices or if hidden
  if (typeof window !== 'undefined' && window.innerWidth <= ANIMATION_CONFIG.breakpoints.mobile) {
    return null;
  }

  return (
    <>
      {/* Main Cursor */}
      <div
        ref={cursorRef}
        className="fixed pointer-events-none z-[9999] rounded-full border-2 transition-all duration-200"
        style={{
          width: size,
          height: size,
          left: cursorState.x - size / 2,
          top: cursorState.y - size / 2,
          transform: 'translate3d(0, 0, 0)', // Force GPU acceleration
          willChange: 'transform, scale, opacity'
        }}
      />
      
      {/* Trail Effect */}
      {renderTrail()}
      
      {/* Trail Animation Styles */}
      <style dangerouslySetInnerHTML={{
        __html: Array.from({ length: trailCount }, (_, i) => `
          @keyframes trail-particle-${i} {
            0% {
              transform: scale(${1 - i * 0.1}) translate(0, 0);
            }
            100% {
              transform: scale(${1 - i * 0.1}) translate(${Math.random() * 10 - 5}px, ${Math.random() * 10 - 5}px);
            }
          }
        `).join('')
      }} />
    </>
  );
};

export default CustomCursor;