/**
 * useIsomorphicLayoutEffect Hook
 * 
 * SSR-safe wrapper around useLayoutEffect
 * Uses useEffect on server, useLayoutEffect on client
 */

import { useEffect, useLayoutEffect } from 'react';

const isBrowser = typeof window !== 'undefined';

/**
 * useIsomorphicLayoutEffect
 * Safe for both client and server-side rendering
 */
export const useIsomorphicLayoutEffect = isBrowser ? useLayoutEffect : useEffect;

export default useIsomorphicLayoutEffect;
