/**
 * useMousePosition Hook
 * 
 * Tracks global mouse/cursor position with optimized RAF updates
 * Useful for cursor-based parallax and proximity effects
 */

import { useState, useEffect, useCallback, RefObject } from 'react';

interface MousePosition {
  x: number;
  y: number;
  xPercent: number; // -1 to 1 (left to right)
  yPercent: number; // -1 to 1 (top to bottom)
}

interface UseMousePositionOptions {
  /**
   * Only track when mouse is within this element
   */
  boundingElement?: RefObject<HTMLElement>;
  
  /**
   * Throttle updates (ms)
   */
  throttle?: number;
  
  /**
   * Enable/disable tracking
   */
  enabled?: boolean;
}

/**
 * Track mouse position with RAF optimization
 */
export const useMousePosition = (options: UseMousePositionOptions = {}): MousePosition => {
  const { boundingElement, throttle = 0, enabled = true } = options;
  
  const [mousePosition, setMousePosition] = useState<MousePosition>({
    x: 0,
    y: 0,
    xPercent: 0,
    yPercent: 0,
  });

  const [rafId, setRafId] = useState<number | null>(null);
  const [lastUpdate, setLastUpdate] = useState(0);

  const updateMousePosition = useCallback(
    (clientX: number, clientY: number) => {
      const now = Date.now();
      
      // Throttle if specified
      if (throttle > 0 && now - lastUpdate < throttle) {
        return;
      }

      // Cancel any pending RAF
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }

      // Schedule update with RAF
      const id = requestAnimationFrame(() => {
        const width = window.innerWidth;
        const height = window.innerHeight;

        setMousePosition({
          x: clientX,
          y: clientY,
          xPercent: (clientX / width) * 2 - 1, // -1 to 1
          yPercent: (clientY / height) * 2 - 1, // -1 to 1
        });
        
        setLastUpdate(now);
        setRafId(null);
      });

      setRafId(id);
    },
    [throttle, lastUpdate, rafId]
  );

  useEffect(() => {
    if (!enabled) return;

    const handleMouseMove = (event: MouseEvent) => {
      // Check if we should only track within bounding element
      if (boundingElement?.current) {
        const rect = boundingElement.current.getBoundingClientRect();
        const isInside =
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom;

        if (!isInside) return;
      }

      updateMousePosition(event.clientX, event.clientY);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      
      // Cancel any pending RAF on cleanup
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [enabled, boundingElement, updateMousePosition, rafId]);

  return mousePosition;
};

export default useMousePosition;
