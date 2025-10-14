/**
 * FloatingShapesCanvas Component
 * 
 * Advanced Three.js canvas with floating geometric shapes and particles
 * Features responsive design, performance optimization, and interactive effects
 * Based on detailed_animations.md specifications
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, OrbitControls, Environment } from '@react-three/drei';
import { 
  Mesh, 
  Points,
  BufferAttribute,
  BoxGeometry, 
  SphereGeometry, 
  TorusGeometry,
  ConeGeometry,
  Vector3,
  Color,
  PointLight,
  AmbientLight
} from 'three';
import { getScreenSize } from '../../lib/gsap/core';

interface FloatingShapesCanvasProps {
  /**
   * Number of floating shapes
   */
  shapeCount?: number;
  
  /**
   * Enable mouse interaction
   */
  interactive?: boolean;
  
  /**
   * Enable post-processing effects
   */
  effects?: boolean;
  
  /**
   * Background opacity
   */
  opacity?: number;
  
  /**
   * Animation speed multiplier
   */
  speed?: number;
  
  /**
   * Shape colors theme
   */
  colorTheme?: 'cyber' | 'neon' | 'sunset' | 'ocean';
  
  /**
   * Container class name
   */
  className?: string;
}

interface ShapeConfig {
  geometry: BoxGeometry | SphereGeometry | TorusGeometry | ConeGeometry;
  position: Vector3;
  rotation: Vector3;
  scale: number;
  color: Color;
  speed: number;
  floatIntensity: number;
  rotationSpeed: number;
}

const COLOR_THEMES = {
  cyber: ['#00FFFF', '#FF00FF', '#FFFF00', '#00FF00'], // Cyan, Magenta, Yellow, Green
  neon: ['#FF1493', '#00CED1', '#32CD32', '#FF4500'], // Deep Pink, Dark Turquoise, Lime Green, Orange Red
  sunset: ['#FF6B35', '#F7931E', '#FFD23F', '#EE4B2B'], // Orange, Orange, Yellow, Red
  ocean: ['#006994', '#13678A', '#45B7D1', '#96DED1']   // Deep Blue, Blue, Light Blue, Turquoise
};

const GEOMETRIES = [
  () => new BoxGeometry(1, 1, 1),
  () => new SphereGeometry(0.5, 32, 32),
  () => new TorusGeometry(0.5, 0.2, 16, 100),
  () => new ConeGeometry(0.5, 1, 32)
];

// Individual floating shape component
const FloatingShape: React.FC<{ config: ShapeConfig; mousePosition: Vector3; interactive: boolean }> = ({ 
  config, 
  mousePosition, 
  interactive 
}) => {
  const meshRef = useRef<Mesh>(null);
  const basePosition = useRef(config.position.clone());
  
  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    // Base floating animation
    const time = state.clock.getElapsedTime();
    
    // Floating motion
    meshRef.current.position.y = basePosition.current.y + Math.sin(time * config.speed + config.position.x) * config.floatIntensity;
    meshRef.current.position.x = basePosition.current.x + Math.cos(time * config.speed * 0.5) * 0.5;
    meshRef.current.position.z = basePosition.current.z + Math.sin(time * config.speed * 0.3) * 0.3;
    
    // Rotation animation
    meshRef.current.rotation.x += config.rotationSpeed * delta;
    meshRef.current.rotation.y += config.rotationSpeed * delta * 0.5;
    meshRef.current.rotation.z += config.rotationSpeed * delta * 0.3;
    
    // Mouse interaction
    if (interactive) {
      const distance = meshRef.current.position.distanceTo(mousePosition);
      const maxDistance = 5;
      
      if (distance < maxDistance) {
        const force = 1 - (distance / maxDistance);
        const direction = meshRef.current.position.clone().sub(mousePosition).normalize();
        
        // Repulsion effect
        meshRef.current.position.add(direction.multiplyScalar(force * 0.5));
        
        // Scale effect
        const targetScale = config.scale + force * 0.5;
        meshRef.current.scale.lerp(new Vector3(targetScale, targetScale, targetScale), 0.1);
      } else {
        // Return to original scale
        meshRef.current.scale.lerp(new Vector3(config.scale, config.scale, config.scale), 0.05);
      }
    }
  });
  
  return (
    <Float
      speed={config.speed}
      rotationIntensity={config.rotationSpeed}
      floatIntensity={config.floatIntensity}
    >
      <mesh ref={meshRef} geometry={config.geometry} position={config.position}>
        <meshStandardMaterial
          color={config.color}
          emissive={config.color}
          emissiveIntensity={0.2}
          roughness={0.3}
          metalness={0.7}
          transparent
          opacity={0.8}
        />
      </mesh>
    </Float>
  );
};

