/**
 * Application Constants
 * 
 * Central location for all application constants and configuration values
 * Organized by category for better maintainability
 */

/**
 * Theme constants
 */
export const THEME = {
  // Color palette
  colors: {
    // Cyberpunk accent colors
    neonCyan: '#00ffff',
    electricPurple: '#9b59b6',
    
    // Extended palette
    neonGreen: '#00ff88',
    neonOrange: '#ff8800',
    neonPink: '#ff00ff',
    neonYellow: '#ffff00',
    
    // Neutral colors
    dark: '#0a0a0a',
    light: '#ffffff',
    gray: {
      50: '#f9fafb',
      100: '#f3f4f6',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
      800: '#1f2937',
      900: '#111827'
    }
  },
  
  // Breakpoints (must match Tailwind config)
  breakpoints: {
    mobile: 640,
    tablet: 768,
    desktop: 1024,
    ultrawide: 1280
  },
  
  // Z-index layers
  zIndex: {
    background: -1,
    base: 0,
    content: 10,
    header: 100,
    overlay: 1000,
    modal: 10000,
    tooltip: 100000
  }
} as const;

/**
 * Animation constants
 */
export const ANIMATION = {
  // Duration presets (in seconds)
  duration: {
    instant: 0,
    fast: 0.2,
    normal: 0.4,
    slow: 0.6,
    verySlow: 1.0
  },
  
  // Easing curves
  easing: {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    bounceOut: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    backOut: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)'
  },
  
  // Stagger intervals
  stagger: {
    fast: 0.05,
    normal: 0.1,
    slow: 0.2
  }
} as const;

/**
 * Layout constants
 */
export const LAYOUT = {
  // Container max widths
  container: {
    mobile: '100%',
    tablet: '768px',
    desktop: '1024px',
    ultrawide: '1280px'
  },
  
  // Spacing scale (matches Tailwind)
  spacing: {
    xs: '0.5rem',
    sm: '1rem',
    md: '1.5rem',
    lg: '2rem',
    xl: '3rem',
    xxl: '4rem'
  },
  
  // Header height
  headerHeight: '80px',
  
  // Footer height
  footerHeight: '60px'
} as const;

/**
 * API constants
 */
export const API = {
  // Retry configuration
  retry: {
    attempts: 3,
    delay: 1000, // ms
    backoff: 2 // exponential backoff multiplier
  },
  
  // Timeout values
  timeout: {
    short: 5000, // 5 seconds
    normal: 10000, // 10 seconds
    long: 30000 // 30 seconds
  },
  
  // Cache durations (in milliseconds)
  cache: {
    short: 2 * 60 * 1000, // 2 minutes
    medium: 5 * 60 * 1000, // 5 minutes
    long: 30 * 60 * 1000, // 30 minutes
    veryLong: 24 * 60 * 60 * 1000 // 24 hours
  }
} as const;

/**
 * Performance constants
 */
export const PERFORMANCE = {
  // Image optimization
  images: {
    quality: 80,
    formats: ['webp', 'jpg', 'png'],
    sizes: [320, 640, 768, 1024, 1280, 1600]
  },
  
  // Animation performance
  animation: {
    maxParticles: 100,
    reducedMotionParticles: 20,
    frameRate: 60,
    lowEndFrameRate: 30
  },
  
  // Memory limits
  memory: {
    maxCacheSize: 50 * 1024 * 1024, // 50MB
    maxImageSize: 5 * 1024 * 1024 // 5MB
  }
} as const;

/**
 * Social media links and contact info
 */
export const CONTACT = {
  // Social platforms
  social: {
    github: 'https://github.com',
    linkedin: 'https://linkedin.com/in',
    twitter: 'https://twitter.com',
    instagram: 'https://instagram.com',
    email: 'mailto:'
  },
  
  // Contact methods
  methods: {
    email: 'email',
    phone: 'phone',
    linkedin: 'linkedin',
    form: 'form'
  }
} as const;

/**
 * SEO constants
 */
export const SEO = {
  // Meta defaults
  meta: {
    title: 'Portfolio | Creative Developer',
    titleTemplate: '%s | Portfolio',
    description: 'Full-stack developer specializing in modern web technologies, 3D experiences, and innovative user interfaces.',
    keywords: ['developer', 'portfolio', 'react', 'javascript', 'web development', '3D', 'animation'],
    author: 'Portfolio Developer',
    type: 'website',
    locale: 'en_US'
  },
  
  // Open Graph
  openGraph: {
    siteName: 'Developer Portfolio',
    type: 'website',
    imageWidth: 1200,
    imageHeight: 630
  },
  
  // Twitter Card
  twitter: {
    card: 'summary_large_image',
    site: '@developer'
  }
} as const;

/**
 * Feature flags
 */
export const FEATURES = {
  // Development features
  development: {
    debugMode: process.env.NODE_ENV === 'development',
    showDevtools: process.env.NODE_ENV === 'development',
    verboseLogging: process.env.NODE_ENV === 'development'
  },
  
  // Experimental features
  experimental: {
    webgl2: false,
    webgpu: false,
    sharedArrayBuffer: false
  },
  
  // A11y features
  accessibility: {
    reducedMotion: true,
    highContrast: true,
    screenReader: true,
    keyboardNavigation: true
  }
} as const;

/**
 * Error messages
 */
export const ERRORS = {
  network: 'Network error. Please check your connection.',
  timeout: 'Request timed out. Please try again.',
  notFound: 'The requested resource was not found.',
  serverError: 'Server error. Please try again later.',
  validation: 'Please check your input and try again.',
  generic: 'Something went wrong. Please try again.'
} as const;