/**
 * FloatingShapes Component
 * 
 * 3D geometric shapes with React Three Fiber
 * Features floating animations, cursor interaction, and theme-aware materials
 * Includes cubes, spheres, and pyramids with gentle rotation and parallax
 */

import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTheme } from '../context/ThemeContext';
import * as THREE from 'three';

// Individual shape component with animations
const Shape = ({ 
  type = 'box', 
  position = [0, 0, 0], 
  scale = 1, 
  color = '#00ffff',
  rotationSpeed = [0.01, 0.01, 0.01],
  floatSpeed = 0.02,
  floatRange = 0.5
}) => {
  const meshRef = useRef();
  const { mouse } = useThree();
  
  // Store initial position for floating animation
  const initialY = useMemo(() => position[1], [position]);
  
  useFrame((state) => {
    if (meshRef.current) {
      const { clock } = state;
      const time = clock.getElapsedTime();
      
      // Gentle rotation
      meshRef.current.rotation.x += rotationSpeed[0];
      meshRef.current.rotation.y += rotationSpeed[1];
      meshRef.current.rotation.z += rotationSpeed[2];
      
      // Floating animation
      meshRef.current.position.y = initialY + Math.sin(time * floatSpeed) * floatRange;
      
      // Subtle mouse interaction (parallax)
      meshRef.current.position.x = position[0] + mouse.x * 0.2;
      meshRef.current.position.z = position[2] + mouse.y * 0.2;
    }
  });

  // Create geometry based on type
  const geometry = useMemo(() => {
    switch (type) {
      case 'sphere':
        return new THREE.SphereGeometry(1, 32, 32);
      case 'pyramid':
        return new THREE.ConeGeometry(1, 2, 4);
      case 'octahedron':
        return new THREE.OctahedronGeometry(1);
      default:
        return new THREE.BoxGeometry(1, 1, 1);
    }
  }, [type]);

  return (
    <mesh 
      ref={meshRef} 
      position={position} 
      scale={scale}
      geometry={geometry}
    >
      <meshStandardMaterial 
        color={color}
        transparent
        opacity={0.8}
        wireframe={false}
        emissive={color}
        emissiveIntensity={0.2}
      />
    </mesh>
  );
};

// Code particles component
const CodeParticles = ({ count = 50 }) => {
  const { isDark } = useTheme();
  const particlesRef = useRef();
  
  // Create particle positions and symbols
  const particles = useMemo(() => {
    const codeSymbols = ['{', '}', '<', '>', '/', '\\', '(', ')', '[', ']', ';', '=', '+', '-'];
    
    return Array.from({ length: count }, (_, i) => ({
      position: [
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 10
      ],
      symbol: codeSymbols[Math.floor(Math.random() * codeSymbols.length)],
      speed: Math.random() * 0.02 + 0.005,
      scale: Math.random() * 0.5 + 0.3
    }));
  }, [count]);
  
  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.children.forEach((particle, index) => {
        const particleData = particles[index];
        particle.position.y += particleData.speed;
        
        // Reset particle when it goes too high
        if (particle.position.y > 8) {
          particle.position.y = -8;
          particle.position.x = (Math.random() - 0.5) * 20;
        }
        
        // Gentle rotation
        particle.rotation.z += 0.01;
      });
    }
  });

  return (
    <group ref={particlesRef}>
      {particles.map((particle, index) => (
        <mesh 
          key={index} 
          position={particle.position}
          scale={particle.scale}
        >
          <planeGeometry args={[0.2, 0.2]} />
          <meshBasicMaterial 
            transparent
            opacity={0.3}
            color={isDark ? '#00ffff' : '#9b59b6'}
          />
        </mesh>
      ))}
    </group>
  );
};

// Main FloatingShapes component
const FloatingShapes = ({ 
  shapes = [],
  showParticles = true,
  className = ''
}) => {
  const { isDark } = useTheme();
  
  // Default shapes configuration
  const defaultShapes = useMemo(() => [
    {
      type: 'box',
      position: [3, 1, -2],
      scale: 0.8,
      color: isDark ? '#00ffff' : '#9b59b6',
      rotationSpeed: [0.01, 0.02, 0.005],
      floatSpeed: 0.02,
      floatRange: 0.8
    },
    {
      type: 'sphere',
      position: [-2, -1, -1],
      scale: 0.6,
      color: isDark ? '#9b59b6' : '#00ffff',
      rotationSpeed: [0.005, 0.01, 0.015],
      floatSpeed: 0.025,
      floatRange: 0.6
    },
    {
      type: 'pyramid',
      position: [1, 2, -3],
      scale: 0.7,
      color: isDark ? '#00ffff' : '#9b59b6',
      rotationSpeed: [0.015, 0.005, 0.01],
      floatSpeed: 0.018,
      floatRange: 0.9
    },
    {
      type: 'octahedron',
      position: [-3, 0, -2.5],
      scale: 0.5,
      color: isDark ? '#9b59b6' : '#00ffff',
      rotationSpeed: [0.008, 0.012, 0.006],
      floatSpeed: 0.022,
      floatRange: 0.7
    },
    {
      type: 'box',
      position: [2, -2, -1.5],
      scale: 0.4,
      color: isDark ? '#00ffff' : '#9b59b6',
      rotationSpeed: [0.012, 0.008, 0.02],
      floatSpeed: 0.03,
      floatRange: 0.5
    }
  ], [isDark]);
  
  const shapesToRender = shapes.length > 0 ? shapes : defaultShapes;

  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas
        camera={{ 
          position: [0, 0, 5], 
          fov: 60,
          near: 0.1,
          far: 1000 
        }}
        style={{ 
          background: 'transparent',
          pointerEvents: 'none' // Allow clicks to pass through
        }}
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: "high-performance"
        }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <pointLight 
          position={[10, 10, 10]} 
          intensity={1}
          color={isDark ? '#00ffff' : '#9b59b6'}
        />
        <pointLight 
          position={[-10, -10, -10]} 
          intensity={0.5}
          color={isDark ? '#9b59b6' : '#00ffff'}
        />
        
        {/* Render shapes */}
        {shapesToRender.map((shape, index) => (
          <Shape key={index} {...shape} />
        ))}
        
        {/* Code particles */}
        {showParticles && <CodeParticles count={30} />}
      </Canvas>
    </div>
  );
};

export default React.memo(FloatingShapes);