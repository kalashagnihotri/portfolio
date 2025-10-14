/**
 * Three.js Utilities and Helpers
 * 
 * Common utilities for 3D scene management and optimization
 * Provides consistent material creation and performance helpers
 */

import * as THREE from 'three';
// Three.js utility functions and helpers

/**
 * Default material configurations
 */
export const MATERIAL_CONFIG = {
  opacity: {
    solid: 1.0,
    translucent: 0.8,
    transparent: 0.6,
    subtle: 0.3
  },
  emissiveIntensity: {
    none: 0,
    subtle: 0.1,
    moderate: 0.3,
    bright: 0.5
  }
} as const;

/**
 * Create theme-aware standard material
 * @param color - Base color
 * @param isDark - Dark theme flag
 * @param options - Material options
 * @returns Three.js MeshStandardMaterial
 */
export const createStandardMaterial = (
  color: string,
  isDark: boolean,
  options: {
    opacity?: number;
    wireframe?: boolean;
    emissiveIntensity?: number;
    metalness?: number;
    roughness?: number;
  } = {}
): THREE.MeshStandardMaterial => {
  const {
    opacity = MATERIAL_CONFIG.opacity.translucent,
    wireframe = false,
    emissiveIntensity = MATERIAL_CONFIG.emissiveIntensity.subtle,
    metalness = isDark ? 0.1 : 0.0,
    roughness = isDark ? 0.4 : 0.6
  } = options;

  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    transparent: opacity < 1,
    opacity,
    wireframe,
    emissive: new THREE.Color(color),
    emissiveIntensity,
    metalness,
    roughness
  });
};

/**
 * Create neon glow material for cyberpunk theme
 * @param color - Neon color
 * @returns Three.js MeshBasicMaterial with glow effect
 */
export const createNeonMaterial = (
  color: string
): THREE.MeshBasicMaterial => {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    transparent: true,
    opacity: 0.8,
    fog: false
  });
};

/**
 * Create wireframe material with theme colors
 * @param color - Wire color
 * @param opacity - Material opacity
 * @returns Three.js MeshBasicMaterial
 */
export const createWireframeMaterial = (
  color: string,
  opacity: number = 0.6
): THREE.MeshBasicMaterial => {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    wireframe: true,
    transparent: true,
    opacity
  });
};

/**
 * Common geometry factory
 */
export const GEOMETRIES = {
  box: (size = 1) => new THREE.BoxGeometry(size, size, size),
  sphere: (radius = 1, segments = 32) => new THREE.SphereGeometry(radius, segments, segments),
  cone: (radius = 1, height = 2, segments = 8) => new THREE.ConeGeometry(radius, height, segments),
  cylinder: (radiusTop = 1, radiusBottom = 1, height = 2) => 
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height),
  octahedron: (radius = 1) => new THREE.OctahedronGeometry(radius),
  torus: (radius = 1, tube = 0.4, radialSegments = 16) => 
    new THREE.TorusGeometry(radius, tube, radialSegments),
  tetrahedron: (radius = 1) => new THREE.TetrahedronGeometry(radius),
  dodecahedron: (radius = 1) => new THREE.DodecahedronGeometry(radius)
} as const;

/**
 * Create optimized geometry with computed normals
 * @param geometryType - Type of geometry to create
 * @param params - Geometry parameters
 * @returns Three.js BufferGeometry
 */
export const createOptimizedGeometry = (
  geometryType: keyof typeof GEOMETRIES,
  ...params: Parameters<typeof GEOMETRIES[typeof geometryType]>
): THREE.BufferGeometry => {
  // @ts-ignore - Dynamic geometry creation
  const geometry = GEOMETRIES[geometryType](...params);
  geometry.computeVertexNormals();
  return geometry;
};

/**
 * Create particle system geometry
 * @param count - Number of particles
 * @param spread - Spread area
 * @returns BufferGeometry with positions
 */
export const createParticleGeometry = (
  count: number,
  spread: number = 10
): THREE.BufferGeometry => {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * spread; // x
    positions[i + 1] = (Math.random() - 0.5) * spread; // y
    positions[i + 2] = (Math.random() - 0.5) * spread; // z
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return geometry;
};

/**
 * Performance optimization utilities
 */
export const PERFORMANCE = {
  /**
   * Check if device supports WebGL
   */
  supportsWebGL: (): boolean => {
    try {
      const canvas = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        canvas.getContext('webgl')
      );
    } catch (e) {
      return false;
    }
  },

  /**
   * Get recommended quality level based on device performance
   */
  getQualityLevel: (): 'low' | 'medium' | 'high' => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl');
    
    if (!gl) return 'low';

    const renderer = gl.getParameter(gl.RENDERER);
    const isMobile = /mobile|android|iphone|ipad/i.test(navigator.userAgent);
    const isLowEnd = /intel.*hd|mali|adreno.*3/i.test(renderer);

    if (isMobile || isLowEnd) return 'low';
    if (/nvidia|amd|radeon/i.test(renderer)) return 'high';
    
    return 'medium';
  },

  /**
   * Get particle count based on performance
   */
  getParticleCount: (base: number): number => {
    const quality = PERFORMANCE.getQualityLevel();
    const multipliers = { low: 0.3, medium: 0.6, high: 1.0 };
    return Math.floor(base * multipliers[quality]);
  }
};

/**
 * Animation utilities for Three.js objects
 */
export const ANIMATION_UTILS = {
  /**
   * Create smooth rotation animation values
   */
  createRotationSpeed: (base: number, variation: number = 0.5): [number, number, number] => {
    return [
      base + (Math.random() - 0.5) * variation,
      base + (Math.random() - 0.5) * variation,
      base + (Math.random() - 0.5) * variation
    ];
  },

  /**
   * Create floating animation parameters
   */
  createFloatParams: (baseSpeed: number = 0.02): {
    speed: number;
    range: number;
    offset: number;
  } => ({
    speed: baseSpeed + Math.random() * 0.01,
    range: 0.3 + Math.random() * 0.4,
    offset: Math.random() * Math.PI * 2
  }),

  /**
   * Create random position within bounds
   */
  randomPosition: (spread: number = 5): [number, number, number] => [
    (Math.random() - 0.5) * spread,
    (Math.random() - 0.5) * spread,
    (Math.random() - 0.5) * spread
  ]
};

/**
 * Dispose of Three.js objects to prevent memory leaks
 * @param object - Three.js object to dispose
 */
export const disposeObject = (object: THREE.Object3D): void => {
  if (!object) return;

  // Dispose geometry
  if (object instanceof THREE.Mesh && object.geometry) {
    object.geometry.dispose();
  }

  // Dispose materials
  if (object instanceof THREE.Mesh && object.material) {
    if (Array.isArray(object.material)) {
      object.material.forEach(material => material.dispose());
    } else {
      object.material.dispose();
    }
  }

  // Dispose children recursively
  object.children.forEach(child => disposeObject(child));
};

/**
 * Create responsive camera settings
 * @param aspect - Viewport aspect ratio
 * @param isMobile - Mobile device flag
 * @returns Camera configuration
 */
export const createCameraConfig = (
  aspect: number,
  isMobile: boolean = false
) => ({
  fov: isMobile ? 80 : 75,
  aspect,
  near: 0.1,
  far: 1000,
  position: isMobile ? [0, 0, 8] : [0, 0, 10]
});