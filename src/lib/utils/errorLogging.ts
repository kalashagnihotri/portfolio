/**
 * Comprehensive Error Logging Utilities
 * 
 * Centralized error logging with detailed context and metadata
 * Supports different log levels and error categorization
 * 
 * @author Kalash Agnihotri
 */

import { FirestoreError } from 'firebase/firestore';

// Error categories for better organization
export type ErrorCategory = 
  | 'firebase'
  | 'network'
  | 'validation'
  | 'authentication'
  | 'component'
  | 'hook'
  | 'animation'
  | 'general';

// Log levels
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

// Error context interface
export interface ErrorContext {
  category: ErrorCategory;
  component?: string;
  hook?: string;
  function?: string;
  userId?: string;
  sessionId?: string;
  metadata?: Record<string, any>;
}

// Structured log entry
export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  category: ErrorCategory;
  message: string;
  error?: {
    name: string;
    message: string;
    stack?: string;
    code?: string;
  };
  context: ErrorContext;
  environment: {
    userAgent: string;
    url: string;
    timestamp: string;
    isDevelopment: boolean;
  };
}

/**
 * Error Logger Class
 */
class ErrorLogger {
  private logs: LogEntry[] = [];
  private maxLogs = 1000; // Maximum number of logs to keep in memory
  
  /**
   * Creates a structured log entry
   */
  private createLogEntry(
    level: LogLevel,
    message: string,
    error?: Error | FirestoreError,
    context: Partial<ErrorContext> = {}
  ): LogEntry {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      category: context.category || 'general',
      message,
      context: {
        category: 'general',
        ...context,
      },
      environment: {
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
        url: typeof window !== 'undefined' ? window.location.href : 'Unknown',
        timestamp: new Date().toISOString(),
        isDevelopment: import.meta.env.DEV,
      },
    };

    if (error) {
      entry.error = {
        name: error.name,
        message: error.message,
        stack: error.stack,
        code: 'code' in error ? error.code : undefined,
      };
    }

    // Add to logs array
    this.logs.push(entry);
    
    // Keep only the most recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    return entry;
  }

  /**
   * Console output with proper formatting
   */
  private outputToConsole(entry: LogEntry): void {
    const emoji = this.getLevelEmoji(entry.level);
    const prefix = `${emoji} [${entry.level.toUpperCase()}]`;
    const context = `${entry.category}${entry.context.component ? `/${entry.context.component}` : ''}`;
    const message = `${prefix} ${context}: ${entry.message}`;

    switch (entry.level) {
      case 'debug':
        console.debug(message, entry);
        break;
      case 'info':
        console.info(message, entry);
        break;
      case 'warn':
        console.warn(message, entry);
        break;
      case 'error':
      case 'fatal':
        console.error(message, entry);
        break;
    }
  }

  /**
   * Gets emoji for log level
   */
  private getLevelEmoji(level: LogLevel): string {
    const emojis = {
      debug: '🐛',
      info: 'ℹ️',
      warn: '⚠️',
      error: '❌',
      fatal: '💥',
    };
    return emojis[level];
  }

  /**
   * Send logs to external service in production
   */
  private async sendToExternalService(entry: LogEntry): Promise<void> {
    if (!import.meta.env.PROD) return;

    try {
      // Example: Send to error reporting service
      // This would be implemented based on your chosen service (Sentry, LogRocket, etc.)
      console.debug('Would send to external service in production:', entry);
    } catch (error) {
      console.error('Failed to send log to external service:', error);
    }
  }

  /**
   * Debug level logging
   */
  debug(message: string, context?: Partial<ErrorContext>): void {
    const entry = this.createLogEntry('debug', message, undefined, context);
    this.outputToConsole(entry);
  }

  /**
   * Info level logging
   */
  info(message: string, context?: Partial<ErrorContext>): void {
    const entry = this.createLogEntry('info', message, undefined, context);
    this.outputToConsole(entry);
  }

  /**
   * Warning level logging
   */
  warn(message: string, error?: Error, context?: Partial<ErrorContext>): void {
    const entry = this.createLogEntry('warn', message, error, context);
    this.outputToConsole(entry);
  }

  /**
   * Error level logging
   */
  error(message: string, error?: Error | FirestoreError, context?: Partial<ErrorContext>): void {
    const entry = this.createLogEntry('error', message, error, context);
    this.outputToConsole(entry);
    this.sendToExternalService(entry);
  }

  /**
   * Fatal error logging
   */
  fatal(message: string, error?: Error | FirestoreError, context?: Partial<ErrorContext>): void {
    const entry = this.createLogEntry('fatal', message, error, context);
    this.outputToConsole(entry);
    this.sendToExternalService(entry);
  }

  /**
   * Firebase-specific error logging
   */
  firebaseError(message: string, error: FirestoreError, context?: Partial<ErrorContext>): void {
    this.error(message, error, {
      ...context,
      category: 'firebase',
      metadata: {
        ...context?.metadata,
        firebaseCode: error.code,
      },
    });
  }

  /**
   * Network error logging
   */
  networkError(message: string, error?: Error, context?: Partial<ErrorContext>): void {
    this.error(message, error, {
      ...context,
      category: 'network',
    });
  }

  /**
   * Component error logging
   */
  componentError(componentName: string, message: string, error?: Error, context?: Partial<ErrorContext>): void {
    this.error(message, error, {
      ...context,
      category: 'component',
      component: componentName,
    });
  }

  /**
   * Hook error logging
   */
  hookError(hookName: string, message: string, error?: Error, context?: Partial<ErrorContext>): void {
    this.error(message, error, {
      ...context,
      category: 'hook',
      hook: hookName,
    });
  }

  /**
   * Get all logs
   */
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  /**
   * Get logs by level
   */
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter(log => log.level === level);
  }

  /**
   * Get logs by category
   */
  getLogsByCategory(category: ErrorCategory): LogEntry[] {
    return this.logs.filter(log => log.category === category);
  }

  /**
   * Clear all logs
   */
  clearLogs(): void {
    this.logs = [];
  }

  /**
   * Export logs as JSON
   */
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

