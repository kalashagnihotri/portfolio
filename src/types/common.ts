/**
 * Utility types and common interfaces
 */

export interface APIResponse<T> {
  data: T;
  error?: string;
  loading: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface FirebaseError {
  code: string;
  message: string;
  stack?: string;
}

export interface LoadingState {
  isLoading: boolean;
  error?: string;
  retryCount: number;
}

export interface CacheConfig {
  ttl: number; // time to live in milliseconds
  maxSize: number;
  enabled: boolean;
}

export interface PerformanceMetrics {
  loadTime: number;
  renderTime: number;
  interactiveTime: number;
  memoryUsage?: number;
}

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type OptionalFields<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// Event handler types
export type EventHandler<T = Event> = (event: T) => void;
export type AsyncEventHandler<T = Event> = (event: T) => Promise<void>;

// Component prop types
export interface BaseComponentProps {
  className?: string;
  id?: string;
  'data-testid'?: string;
}

export interface ComponentWithChildren extends BaseComponentProps {
  children: React.ReactNode;
}

// Animation states
export type AnimationState = 'idle' | 'loading' | 'animating' | 'complete' | 'error';

// Media query types
export type MediaQuery = 'mobile' | 'tablet' | 'desktop' | 'ultrawide';

export interface ViewportSize {
  width: number;
  height: number;
  breakpoint: MediaQuery;
}