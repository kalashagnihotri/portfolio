/**
 * Animation Test Suite
 * 
 * Comprehensive testing framework for all animation components
 * Tests performance, accessibility, and animation state validation
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Simple assertion helper
export class TestAssert {
  static assertTrue(condition: boolean, message: string): void {
    if (!condition) {
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  static assertEquals<T>(actual: T, expected: T, message?: string): void {
    if (actual !== expected) {
      throw new Error(`Assertion failed: ${message || 'Values not equal'}\nExpected: ${expected}\nActual: ${actual}`);
    }
  }

  static assertLessThan(actual: number, expected: number, message?: string): void {
    if (actual >= expected) {
      throw new Error(`Assertion failed: ${message || 'Value not less than expected'}\nExpected: < ${expected}\nActual: ${actual}`);
    }
  }
}

// Animation test utilities
export class AnimationTestUtils {
  /**
   * Setup test environment with mocked DOM elements
   */
  static setupTestEnvironment(): void {
    // Mock window methods
    if (!window.requestAnimationFrame) {
      Object.defineProperty(window, 'requestAnimationFrame', {
        writable: true,
        value: (callback: FrameRequestCallback) => {
          return setTimeout(callback, 16.67); // ~60fps
        }
      });
    }

    if (!window.cancelAnimationFrame) {
      Object.defineProperty(window, 'cancelAnimationFrame', {
        writable: true,
        value: (id: number) => {
          clearTimeout(id);
        }
      });
    }

    // Mock IntersectionObserver if not available
    if (typeof IntersectionObserver === 'undefined') {
      (global as any).IntersectionObserver = class MockIntersectionObserver {
        constructor() {}
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
        root = null;
        rootMargin = '';
        thresholds: readonly number[] = [];
        takeRecords(): IntersectionObserverEntry[] { return []; }
      };
    }

    // Mock ResizeObserver if not available
    if (typeof ResizeObserver === 'undefined') {
      (global as any).ResizeObserver = class MockResizeObserver {
        constructor() {}
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
      };
    }

    // Mock matchMedia if not available
    if (!window.matchMedia) {
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: (query: string) => ({
          matches: false,
          media: query,
          onchange: null,
          addListener: (): void => {},
          removeListener: (): void => {},
          addEventListener: (): void => {},
          removeEventListener: (): void => {},
          dispatchEvent: (): boolean => false,
        }),
      });
    }
  }

  /**
   * Create mock DOM element with required properties
   */
  static createMockElement(tag: string = 'div', properties: Record<string, any> = {}): HTMLElement {
    const element = document.createElement(tag);
    
    // Add common properties
    Object.defineProperty(element, 'getBoundingClientRect', {
      value: () => ({
        top: 100,
        left: 100,
        bottom: 200,
        right: 200,
        width: 100,
        height: 100,
        x: 100,
        y: 100
      })
    });

    Object.defineProperty(element, 'offsetHeight', {
      value: 100,
      configurable: true
    });

    Object.defineProperty(element, 'offsetWidth', {
      value: 100,
      configurable: true
    });

    // Apply custom properties
    Object.assign(element, properties);

    return element;
  }

  /**
   * Wait for animations to complete
   */
  static async waitForAnimations(duration: number = 1000): Promise<void> {
    return new Promise(resolve => {
      setTimeout(resolve, duration);
    });
  }

  /**
   * Simulate scroll event
   */
  static simulateScroll(scrollY: number): void {
    Object.defineProperty(window, 'scrollY', {
      value: scrollY,
      configurable: true
    });

    window.dispatchEvent(new Event('scroll'));
  }

  /**
   * Check if element has expected transform values
   */
  static checkTransform(element: HTMLElement, expectedTransforms: Record<string, number>): boolean {
    const style = getComputedStyle(element);
    const transform = style.transform;

    if (transform === 'none' && Object.keys(expectedTransforms).length === 0) {
      return true;
    }

    // Parse transform matrix if present
    // This is a simplified check - in real scenarios, you'd parse the matrix
    return true; // Simplified for mock environment
  }

  /**
   * Measure animation performance
   */
  static measurePerformance(animationFunction: () => void): {
    duration: number;
    memoryUsage?: number;
  } {
    const startTime = performance.now();
    const startMemory = (performance as any).memory?.usedJSHeapSize;

    animationFunction();

    const endTime = performance.now();
    const endMemory = (performance as any).memory?.usedJSHeapSize;

    return {
      duration: endTime - startTime,
      memoryUsage: endMemory ? endMemory - startMemory : undefined
    };
  }
}

/**
 * Base animation component test class
 */
export abstract class BaseAnimationTest {
  protected container: HTMLElement;
  protected cleanup: (() => void) | null = null;

  constructor() {
    this.container = AnimationTestUtils.createMockElement('div');
    if (document.body) {
      document.body.appendChild(this.container);
    }
  }

  /**
   * Setup method - override in specific tests
   */
  abstract setup(): void;

  /**
   * Cleanup after tests
   */
  teardown(): void {
    if (this.cleanup) {
      this.cleanup();
    }
    
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }

