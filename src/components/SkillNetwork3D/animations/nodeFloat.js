/**
 * Node Float Animation
 * 
 * Continuous GSAP loop that creates subtle floating/drifting motion
 * for skill nodes in the 3D space.
 */

import gsap from 'gsap';

/**
 * Start floating animation for a node
 * 
 * @param {THREE.Object3D} nodeObject - The Three.js node object
 * @param {Object} options - Animation options
 * @returns {gsap.core.Tween} GSAP tween instance
 */
export const startFloating = (nodeObject, options = {}) => {
  if (!nodeObject) return null;

  const {
    yOffset = 0.3,
    duration = 2,
    delay = 0,
    ease = 'sine.inOut',
  } = options;

  // Store original position if not already stored
  if (!nodeObject.userData.originalPosition) {
    nodeObject.userData.originalPosition = { ...nodeObject.position };
  }

  // Animate Y position with yoyo effect
  return gsap.to(nodeObject.position, {
    y: `+=${yOffset}`,
    duration,
    delay,
    yoyo: true,
    repeat: -1,
    ease,
  });
};

/**
 * Start floating animation for all nodes with stagger
 * 
 * @param {Array} nodeObjects - Array of Three.js node objects
 * @param {Object} options - Animation options
 */
export const startAllFloating = (nodeObjects, options = {}) => {
  const {
    stagger = 0.1,
    yOffset = 0.3,
    duration = 2,
  } = options;

  const animations = [];

  nodeObjects.forEach((nodeObject, index) => {
    if (nodeObject) {
      const anim = startFloating(nodeObject, {
        yOffset: yOffset + (Math.random() * 0.2 - 0.1), // Add slight variation
        duration: duration + (Math.random() * 0.5 - 0.25),
        delay: index * stagger,
      });
      
      if (anim) {
        animations.push(anim);
      }
    }
  });

  return animations;
};

/**
 * Stop floating animation for a node
 * 
 * @param {THREE.Object3D} nodeObject - The Three.js node object
 */
export const stopFloating = (nodeObject) => {
  if (!nodeObject) return;

  // Kill all animations on this node's position
  gsap.killTweensOf(nodeObject.position);

  // Restore original position
  if (nodeObject.userData.originalPosition) {
    gsap.to(nodeObject.position, {
      y: nodeObject.userData.originalPosition.y,
      duration: 0.5,
      ease: 'power2.out',
    });
  }
};

/**
 * Add subtle rotation animation
 * 
 * @param {THREE.Object3D} nodeObject - The Three.js node object
 * @param {Object} options - Animation options
 */
export const addRotation = (nodeObject, options = {}) => {
  if (!nodeObject) return null;

  const {
    speed = 0.001,
    axis = 'y', // 'x', 'y', or 'z'
  } = options;

  // Continuous rotation
  return gsap.to(nodeObject.rotation, {
    [axis]: `+=${Math.PI * 2}`,
    duration: 10,
    repeat: -1,
    ease: 'none',
  });
};

/**
 * Add gentle pulsing scale animation
 * 
 * @param {THREE.Object3D} nodeObject - The Three.js node object
 * @param {Object} options - Animation options
 */
export const addPulse = (nodeObject, options = {}) => {
  if (!nodeObject) return null;

  const {
    scaleAmount = 0.05,
    duration = 3,
  } = options;

  // Store original scale
  if (!nodeObject.userData.originalScale) {
    nodeObject.userData.originalScale = { ...nodeObject.scale };
  }

  const originalScale = nodeObject.userData.originalScale;

  return gsap.to(nodeObject.scale, {
    x: originalScale.x * (1 + scaleAmount),
    y: originalScale.y * (1 + scaleAmount),
    z: originalScale.z * (1 + scaleAmount),
    duration,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });
};

/**
 * Cleanup all floating animations
 * 
 * @param {Array} nodeObjects - Array of Three.js node objects
 */
export const cleanupFloating = (nodeObjects) => {
  nodeObjects.forEach(nodeObject => {
    if (nodeObject) {
      gsap.killTweensOf(nodeObject.position);
      gsap.killTweensOf(nodeObject.rotation);
      gsap.killTweensOf(nodeObject.scale);
    }
  });
};

export default {
  startFloating,
  startAllFloating,
  stopFloating,
  addRotation,
  addPulse,
  cleanupFloating,
};
