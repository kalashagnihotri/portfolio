/**
 * Particle System Components
 * 
 * 3D particle effects for background ambiance and visual interest
 * Includes code particles, floating dots, and animated connections
 */

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createParticleGeometry, PERFORMANCE } from './utils';

/**
 * Code particle properties
 */
interface CodeParticle {
  position: [number, number, number];
  symbol: string;
  speed: number;
  scale: number;
  rotation: number;
  rotationSpeed: number;
}

/**
 * Code Particles Component
 * Floating code symbols with gentle movement
 */
interface CodeParticlesProps {
  count?: number;
  spread?: number;
  color?: string;
  opacity?: number;
  speed?: number;
}

export const CodeParticles: React.FC<CodeParticlesProps> = ({
  count = 30,
  spread = 20,
  color = '#00ffff',
  opacity = 0.6,
  speed = 0.01
}) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Optimize particle count based on performance
  const optimizedCount = useMemo(() => 
    PERFORMANCE.getParticleCount(count), [count]
  );
  
  // Generate code particles data
  const particles = useMemo(() => {
    const codeSymbols = ['{', '}', '<', '>', '/', '\\', '(', ')', '[', ']', ';', '=', '+', '-', '?', ':', '&', '|'];
    
    return Array.from({ length: optimizedCount }, (): CodeParticle => ({
      position: [
        (Math.random() - 0.5) * spread,
        (Math.random() - 0.5) * spread * 0.8,
        (Math.random() - 0.5) * spread * 0.6
      ],
      symbol: codeSymbols[Math.floor(Math.random() * codeSymbols.length)],
      speed: Math.random() * speed + speed * 0.5,
      scale: Math.random() * 0.4 + 0.2,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.02
    }));
  }, [optimizedCount, spread, speed]);

  useFrame((state) => {
    if (groupRef.current) {
      const time = state.clock.getElapsedTime();
      
      groupRef.current.children.forEach((child, index) => {
        if (child instanceof THREE.Mesh) {
          const particle = particles[index];
          if (particle) {
            // Gentle floating movement
            child.position.y += Math.sin(time * particle.speed + particle.rotation) * 0.001;
            child.rotation.z += particle.rotationSpeed;
            
            // Boundary wrapping
            if (child.position.y > spread / 2) child.position.y = -spread / 2;
            if (child.position.y < -spread / 2) child.position.y = spread / 2;
          }
        }
      });
    }
  });

  return (
    <group ref={groupRef}>
      {particles.map((particle, index) => (
        <mesh
          key={index}
          position={particle.position}
          scale={particle.scale}
          rotation={[0, 0, particle.rotation]}
        >
          <planeGeometry args={[0.5, 0.5]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={opacity}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Floating Dots Particle System
 */
interface FloatingDotsProps {
  count?: number;
  spread?: number;
  color?: string;
  size?: number;
  speed?: number;
  connectionDistance?: number;
  showConnections?: boolean;
}

export const FloatingDots: React.FC<FloatingDotsProps> = ({
  count = 50,
  spread = 15,
  color = '#ffffff',
  size = 0.05,
  speed = 0.5,
  connectionDistance = 3,
  showConnections = true
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  
  const optimizedCount = useMemo(() => 
    PERFORMANCE.getParticleCount(count), [count]
  );

  // Create particle geometry and material
  const { geometry, material, particles } = useMemo(() => {
    const particleGeom = createParticleGeometry(optimizedCount, spread);
    
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(color),
      size: size,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true
    });

    // Store particle velocities for animation
    const particleData = Array.from({ length: optimizedCount }, () => ({
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * speed,
        (Math.random() - 0.5) * speed,
        (Math.random() - 0.5) * speed
      )
    }));

    return {
      geometry: particleGeom,
      material: particleMat,
      particles: particleData
    };
  }, [optimizedCount, spread, color, size, speed]);

  // Create connection lines geometry
  const connectionGeometry = useMemo(() => {
    const lineGeom = new THREE.BufferGeometry();
    const positions = new Float32Array(optimizedCount * optimizedCount * 6);
    lineGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return lineGeom;
  }, [optimizedCount]);

  const connectionMaterial = useMemo(() => {
    return new THREE.LineBasicMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity: 0.2
    });
  }, [color]);

  useFrame((state) => {
    if (!pointsRef.current) return;

    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const time = state.clock.getElapsedTime();

    // Update particle positions
    for (let i = 0; i < optimizedCount; i++) {
      const i3 = i * 3;
      const particle = particles[i];
      
      // Update positions with velocity
      positions[i3] += particle.velocity.x * 0.01;
      positions[i3 + 1] += particle.velocity.y * 0.01;
      positions[i3 + 2] += particle.velocity.z * 0.01;

      // Boundary wrapping
      const bounds = spread / 2;
      if (Math.abs(positions[i3]) > bounds) particle.velocity.x *= -1;
      if (Math.abs(positions[i3 + 1]) > bounds) particle.velocity.y *= -1;
      if (Math.abs(positions[i3 + 2]) > bounds) particle.velocity.z *= -1;

      // Add slight oscillation
      positions[i3 + 1] += Math.sin(time + i) * 0.005;
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;

    // Update connection lines
    if (showConnections && linesRef.current) {
      const linePositions = linesRef.current.geometry.attributes.position.array as Float32Array;
      let lineIndex = 0;

      for (let i = 0; i < optimizedCount; i++) {
        const i3 = i * 3;
        const pos1 = new THREE.Vector3(
          positions[i3],
          positions[i3 + 1],
          positions[i3 + 2]
        );

        for (let j = i + 1; j < optimizedCount; j++) {
          const j3 = j * 3;
          const pos2 = new THREE.Vector3(
            positions[j3],
            positions[j3 + 1],
            positions[j3 + 2]
          );

          const distance = pos1.distanceTo(pos2);
          
          if (distance < connectionDistance && lineIndex < linePositions.length - 6) {
            // Add line between connected particles
            linePositions[lineIndex] = pos1.x;
            linePositions[lineIndex + 1] = pos1.y;
            linePositions[lineIndex + 2] = pos1.z;
            linePositions[lineIndex + 3] = pos2.x;
            linePositions[lineIndex + 4] = pos2.y;
            linePositions[lineIndex + 5] = pos2.z;
            lineIndex += 6;
          }
        }
      }

      // Clear remaining positions
      for (let i = lineIndex; i < linePositions.length; i++) {
        linePositions[i] = 0;
      }

      linesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group>
      <points
        ref={pointsRef}
        geometry={geometry}
        material={material}
      />
      {showConnections && (
        <lineSegments
          ref={linesRef}
          geometry={connectionGeometry}
          material={connectionMaterial}
        />
      )}
    </group>
  );
};