// Particle system component
const ParticleField: React.FC<{ count: number; colorTheme: string[] }> = ({ count, colorTheme }) => {
  const pointsRef = useRef<Points>(null);
  const particlesRef = useRef<Float32Array | null>(null);
  
  useEffect(() => {
    if (!pointsRef.current) return;
    
    // Create particle positions
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Random positions in a sphere
      const radius = Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);
      
      // Random colors from theme
      const color = new Color(colorTheme[Math.floor(Math.random() * colorTheme.length)]);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }
    
    particlesRef.current = positions;
    
    // Set geometry attributes
    if (pointsRef.current.geometry) {
      pointsRef.current.geometry.setAttribute('position', new BufferAttribute(positions, 3));
      pointsRef.current.geometry.setAttribute('color', new BufferAttribute(colors, 3));
    }
  }, [count, colorTheme]);
  
  useFrame((state) => {
    if (!pointsRef.current || !particlesRef.current) return;
    
    const time = state.clock.getElapsedTime();
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Gentle floating motion for particles
      positions[i3 + 1] += Math.sin(time + i * 0.1) * 0.001;
      positions[i3] += Math.cos(time + i * 0.05) * 0.0005;
    }
    
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });
  
  return (
    <points ref={pointsRef}>
      <bufferGeometry />
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
};

// Scene setup component
const ThreeScene: React.FC<{
  shapes: ShapeConfig[];
  mousePosition: Vector3;
  interactive: boolean;
  colorTheme: string[];
  effects: boolean;
}> = ({ shapes, mousePosition, interactive, colorTheme }) => {
  const { scene } = useThree();
  
  useEffect(() => {
    // Setup lighting
    const ambientLight = new AmbientLight(0x404040, 0.4);
    const pointLight1 = new PointLight(0x00FFFF, 1, 50);
    const pointLight2 = new PointLight(0xFF00FF, 1, 50);
    
    pointLight1.position.set(10, 10, 10);
    pointLight2.position.set(-10, -10, 10);
    
    scene.add(ambientLight);
    scene.add(pointLight1);
    scene.add(pointLight2);
    
    return () => {
      scene.remove(ambientLight);
      scene.remove(pointLight1);
      scene.remove(pointLight2);
    };
  }, [scene]);
  
  return (
    <>
      {/* Floating Shapes */}
      {shapes.map((shape, index) => (
        <FloatingShape
          key={index}
          config={shape}
          mousePosition={mousePosition}
          interactive={interactive}
        />
      ))}
      
      {/* Particle Field */}
      <ParticleField count={200} colorTheme={colorTheme} />
      
      {/* Environment */}
      <Environment preset="night" />
    </>
  );
};

export const FloatingShapesCanvas: React.FC<FloatingShapesCanvasProps> = ({
  shapeCount = 12,
  interactive = true,
  effects = true,
  opacity = 0.9,
  speed = 1,
  colorTheme = 'cyber',
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState(new Vector3(0, 0, 0));
  const [shapes, setShapes] = useState<ShapeConfig[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Generate shape configurations
  useEffect(() => {
    const newShapes: ShapeConfig[] = [];
    const colors = COLOR_THEMES[colorTheme];
    
    for (let i = 0; i < shapeCount; i++) {
      const geometry = GEOMETRIES[Math.floor(Math.random() * GEOMETRIES.length)]();
      const position = new Vector3(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );
      const rotation = new Vector3(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );
      const color = new Color(colors[Math.floor(Math.random() * colors.length)]);
      
      newShapes.push({
        geometry,
        position,
        rotation,
        scale: 0.5 + Math.random() * 1.5,
        color,
        speed: (0.5 + Math.random() * 1.5) * speed,
        floatIntensity: 0.5 + Math.random() * 1,
        rotationSpeed: (0.1 + Math.random() * 0.3) * speed
      });
    }
    
    setShapes(newShapes);
    setIsLoaded(true);
  }, [shapeCount, colorTheme, speed]);
  
  // Handle mouse movement for interaction
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!containerRef.current || !interactive) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    setMousePosition(new Vector3(x * 10, y * 5, 0));
  }, [interactive]);
  
  useEffect(() => {
    if (!interactive) return;
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove, interactive]);
  
  // Performance optimization for mobile
  const screenSize = getScreenSize();
  const performanceConfig = {
    pixelRatio: screenSize === 'mobile' ? 1 : Math.min(window.devicePixelRatio, 2),
    antialias: screenSize !== 'mobile',
    shadowMap: screenSize === 'desktop'
  };
  
  if (!isLoaded) {
    return (
      <div className={`w-full h-full flex items-center justify-center ${className}`}>
        <div className="text-cyan-400 animate-pulse">Loading 3D Scene...</div>
      </div>
    );
  }
  
  return (
    <div
      ref={containerRef}
      className={`w-full h-full ${className}`}
      style={{ opacity }}
    >
      <Canvas
        camera={{ position: [0, 0, 10], fov: 75 }}
        dpr={performanceConfig.pixelRatio}
        gl={{ 
          antialias: performanceConfig.antialias,
          alpha: true,
          powerPreference: 'high-performance'
        }}
      >
        <ThreeScene
          shapes={shapes}
          mousePosition={mousePosition}
          interactive={interactive}
          colorTheme={COLOR_THEMES[colorTheme]}
          effects={effects && performanceConfig.shadowMap}
        />
        
        {/* Orbit controls for desktop debugging (disabled in production) */}
        {process.env.NODE_ENV === 'development' && (
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            enableRotate={false}
          />
        )}
      </Canvas>
    </div>
  );
};

export default FloatingShapesCanvas;