/**
 * GlobalSkillNetwork Component
 * 
 * Optimized fixed-position 3D skill network that can be dragged and resized anywhere across the site.
 * Features performance optimizations and boundary constraints.
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import * as THREE from 'three';
import { useSkillData } from './SkillNetwork3D/useSkillData';
import { createIconTexture } from './SkillNetwork3D/nodeUtils';

type ResizeHandle = 'se' | 'sw' | 'ne' | 'nw' | null;

export const GlobalSkillNetwork: React.FC = () => {
  const graphRef = useRef<any>();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState<ResizeHandle>(null);
  const [position, setPosition] = useState({ x: window.innerWidth - 420, y: 80 });
  const [size, setSize] = useState({ width: 400, height: 450 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isMinimized, setIsMinimized] = useState(false);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [hoveredNode, setHoveredNode] = useState<any>(null);
  const { graphData, isLoading } = useSkillData();

  // Performance: Memoize node texture creation
  const textureCache = useRef<Map<string, THREE.CanvasTexture>>(new Map());

  // Dragging handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only drag from header area (top 40px)
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || e.clientY - rect.top > 40) return;
    
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
    e.preventDefault();
  }, [position]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      const newX = Math.max(0, Math.min(window.innerWidth - size.width, e.clientX - dragStart.x));
      const newY = Math.max(0, Math.min(window.innerHeight - size.height, e.clientY - dragStart.y));
      setPosition({ x: newX, y: newY });
    } else if (isResizing) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      let newWidth = size.width;
      let newHeight = size.height;
      let newX = position.x;
      let newY = position.y;

      switch (isResizing) {
        case 'se':
          newWidth = Math.max(300, Math.min(800, e.clientX - rect.left));
          newHeight = Math.max(350, Math.min(800, e.clientY - rect.top));
          break;
        case 'sw':
          newWidth = Math.max(300, Math.min(800, rect.right - e.clientX));
          newHeight = Math.max(350, Math.min(800, e.clientY - rect.top));
          newX = Math.max(0, e.clientX);
          break;
        case 'ne':
          newWidth = Math.max(300, Math.min(800, e.clientX - rect.left));
          newHeight = Math.max(350, Math.min(800, rect.bottom - e.clientY));
          newY = Math.max(0, e.clientY);
          break;
        case 'nw':
          newWidth = Math.max(300, Math.min(800, rect.right - e.clientX));
          newHeight = Math.max(350, Math.min(800, rect.bottom - e.clientY));
          newX = Math.max(0, e.clientX);
          newY = Math.max(0, e.clientY);
          break;
      }

      setSize({ width: newWidth, height: newHeight });
      setPosition({ x: newX, y: newY });
    }
  }, [isDragging, isResizing, dragStart, position, size]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(null);
  }, []);

  const handleResizeStart = useCallback((handle: ResizeHandle) => (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(handle);
  }, []);

  // Node rendering with icons (optimized with texture caching)
  const nodeThreeObject = useCallback((node: any) => {
    const isCentral = node.type === 'central';
    const radius = isCentral ? 12 : (node.val || 5);
    
    // Check texture cache first
    const cacheKey = `${node.id}-${node.icon}-${node.color}`;
    let texture = textureCache.current.get(cacheKey);
    
    if (!texture) {
      const icon = node.icon || (isCentral ? '👨‍💻' : '⚙️');
      const createdTexture = createIconTexture(icon, node.name, node.color || '#00ffff', isCentral, node.imageUrl);
      textureCache.current.set(cacheKey, createdTexture);
      texture = createdTexture;
    }
    
    const geometry = new THREE.SphereGeometry(radius, 32, 32); // Reduced segments for performance
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      emissive: node.color || '#00ffff',
      emissiveIntensity: 0.3,
      metalness: 0.2,
      roughness: 0.4,
      transparent: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    
    // Add subtle glow halo (only for non-central nodes)
    if (!isCentral) {
      const glowGeometry = new THREE.SphereGeometry(radius * 1.2, 16, 16);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: node.color || '#00ffff',
        transparent: true,
        opacity: 0.1,
        side: THREE.BackSide,
      });
      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      mesh.add(glow);
    }
    
    return mesh;
  }, []);

  // Setup mouse listeners
  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove as any);
      window.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        window.removeEventListener('mousemove', handleMouseMove as any);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  // Cleanup textures on unmount
  useEffect(() => {
    return () => {
      textureCache.current.forEach(texture => texture.dispose());
      textureCache.current.clear();
    };
  }, []);

  if (isLoading || !graphData?.nodes?.length) return null;

  const graphHeight = size.height - 40; // Subtract header height

  return (
    <>
      {/* Global overlay during drag/resize */}
      {(isDragging || isResizing) && (
        <div
          className="fixed inset-0"
          style={{ zIndex: 9999, cursor: isDragging ? 'grabbing' : 'nwse-resize' }}
        />
      )}

      {/* Draggable/Resizable container */}
      <div
        ref={containerRef}
        className="fixed backdrop-blur-sm bg-black/20 rounded-lg shadow-2xl border border-blue-500/20 transition-opacity"
        style={{
          left: position.x,
          top: position.y,
          width: size.width,
          height: isMinimized ? 40 : size.height,
          zIndex: 1000,
          cursor: isDragging ? 'grabbing' : 'default',
          opacity: isMinimized ? 0.8 : 1,
        }}
        onMouseDown={handleMouseDown}
      >
        {/* Drag handle header */}
        <div 
          className="h-10 bg-gradient-to-r from-blue-600/30 to-purple-600/30 rounded-t-lg flex items-center justify-between px-4 border-b border-blue-500/20"
          style={{ cursor: 'grab' }}
        >
          <div className="flex items-center gap-2">
            <button 
              onClick={(e) => { e.stopPropagation(); /* Close/hide */ }}
              className="w-3 h-3 rounded-full bg-red-500/50 hover:bg-red-500 transition-colors"
              title="Close"
            ></button>
            <button 
              onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }}
              className="w-3 h-3 rounded-full bg-yellow-500/50 hover:bg-yellow-500 transition-colors"
              title="Minimize"
            ></button>
            <button 
              onClick={(e) => { 
                e.stopPropagation(); 
                setSize({ width: 600, height: 600 });
                setPosition({ x: (window.innerWidth - 600) / 2, y: (window.innerHeight - 600) / 2 });
              }}
              className="w-3 h-3 rounded-full bg-green-500/50 hover:bg-green-500 transition-colors"
              title="Center & Maximize"
            ></button>
          </div>
          <span className="ml-4 text-xs text-blue-300/70 font-mono">Skills Universe</span>
          <div className="text-xs text-gray-500">{size.width}x{size.height}</div>
        </div>

        {/* 3D Graph */}
        {!isMinimized && (
          <div className="w-full" style={{ height: graphHeight }}>
            <ForceGraph3D
              ref={graphRef}
              graphData={graphData}
              width={size.width}
              height={graphHeight}
              backgroundColor="rgba(0,0,0,0)"
              
              rendererConfig={{
                antialias: false, // Disabled for performance
                alpha: true,
                powerPreference: 'high-performance',
              }}
              
              nodeThreeObject={nodeThreeObject}
              nodeLabel={(node) => `${node.name}${node.proficiency ? ` - ${node.proficiency}%` : ''}`}
              
              onNodeClick={(node) => setSelectedNode(node)}
              onNodeHover={(node) => setHoveredNode(node)}
              
              linkColor={() => 'rgba(100, 200, 255, 0.08)'}
              linkWidth={0.8}
              linkOpacity={0.2}
              linkDirectionalParticles={1} // Reduced from 2
              linkDirectionalParticleSpeed={0.002} // Slower
              
              d3AlphaDecay={0.03} // Faster settling
              d3VelocityDecay={0.3}
              warmupTicks={50} // Reduced
              cooldownTicks={500} // Reduced
              
              enableNodeDrag={false}
              enableNavigationControls={true}
              enablePointerInteraction={true}
              controlType="orbit"
              
              onEngineStop={() => {
                if (graphRef.current) {
                  const scene = graphRef.current.scene();
                  if (!scene.getObjectByName('ambient-light')) {
                    const ambientLight = new THREE.AmbientLight(0x4477ff, 0.6);
                    ambientLight.name = 'ambient-light';
                    scene.add(ambientLight);
                    
                    const coreLight = new THREE.PointLight(0xffd700, 1.0, 200);
                    coreLight.position.set(0, 0, 0);
                    scene.add(coreLight);
                  }
                }
              }}
            />
          </div>
        )}

        {/* Skill Detail Panel - Shows on node click */}
        {!isMinimized && (selectedNode || hoveredNode) && (selectedNode?.type === 'skill' || hoveredNode?.type === 'skill') && (
          <div 
            className="absolute bottom-12 left-4 right-4 bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-md rounded-lg p-4 border border-cyan-500/30 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{(selectedNode || hoveredNode)?.icon || '⚙️'}</span>
                <div>
                  <h3 className="text-lg font-bold text-cyan-400">{(selectedNode || hoveredNode)?.name}</h3>
                  <p className="text-xs text-gray-400">{(selectedNode || hoveredNode)?.category}</p>
                </div>
              </div>
              <button 
                onClick={() => { setSelectedNode(null); setHoveredNode(null); }}
                className="text-gray-400 hover:text-white transition-colors text-xl leading-none"
                title="Close"
              >
                ×
              </button>
            </div>
            
            {/* Proficiency Bar */}
            {(selectedNode || hoveredNode)?.proficiency && (
              <div className="mb-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-gray-400">Proficiency</span>
                  <span className="text-sm font-bold text-cyan-300">{(selectedNode || hoveredNode).proficiency}%</span>
                </div>
                <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${(selectedNode || hoveredNode).proficiency}%` }}
                  />
                </div>
              </div>
            )}
            
            {/* Description */}
            {(selectedNode || hoveredNode)?.description && (
              <p className="text-sm text-gray-300 leading-relaxed">
                {(selectedNode || hoveredNode).description}
              </p>
            )}
            
            {/* Image if available */}
            {(selectedNode || hoveredNode)?.imageUrl && (
              <div className="mt-3">
                <img 
                  src={(selectedNode || hoveredNode).imageUrl} 
                  alt={(selectedNode || hoveredNode).name}
                  className="w-full h-24 object-cover rounded-lg border border-cyan-500/20"
                />
              </div>
            )}
          </div>
        )}

        {/* Resize handles */}
        {!isMinimized && (
          <>
            <div 
              className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize"
              style={{ background: 'linear-gradient(135deg, transparent 50%, rgba(59, 130, 246, 0.3) 50%)' }}
              onMouseDown={handleResizeStart('se')}
            />
            <div 
              className="absolute bottom-0 left-0 w-4 h-4 cursor-nesw-resize"
              style={{ background: 'linear-gradient(45deg, transparent 50%, rgba(59, 130, 246, 0.3) 50%)' }}
              onMouseDown={handleResizeStart('sw')}
            />
            <div 
              className="absolute top-10 right-0 w-4 h-4 cursor-nesw-resize"
              style={{ background: 'linear-gradient(225deg, transparent 50%, rgba(59, 130, 246, 0.3) 50%)' }}
              onMouseDown={handleResizeStart('ne')}
            />
            <div 
              className="absolute top-10 left-0 w-4 h-4 cursor-nwse-resize"
              style={{ background: 'linear-gradient(315deg, transparent 50%, rgba(59, 130, 246, 0.3) 50%)' }}
              onMouseDown={handleResizeStart('nw')}
            />
          </>
        )}
      </div>
    </>
  );
};

export default GlobalSkillNetwork;
