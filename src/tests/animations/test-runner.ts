/**
 * Animation Test Runner
 * 
 * Runs all animation component tests and generates comprehensive report
 */

import { runContactInteractionsTests } from './ContactInteractions.test';
import { AnimationPerformanceBenchmark, AnimationTestUtils } from './animation-test-suite';

interface TestResults {
  component: string;
  passed: number;
  failed: number;
  errors: string[];
  duration: number;
}

export class AnimationTestRunner {
  private results: TestResults[] = [];

  /**
   * Run all animation tests
   */
  async runAllTests(): Promise<void> {
    console.log('🧪 Starting Animation Component Test Suite\n');
    
    // Setup global test environment
    AnimationTestUtils.setupTestEnvironment();

    // Run individual component tests
    await this.runComponentTest('Contact Interactions', runContactInteractionsTests);

    // Generate final report
    this.generateFinalReport();
  }

  /**
   * Run a single component test with performance tracking
   */
  private async runComponentTest(
    componentName: string, 
    testFunction: () => void
  ): Promise<void> {
    const startTime = performance.now();
    
    try {
      // Capture console output for test results
      const originalLog = console.log;
      const originalError = console.error;
      let passed = 0;
      let failed = 0;
      const errors: string[] = [];

      console.log = (...args) => {
        const message = args.join(' ');
        if (message.includes('✓')) passed++;
        if (message.includes('✗')) {
          failed++;
          errors.push(message);
        }
        originalLog(...args);
      };

      console.error = (...args) => {
        errors.push(args.join(' '));
        originalError(...args);
      };

      // Run the test
      testFunction();

      // Restore console
      console.log = originalLog;
      console.error = originalError;

      const endTime = performance.now();
      const duration = endTime - startTime;

      // Record results
      this.results.push({
        component: componentName,
        passed,
        failed,
        errors,
        duration
      });

      // Record performance benchmark
      AnimationPerformanceBenchmark.record(componentName, duration);

    } catch (error) {
      console.error(`❌ Failed to run tests for ${componentName}:`, error);
      
      this.results.push({
        component: componentName,
        passed: 0,
        failed: 1,
        errors: [error instanceof Error ? error.message : String(error)],
        duration: performance.now() - startTime
      });
    }
  }

  /**
   * Generate comprehensive test report
   */
  private generateFinalReport(): void {
    console.log('\n' + '='.repeat(60));
    console.log('🎭 ANIMATION TEST SUITE FINAL REPORT');
    console.log('='.repeat(60));

    let totalPassed = 0;
    let totalFailed = 0;
    let totalDuration = 0;

    // Component summary
    this.results.forEach(result => {
      totalPassed += result.passed;
      totalFailed += result.failed;
      totalDuration += result.duration;

      const status = result.failed === 0 ? '✅' : '❌';
      console.log(`\n${status} ${result.component}:`);
      console.log(`   Passed: ${result.passed}`);
      console.log(`   Failed: ${result.failed}`);
      console.log(`   Duration: ${result.duration.toFixed(2)}ms`);

      if (result.errors.length > 0) {
        console.log(`   Errors:`);
        result.errors.forEach(error => {
          console.log(`     - ${error}`);
        });
      }
    });

    // Overall summary
    console.log('\n' + '-'.repeat(40));
    console.log('📊 OVERALL SUMMARY');
    console.log('-'.repeat(40));
    console.log(`Total Tests: ${totalPassed + totalFailed}`);
    console.log(`Passed: ${totalPassed} (${((totalPassed / (totalPassed + totalFailed)) * 100).toFixed(1)}%)`);
    console.log(`Failed: ${totalFailed}`);
    console.log(`Total Duration: ${totalDuration.toFixed(2)}ms`);
    console.log(`Average Test Time: ${(totalDuration / (totalPassed + totalFailed)).toFixed(2)}ms`);

    // Performance benchmarks
    console.log('\n' + '-'.repeat(40));
    console.log('⚡ PERFORMANCE BENCHMARKS');
    console.log('-'.repeat(40));
    console.log(AnimationPerformanceBenchmark.generateReport());

    // Recommendations
    console.log('\n' + '-'.repeat(40));
    console.log('💡 RECOMMENDATIONS');
    console.log('-'.repeat(40));

    if (totalFailed > 0) {
      console.log('🔧 Issues found:');
      console.log('   - Review failed tests and fix implementation');
      console.log('   - Check animation timing and easing functions');
      console.log('   - Verify accessibility compliance');
    } else {
      console.log('🎉 All tests passed! Animation system is ready for production.');
    }

    const slowTests = this.results.filter(r => r.duration > 100);
    if (slowTests.length > 0) {
      console.log('🐌 Performance concerns:');
      slowTests.forEach(test => {
        console.log(`   - ${test.component} took ${test.duration.toFixed(2)}ms (consider optimizing)`);
      });
    }

    console.log('\n' + '='.repeat(60));
  }

  /**
   * Get test results for programmatic access
   */
  getResults(): TestResults[] {
    return [...this.results];
  }

  /**
   * Check if all tests passed
   */
  allTestsPassed(): boolean {
    return this.results.every(result => result.failed === 0);
  }
}

// Main test runner function
export const runAnimationTests = async (): Promise<boolean> => {
  const runner = new AnimationTestRunner();
  await runner.runAllTests();
  return runner.allTestsPassed();
};

// Run tests if this file is executed directly
if (require.main === module) {
  runAnimationTests().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(error => {
    console.error('Test runner failed:', error);
    process.exit(1);
  });
}