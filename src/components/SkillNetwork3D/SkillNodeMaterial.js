/**
 * SkillNodeMaterial
 * 
 * Three.js material utilities for creating glowing skill nodes
 * with custom textures and emissive effects.
 */

import * as THREE from 'three';

/**
 * Create a glowing sphere material with emissive properties
 */
export const createNodeMaterial = (color = '#00ffff', emissiveIntensity = 0.5) => {
  return new THREE.MeshStandardMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: emissiveIntensity,
    metalness: 0.3,
    roughness: 0.4,
    transparent: true,
    opacity: 0.9,
  });
};

/**
 * Create the central "Kalash" node with gradient glow effect
 */
export const createCentralNodeMaterial = () => {
  // Create a canvas for gradient texture
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Radial gradient (cyan → purple)
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, '#00ffff'); // Cyan center
  gradient.addColorStop(0.5, '#9b59b6'); // Purple middle
  gradient.addColorStop(1, '#6b3fa0'); // Darker purple edge

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  // Create texture from canvas
  const texture = new THREE.CanvasTexture(canvas);
  
  return new THREE.MeshStandardMaterial({
    map: texture,
    emissive: '#00ffff',
    emissiveIntensity: 0.8,
    metalness: 0.5,
    roughness: 0.2,
    transparent: true,
    opacity: 1,
  });
};

/**
 * Create sprite material for icon-based nodes
 */
export const createSpriteMaterial = (iconUrl, color = '#00ffff') => {
  const textureLoader = new THREE.TextureLoader();
  
  return new Promise((resolve) => {
    textureLoader.load(
      iconUrl,
      (texture) => {
        const spriteMaterial = new THREE.SpriteMaterial({
          map: texture,
          color: color,
          transparent: true,
          opacity: 0.9,
          sizeAttenuation: true,
        });
        resolve(spriteMaterial);
      },
      undefined,
      (error) => {
        console.error('Error loading icon texture:', error);
        // Fallback to basic material
        resolve(createNodeMaterial(color));
      }
    );
  });
};

/**
 * Create link material with glow effect
 */
export const createLinkMaterial = (color = 'rgba(255, 255, 255, 0.4)') => {
  return new THREE.LineBasicMaterial({
    color: new THREE.Color(color),
    transparent: true,
    opacity: 0.4,
    linewidth: 1,
  });
};

/**
 * Add point light to a node for extra glow
 */
export const addNodeLight = (node, color = '#00ffff', intensity = 2) => {
  const light = new THREE.PointLight(color, intensity, 50);
  light.position.set(0, 0, 0);
  node.add(light);
  return light;
};

/**
 * Create glow sprite for node halo effect
 */
export const createGlowSprite = (color = '#00ffff', scale = 2) => {
  // Create canvas for glow texture
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Radial gradient for glow
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, `${color}ff`); // Full opacity center
  gradient.addColorStop(0.5, `${color}88`); // Half opacity
  gradient.addColorStop(1, `${color}00`); // Transparent edge

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  const spriteMaterial = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    blending: THREE.AdditiveBlending,
  });

  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(scale, scale, 1);
  
  return sprite;
};

export default {
  createNodeMaterial,
  createCentralNodeMaterial,
  createSpriteMaterial,
  createLinkMaterial,
  addNodeLight,
  createGlowSprite,
};