// Create singleton instance
export const logger = new ErrorLogger();

/**
 * Utility functions for common error scenarios
 */
export const errorUtils = {
  /**
   * Handle async operation errors
   */
  async handleAsync<T>(
    operation: () => Promise<T>,
    context: Partial<ErrorContext>,
    fallback?: T
  ): Promise<T | undefined> {
    try {
      return await operation();
    } catch (error) {
      logger.error('Async operation failed', error as Error, context);
      return fallback;
    }
  },

  /**
   * Handle Firebase operation errors
   */
  async handleFirebaseAsync<T>(
    operation: () => Promise<T>,
    operationName: string,
    context?: Partial<ErrorContext>
  ): Promise<T | null> {
    try {
      return await operation();
    } catch (error) {
      const firestoreError = error as FirestoreError;
      logger.firebaseError(`Firebase operation '${operationName}' failed`, firestoreError, context);
      return null;
    }
  },

  /**
   * Check if error is a network error
   */
  isNetworkError(error: Error): boolean {
    return (
      error.message.includes('network') ||
      error.message.includes('offline') ||
      error.message.includes('fetch')
    );
  },

  /**
   * Check if error is a Firebase error
   */
  isFirebaseError(error: any): error is FirestoreError {
    return error && typeof error.code === 'string' && error.code.includes('/');
  },

  /**
   * Get user-friendly error message
   */
  getUserFriendlyMessage(error: Error | FirestoreError): string {
    if (this.isFirebaseError(error)) {
      const friendlyMessages: Record<string, string> = {
        'permission-denied': 'You do not have permission to access this data.',
        'unavailable': 'The service is currently unavailable. Please try again later.',
        'not-found': 'The requested data was not found.',
        'already-exists': 'This data already exists.',
        'resource-exhausted': 'Too many requests. Please try again later.',
        'unauthenticated': 'Authentication is required to access this data.',
      };
      
      return friendlyMessages[error.code] || 'A database error occurred.';
    }

    if (this.isNetworkError(error)) {
      return 'Network error. Please check your connection and try again.';
    }

    return 'An unexpected error occurred. Please try again.';
  },
};

export default logger;