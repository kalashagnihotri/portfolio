/**
 * Node utility functions for 3D skill visualization
 */

import * as THREE from 'three';

/**
 * Create high-quality texture from emoji/icon or image URL
 */
export const createIconTexture = (
  icon: string, 
  name: string, 
  color: string, 
  isCentral: boolean,
  imageUrl?: string
): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  
  if (!context) throw new Error('Could not get 2D context');
  
  // High resolution for crisp rendering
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
  
  // Subtle border
  context.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  context.lineWidth = 4;
  context.beginPath();
  context.arc(size/2, size/2, size/2 - 12, 0, Math.PI * 2);
  context.stroke();
  
  // If image URL provided, try to load it
  if (imageUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;
    
    // For now, use icon as fallback (image would load async)
    // In production, you'd want to handle image loading properly
  }
  
  // Draw icon/emoji
  const fontSize = isCentral ? 220 : 180;
  context.font = `${fontSize}px Arial`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  
  // Shadow for visibility
  context.shadowColor = 'rgba(0, 0, 0, 0.5)';
  context.shadowBlur = 10;
  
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
  texture.anisotropy = 16;
  
  return texture;
};