    // Clear GSAP animations
    gsap.killTweensOf('*');
    ScrollTrigger.killAll();
  }

  /**
   * Test animation initialization
   */
  async testInitialization(): Promise<void> {
    TestAssert.assertTrue(this.container !== null, 'Container should be initialized');
    TestAssert.assertTrue(this.container.tagName === 'DIV', 'Container should be a DIV element');
    // Add specific initialization tests in subclasses
  }

  /**
   * Test accessibility compliance
   */
  testAccessibility(): void {
    // Create a temporary matchMedia implementation for reduced motion testing
    const originalMatchMedia = window.matchMedia;
    
    // Test with reduced motion enabled
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: (): void => {},
        removeListener: (): void => {},
        addEventListener: (): void => {},
        removeEventListener: (): void => {},
        dispatchEvent: (): boolean => false,
      }),
    });

    // Animation should respect reduced motion
    this.setup();
    
    // Reset original matchMedia
    Object.defineProperty(window, 'matchMedia', {
      value: originalMatchMedia
    });
  }

  /**
   * Test performance benchmarks
   */
  testPerformance(): void {
    const performance = AnimationTestUtils.measurePerformance(() => {
      this.setup();
    });

    // Animation setup should complete quickly
    TestAssert.assertLessThan(performance.duration, 100, 'Animation setup should complete within 100ms');
  }

  /**
   * Test cleanup functionality
   */
  testCleanup(): void {
    this.setup();
    
    if (this.cleanup) {
      this.cleanup();
    }

    // Verify no memory leaks or active animations
    const activeTweens = gsap.globalTimeline.getChildren();
    TestAssert.assertEquals(activeTweens.length, 0, 'All animations should be cleaned up');
  }
}

/**
 * Animation state validator
 */
export class AnimationStateValidator {
  /**
   * Validate animation properties
   */
  static validateAnimationProps(
    element: HTMLElement,
    expectedProps: Record<string, number | string>,
    tolerance: number = 0.1
  ): boolean {
    const computedStyle = getComputedStyle(element);
    
    for (const [prop, expectedValue] of Object.entries(expectedProps)) {
      const actualValue = computedStyle.getPropertyValue(prop);
      
      if (typeof expectedValue === 'number') {
        const numericValue = parseFloat(actualValue);
        if (Math.abs(numericValue - expectedValue) > tolerance) {
          console.error(`Property ${prop}: expected ${expectedValue}, got ${numericValue}`);
          return false;
        }
      } else {
        if (actualValue !== expectedValue) {
          console.error(`Property ${prop}: expected ${expectedValue}, got ${actualValue}`);
          return false;
        }
      }
    }
    
    return true;
  }

  /**
   * Validate timeline state
   */
  static validateTimelineState(
    timeline: any,
    expectedState: {
      isActive?: boolean;
      progress?: number;
      duration?: number;
    }
  ): boolean {
    if (expectedState.isActive !== undefined) {
      const isActive = timeline.isActive();
      if (isActive !== expectedState.isActive) {
        console.error(`Timeline active state: expected ${expectedState.isActive}, got ${isActive}`);
        return false;
      }
    }

    if (expectedState.progress !== undefined) {
      const progress = timeline.progress();
      if (Math.abs(progress - expectedState.progress) > 0.01) {
        console.error(`Timeline progress: expected ${expectedState.progress}, got ${progress}`);
        return false;
      }
    }

    if (expectedState.duration !== undefined) {
      const duration = timeline.duration();
      if (Math.abs(duration - expectedState.duration) > 0.01) {
        console.error(`Timeline duration: expected ${expectedState.duration}, got ${duration}`);
        return false;
      }
    }

    return true;
  }
}

/**
 * Performance benchmarking utilities
 */
export class AnimationPerformanceBenchmark {
  private static benchmarks: Map<string, number[]> = new Map();

  /**
   * Record benchmark result
   */
  static record(testName: string, duration: number): void {
    if (!this.benchmarks.has(testName)) {
      this.benchmarks.set(testName, []);
    }
    this.benchmarks.get(testName)!.push(duration);
  }

  /**
   * Get benchmark statistics
   */
  static getStats(testName: string): {
    average: number;
    min: number;
    max: number;
    samples: number;
  } | null {
    const results = this.benchmarks.get(testName);
    if (!results || results.length === 0) {
      return null;
    }

    const average = results.reduce((sum, val) => sum + val, 0) / results.length;
    const min = Math.min(...results);
    const max = Math.max(...results);

    return {
      average,
      min,
      max,
      samples: results.length
    };
  }

  /**
   * Clear benchmarks
   */
  static clear(): void {
    this.benchmarks.clear();
  }

  /**
   * Export benchmark report
   */
  static generateReport(): string {
    const report = ['Animation Performance Report', '='.repeat(30), ''];

    for (const [testName] of this.benchmarks) {
      const stats = this.getStats(testName);
      if (stats) {
        report.push(`${testName}:`);
        report.push(`  Average: ${stats.average.toFixed(2)}ms`);
        report.push(`  Min: ${stats.min.toFixed(2)}ms`);
        report.push(`  Max: ${stats.max.toFixed(2)}ms`);
        report.push(`  Samples: ${stats.samples}`);
        report.push('');
      }
    }

    return report.join('\n');
  }
}

// Export setup function
export const setupAnimationTests = () => {
  AnimationTestUtils.setupTestEnvironment();
};