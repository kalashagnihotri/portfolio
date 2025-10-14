/**
 * SkillNetwork3D Component
 * 
 * 3D interactive skill network visualization using react-force-graph-3d.
 * Central "Kalash" node connected to all skill nodes with physics-based layout.
 * 
 * Features:
 * - Dynamic data from Firestore
 * - GSAP entrance animations
 * - Interactive hover effects
 * - Draggable nodes with physics
 * - Continuous floating motion
 * - Auto-rotation for cinematic effect
 * - Theme-aware styling
 * - Mobile responsive
 */

import { useRef, useEffect, useState, useCallback } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import * as THREE from 'three';
import { useSkillData } from './useSkillData';
import { createNodeMaterial, createCentralNodeMaterial } from './SkillNodeMaterial';
import { animateNetworkEntrance } from './animations/networkEntrance';
import { onNodeHoverEnter, onNodeHoverLeave, onNodeClick } from './animations/nodeHover';
import { startAllFloating, cleanupFloating } from './animations/nodeFloat';
import { useTheme } from '@/context/ThemeContext';
import Loader from '@/components/Loader';
import ErrorFallback from '@/components/ErrorFallback';

const SkillNetwork3D = () => {
  const graphRef = useRef();
  const containerRef = useRef();
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [isReady, setIsReady] = useState(false);
  const { theme } = useTheme();
  const { graphData, isLoading, error } = useSkillData();

  // Debug logging
  console.log('[SkillNetwork3D] Render:', { 
    nodesCount: graphData.nodes?.length, 
    linksCount: graphData.links?.length,
    isLoading, 
    error: error?.message,
    dimensions 
  });

  /**
   * Handle window resize
   */
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth;
        const height = Math.min(window.innerHeight * 0.8, 800);
        setDimensions({ width, height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  /**
   * Initialize graph and animations
   */
  useEffect(() => {
    if (!graphRef.current || !graphData.nodes.length || isReady) return;

    const graph = graphRef.current;

    // Wait for graph to render
    setTimeout(() => {
      // Center camera on the network
      const distance = 400;
      graph.cameraPosition({ x: 0, y: 0, z: distance }, { x: 0, y: 0, z: 0 }, 1000);

      // Start entrance animation
      setTimeout(() => {
        animateNetworkEntrance(graphRef, graphData.nodes, graphData.links);
        
        // Start floating animations after entrance
        setTimeout(() => {
          const nodeObjects = graphData.nodes.map(node => 
            graph.scene().getObjectByName(node.id)
          ).filter(Boolean);
          
          startAllFloating(nodeObjects, {
            stagger: 0.15,
            yOffset: 0.3,
            duration: 2,
          });

          setIsReady(true);
        }, 1500);
      }, 500);
    }, 1000);

    // Cleanup animations on unmount
    return () => {
      if (graphRef.current) {
        const nodeObjects = graphData.nodes.map(node => 
          graphRef.current.scene().getObjectByName(node.id)
        ).filter(Boolean);
        cleanupFloating(nodeObjects);
      }
    };
  }, [graphData, isReady]);

  /**
   * Auto-rotation for cinematic effect - FIXED controls
   */
  useEffect(() => {
    if (!graphRef.current || !isReady) return;

    const controls = graphRef.current.controls();
    if (controls) {
      // Fix inverted mouse controls
      controls.rotateSpeed = 1.0;
      controls.zoomSpeed = 1.2;
      controls.panSpeed = 0.8;
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.minDistance = 150;
      controls.maxDistance = 600;
      controls.screenSpacePanning = false;
    }

    const animate = () => {
      const camera = graphRef.current.camera();
      if (camera) {
        camera.rotation.y += 0.0005; // Slow rotation
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    let animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isReady]);

  /**
   * Create high-quality texture from emoji/icon
   */
  const createIconTexture = useCallback((icon, name, color, isCentral) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    // High resolution for crisp rendering at all zoom levels
    const size = 512;
    canvas.width = size;
    canvas.height = size;
    
    // Enable high-quality rendering
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    
    // Background circle with gradient
    const gradient = context.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.7, color);
    gradient.addColorStop(1, 'rgba(0,0,0,0.2)');
    
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(size/2, size/2, size/2 - 10, 0, Math.PI * 2);
    context.fill();
    
    // Subtle border for depth
    context.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    context.lineWidth = 4;
    context.beginPath();
    context.arc(size/2, size/2, size/2 - 12, 0, Math.PI * 2);
    context.stroke();
    
    // Draw icon/emoji (larger for central node)
    const fontSize = isCentral ? 220 : 180;
    context.font = `${fontSize}px Arial`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    
    // Shadow for better visibility
    context.shadowColor = 'rgba(0, 0, 0, 0.5)';
    context.shadowBlur = 10;
    context.shadowOffsetX = 0;
    context.shadowOffsetY = 0;
    
    // Draw emoji/icon
    context.fillText(icon, size/2, size/2);
    
    // Add name label for non-central nodes
    if (!isCentral) {
      context.shadowBlur = 0;
      context.font = 'bold 48px Arial';
      context.fillStyle = 'rgba(255, 255, 255, 0.9)';
      context.fillText(name, size/2, size - 60);
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = 16; // Maximum quality
    
    return texture;
  }, []);

  /**
   * Custom node appearance - Galaxy-themed with icons
   */
  const nodeThreeObject = useCallback((node) => {
    const isCentral = node.type === 'central';
    
    // Original smaller sizes - good balance
    const radius = isCentral ? 12 : (node.val || 5);
    
    // Higher quality sphere geometry
    const geometry = new THREE.SphereGeometry(radius, 64, 64);
    
    // Create icon texture
    const icon = node.icon || (isCentral ? '👨‍💻' : '⚙️');
    const texture = createIconTexture(icon, node.name, node.color || '#00ffff', isCentral);
    
    // Material with icon texture - galaxy glow effect
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      emissive: node.color || '#00ffff',
      emissiveIntensity: 0.4, // Stronger glow for galaxy effect
      metalness: 0.3,
      roughness: 0.3,
      transparent: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = node.id;
    
    // Add glow halo for galaxy effect
    if (!isCentral) {
      const glowGeometry = new THREE.SphereGeometry(radius * 1.3, 32, 32);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: node.color || '#00ffff',
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide,
      });
      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      mesh.add(glow);
    }

    console.log('[SkillNetwork3D] Created galaxy node:', node.name, 'radius:', radius, 'icon:', icon);
    
    return mesh;
  }, [createIconTexture]);

  /**
   * Custom link appearance
   */
  const linkThreeObject = useCallback((link) => {
    const material = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.4,
      linewidth: 1,
    });

    const points = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 0),
    ];

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geometry, material);
    line.userData.link = link;

    return line;
  }, []);

  /**
   * Update link positions
   */
  const linkPositionUpdate = useCallback((line, { start, end }) => {
    const positions = line.geometry.attributes.position;
    positions.setXYZ(0, start.x, start.y, start.z);
    positions.setXYZ(1, end.x, end.y, end.z);
    positions.needsUpdate = true;
  }, []);

  /**
   * Handle node hover
   */
  const handleNodeHover = useCallback((node) => {
    if (!graphRef.current) return;

    const nodeObject = graphRef.current.scene().getObjectByName(node?.id);
    
    if (node && nodeObject) {
      onNodeHoverEnter(nodeObject, node, graphRef);
    }
  }, []);

  /**
   * Handle node click
   */
  const handleNodeClick = useCallback((node) => {
    if (!graphRef.current || !node) return;

    const nodeObject = graphRef.current.scene().getObjectByName(node.id);
    if (nodeObject) {
      onNodeClick(nodeObject);
    }

    // Log for potential future tooltip/modal integration
    console.log('Node clicked:', node);
  }, []);

  /**
   * Loading state
   */
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[600px]">
        <Loader variant="neon" size="lg" />
      </div>
    );
  }

  /**
   * Error state
   */
  if (error) {
    return (
      <ErrorFallback 
        error={error} 
        section="3D Skill Network"
        message="Failed to load skill network"
      />
    );
  }

  /**
   * Empty state
   */
  if (!graphData?.nodes || graphData.nodes.length === 0) {
    console.log('[SkillNetwork3D] Empty state - graphData:', graphData);
    return (
      <div className="flex flex-col items-center justify-center h-[600px] text-center px-6">
        <div className="max-w-md">
          <div className="text-6xl mb-4">🌌</div>
          <h3 className="text-xl font-semibold mb-2 text-gray-300 dark:text-gray-400">
            No Skills Data Available
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-600 mb-4">
            The 3D skill network is ready, but there's no data to visualize yet.
          </p>
          <div className="bg-gray-800/50 dark:bg-gray-900/50 border border-gray-700 rounded-lg p-4 text-left text-xs">
            <p className="font-semibold mb-2 text-gray-300">💡 To populate the network:</p>
            <ol className="list-decimal list-inside space-y-1 text-gray-400">
              <li>Run: <code className="bg-gray-700 px-2 py-1 rounded">npm run seed</code></li>
              <li>Or add skills manually to Firestore</li>
              <li>Refresh the page to see the 3D network</li>
            </ol>
            <p className="mt-3 text-gray-500">
              Debug: {graphData?.nodes?.length || 0} nodes, {graphData?.links?.length || 0} links
            </p>
          </div>
        </div>
      </div>
    );
  }

  console.log('[SkillNetwork3D] Rendering graph with', graphData.nodes.length, 'nodes');

  return (
    <div 
      ref={containerRef}
      className="relative w-full overflow-hidden"
      style={{ 
        height: dimensions.height,
        background: '#000000', // Pure black space
        position: 'relative',
      }}
    >
      {/* Galaxy Background Layer */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at 20% 30%, rgba(138, 43, 226, 0.15) 0%, transparent 40%),
            radial-gradient(ellipse at 80% 70%, rgba(0, 119, 255, 0.15) 0%, transparent 40%),
            radial-gradient(ellipse at 50% 50%, rgba(255, 215, 0, 0.08) 0%, transparent 50%),
            #000000
          `,
          backgroundSize: '100% 100%',
        }}
      />

      {/* Animated Stars Layer */}
      <div className="absolute inset-0 pointer-events-none opacity-60">
        {[...Array(100)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: Math.random() * 2 + 0.5 + 'px',
              height: Math.random() * 2 + 0.5 + 'px',
              top: Math.random() * 100 + '%',
              left: Math.random() * 100 + '%',
              opacity: Math.random() * 0.7 + 0.3,
              animation: `twinkle ${Math.random() * 3 + 2}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Nebula Glow Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div 
          className="absolute w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{
            background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)',
            top: '10%',
            left: '15%',
          }}
        />
        <div 
          className="absolute w-80 h-80 rounded-full blur-3xl opacity-15"
          style={{
            background: 'radial-gradient(circle, #0ea5e9 0%, transparent 70%)',
            bottom: '15%',
            right: '20%',
          }}
        />
        <div 
          className="absolute w-64 h-64 rounded-full blur-3xl opacity-10"
          style={{
            background: 'radial-gradient(circle, #fbbf24 0%, transparent 70%)',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>

      {/* 3D Skills Graph - planets/stars in foreground */}
      <div className="absolute inset-0">
        <ForceGraph3D
          ref={graphRef}
          graphData={graphData}
          width={dimensions.width}
          height={dimensions.height}
          backgroundColor="rgba(0,0,0,0)" // Fully transparent to show galaxy behind
          
          // HIGH QUALITY RENDERING
          rendererConfig={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            precision: 'highp',
          }}
          
          // Node configuration - Planets and stars
          nodeThreeObject={nodeThreeObject}
          nodeColor={(node) => node.color || '#00ffff'}
          nodeVal={(node) => node.val || 5}
          nodeLabel={(node) => `
            <div style="
              background: rgba(5, 10, 30, 0.95);
              backdrop-filter: blur(12px);
              color: white;
              padding: 14px 18px;
              border-radius: 12px;
              font-size: 14px;
              max-width: 280px;
              border: 2px solid ${node.color || '#00ffff'};
              box-shadow: 0 0 20px ${node.color || '#00ffff'}40, 0 8px 32px rgba(0, 0, 0, 0.6);
            ">
              <strong style="font-size: 17px; color: ${node.color || '#00ffff'}; text-shadow: 0 0 10px ${node.color || '#00ffff'};">${node.icon || '⚙️'} ${node.name}</strong>
              ${node.category ? `<br/><span style="color: #aaa; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">${node.category}</span>` : ''}
              ${node.proficiency ? `
                <div style="margin-top: 10px; background: rgba(255,255,255,0.08); border-radius: 6px; height: 8px; overflow: hidden; box-shadow: inset 0 1px 3px rgba(0,0,0,0.3);">
                  <div style="width: ${node.proficiency}%; height: 100%; background: linear-gradient(90deg, ${node.color || '#00ffff'}, ${node.color || '#00ffff'}dd); box-shadow: 0 0 8px ${node.color || '#00ffff'}; transition: width 0.3s;"></div>
                </div>
                <span style="font-size: 12px; color: #bbb; margin-top: 4px; display: block;">Proficiency: ${node.proficiency}%</span>
              ` : ''}
              ${node.description ? `<p style="margin-top: 8px; font-size: 12px; color: #ccc; line-height: 1.4;">${node.description}</p>` : ''}
            </div>
          `}
          
          // Link configuration - Cosmic connections
          linkColor={(link) => link.color || 'rgba(100, 200, 255, 0.12)'}
          linkWidth={(link) => link.value || 1}
          linkOpacity={0.4}
          linkDirectionalParticles={4}
          linkDirectionalParticleWidth={2}
          linkDirectionalParticleSpeed={0.004}
          linkDirectionalParticleColor={() => 'rgba(120, 220, 255, 0.9)'}
          
          // Physics configuration - Floating planets
          d3AlphaDecay={0.01}
          d3VelocityDecay={0.15}
          warmupTicks={200}
          cooldownTicks={3000}
          cooldownTime={5000}
          
          // Force configuration
          numDimensions={3}
          dagMode={null}
          
          // Interaction
          onNodeHover={handleNodeHover}
          onNodeClick={handleNodeClick}
          enableNodeDrag={true}
          enableNavigationControls={true}
          enablePointerInteraction={true}
          
          // Camera controls
          controlType="orbit"
          
          // Add space-themed lights
          onEngineStop={() => {
            if (graphRef.current) {
              const scene = graphRef.current.scene();
              const renderer = graphRef.current.renderer();
              
              // Enable high-quality rendering
              if (renderer) {
                renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
                renderer.toneMapping = THREE.ACESFilmicToneMapping;
                renderer.toneMappingExposure = 1.0;
                renderer.outputEncoding = THREE.sRGBEncoding;
              }
              
              // Only add lights if they don't exist
              if (!scene.getObjectByName('ambient-light')) {
                // Soft ambient space light
                const ambientLight = new THREE.AmbientLight(0x4477ff, 0.6);
                ambientLight.name = 'ambient-light';
                scene.add(ambientLight);
                
                // Central sun/core light
                const coreLight = new THREE.PointLight(0xffd700, 1.5, 300);
                coreLight.position.set(0, 0, 0);
                coreLight.name = 'core-light';
                scene.add(coreLight);
                
                // Rim light for planets
                const rimLight = new THREE.DirectionalLight(0x00ccff, 0.4);
                rimLight.position.set(-150, 100, -100);
                rimLight.name = 'rim-light';
                scene.add(rimLight);
                
                console.log('[SkillNetwork3D] Added space-themed lights');
              }
            }
          }}
        />
      </div>

      {/* Interaction hints */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-sm text-blue-300/40 dark:text-blue-400/30 text-center hidden md:block pointer-events-none">
        Navigate the skill universe • Drag to rotate • Scroll to zoom
      </div>
      
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-blue-300/40 dark:text-blue-400/30 text-center md:hidden pointer-events-none">
        Explore the universe • Drag & pinch
      </div>

      {/* Twinkle animation */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};

export default SkillNetwork3D;
