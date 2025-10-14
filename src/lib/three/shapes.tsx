/**
 * 3D Geometric Shapes
 * 
 * Reusable 3D shape components with animations and interactions
 * Optimized for performance and theme integration
 */

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { 
  createStandardMaterial, 
  createWireframeMaterial,
  GEOMETRIES,
  ANIMATION_UTILS
} from './utils';

/**
 * Base shape component with common animations
 */
interface BaseShapeProps {
  position?: [number, number, number];
  scale?: number | [number, number, number];
  color?: string;
  isDark?: boolean;
  wireframe?: boolean;
  rotationSpeed?: [number, number, number];
  floatSpeed?: number;
  floatRange?: number;
  mouseParallax?: number;
}

/**
 * Animated Box component
 */
export const AnimatedBox: React.FC<BaseShapeProps> = ({
  position = [0, 0, 0],
  scale = 1,
  color = '#00ffff',
  isDark = true,
  wireframe = false,
  rotationSpeed = ANIMATION_UTILS.createRotationSpeed(0.01),
  floatSpeed = 0.02,
  floatRange = 0.5,
  mouseParallax = 0.2
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const initialY = useMemo(() => position[1], [position]);
  const floatOffset = useMemo(() => Math.random() * Math.PI * 2, []);
  
  const geometry = useMemo(() => GEOMETRIES.box(1), []);
  const material = useMemo(() => 
    wireframe 
      ? createWireframeMaterial(color)
      : createStandardMaterial(color, isDark), 
    [color, isDark, wireframe]
  );

  useFrame((state) => {
    if (meshRef.current) {
      const { clock, mouse } = state;
      const time = clock.getElapsedTime();
      
      // Rotation
      meshRef.current.rotation.x += rotationSpeed[0];
      meshRef.current.rotation.y += rotationSpeed[1];
      meshRef.current.rotation.z += rotationSpeed[2];
      
      // Floating
      meshRef.current.position.y = initialY + Math.sin(time * floatSpeed + floatOffset) * floatRange;
      
      // Mouse parallax
      meshRef.current.position.x = position[0] + mouse.x * mouseParallax;
      meshRef.current.position.z = position[2] + mouse.y * mouseParallax;
    }
  });

  return (
    <mesh 
      ref={meshRef} 
      position={position} 
      scale={scale}
      geometry={geometry}
      material={material}
    />
  );
};

/**
 * Animated Sphere component
 */
export const AnimatedSphere: React.FC<BaseShapeProps> = ({
  position = [0, 0, 0],
  scale = 1,
  color = '#9b59b6',
  isDark = true,
  wireframe = false,
  rotationSpeed = ANIMATION_UTILS.createRotationSpeed(0.008),
  floatSpeed = 0.015,
  floatRange = 0.3,
  mouseParallax = 0.15
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const initialY = useMemo(() => position[1], [position]);
  const floatOffset = useMemo(() => Math.random() * Math.PI * 2, []);
  
  const geometry = useMemo(() => GEOMETRIES.sphere(1, 32), []);
  const material = useMemo(() => 
    wireframe 
      ? createWireframeMaterial(color)
      : createStandardMaterial(color, isDark, { opacity: 0.7 }), 
    [color, isDark, wireframe]
  );

  useFrame((state) => {
    if (meshRef.current) {
      const { clock, mouse } = state;
      const time = clock.getElapsedTime();
      
      // Gentle rotation
      meshRef.current.rotation.y += rotationSpeed[1];
      
      // Floating with different pattern
      meshRef.current.position.y = initialY + Math.cos(time * floatSpeed + floatOffset) * floatRange;
      
      // Mouse parallax
      meshRef.current.position.x = position[0] + mouse.x * mouseParallax;
      meshRef.current.position.z = position[2] + mouse.y * mouseParallax;
    }
  });

  return (
    <mesh 
      ref={meshRef} 
      position={position} 
      scale={scale}
      geometry={geometry}
      material={material}
    />
  );
};

/**
 * Animated Pyramid (Cone) component
 */
export const AnimatedPyramid: React.FC<BaseShapeProps> = ({
  position = [0, 0, 0],
  scale = 1,
  color = '#00ff88',
  isDark = true,
  wireframe = false,
  rotationSpeed = ANIMATION_UTILS.createRotationSpeed(0.012),
  floatSpeed = 0.025,
  floatRange = 0.4,
  mouseParallax = 0.25
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const initialY = useMemo(() => position[1], [position]);
  const floatOffset = useMemo(() => Math.random() * Math.PI * 2, []);
  
  const geometry = useMemo(() => GEOMETRIES.cone(1, 2, 4), []);
  const material = useMemo(() => 
    wireframe 
      ? createWireframeMaterial(color)
      : createStandardMaterial(color, isDark), 
    [color, isDark, wireframe]
  );

  useFrame((state) => {
    if (meshRef.current) {
      const { clock, mouse } = state;
      const time = clock.getElapsedTime();
      
      // Rotation
      meshRef.current.rotation.x += rotationSpeed[0];
      meshRef.current.rotation.y += rotationSpeed[1];
      
      // Floating
      meshRef.current.position.y = initialY + Math.sin(time * floatSpeed + floatOffset) * floatRange;
      
      // Mouse parallax
      meshRef.current.position.x = position[0] + mouse.x * mouseParallax;
      meshRef.current.position.z = position[2] + mouse.y * mouseParallax;
    }
  });

  return (
    <mesh 
      ref={meshRef} 
      position={position} 
      scale={scale}
      geometry={geometry}
      material={material}
    />
  );
};

/**
 * Animated Octahedron component
 */
export const AnimatedOctahedron: React.FC<BaseShapeProps> = ({
  position = [0, 0, 0],
  scale = 1,
  color = '#ff8800',
  isDark = true,
  wireframe = false,
  rotationSpeed = ANIMATION_UTILS.createRotationSpeed(0.015),
  floatSpeed = 0.018,
  floatRange = 0.35,
  mouseParallax = 0.18
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const initialY = useMemo(() => position[1], [position]);
  const floatOffset = useMemo(() => Math.random() * Math.PI * 2, []);
  
  const geometry = useMemo(() => GEOMETRIES.octahedron(1), []);
  const material = useMemo(() => 
    wireframe 
      ? createWireframeMaterial(color)
      : createStandardMaterial(color, isDark, { opacity: 0.85 }), 
    [color, isDark, wireframe]
  );

  useFrame((state) => {
    if (meshRef.current) {
      const { clock, mouse } = state;
      const time = clock.getElapsedTime();
      
      // Rotation on all axes
      meshRef.current.rotation.x += rotationSpeed[0];
      meshRef.current.rotation.y += rotationSpeed[1];
      meshRef.current.rotation.z += rotationSpeed[2];
      
      // Floating
      meshRef.current.position.y = initialY + Math.sin(time * floatSpeed + floatOffset) * floatRange;
      
      // Mouse parallax
      meshRef.current.position.x = position[0] + mouse.x * mouseParallax;
      meshRef.current.position.z = position[2] + mouse.y * mouseParallax;
    }
  });

  return (
    <mesh 
      ref={meshRef} 
      position={position} 
      scale={scale}
      geometry={geometry}
      material={material}
    />
  );
};