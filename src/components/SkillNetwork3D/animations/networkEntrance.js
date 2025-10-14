/**
 * Network Entrance Animation
 * 
 * GSAP timeline for animating the initial entrance of the skill network.
 * Nodes scale from 0 to full size with bounce effect.
 * Links fade in from transparent to visible.
 */

import gsap from 'gsap';

/**
 * Animate network entrance
 * 
 * @param {Object} graphRef - Reference to the ForceGraph3D instance
 * @param {Array} nodes - Array of graph nodes
 * @param {Array} links - Array of graph links
 * @returns {gsap.core.Timeline} GSAP timeline instance
 */
export const animateNetworkEntrance = (graphRef, nodes, links) => {
  if (!graphRef.current) return null;

  const timeline = gsap.timeline({
    defaults: {
      ease: 'power3.out',
    },
  });

  // Get all node objects from the graph
  const nodeObjects = nodes.map(node => {
    const obj = graphRef.current.scene().getObjectByName(node.id);
    if (obj) {
      // Store original scale
      obj.userData.originalScale = { ...obj.scale };
      // Start from scale 0
      obj.scale.set(0, 0, 0);
    }
    return obj;
  }).filter(Boolean);

  // Animate nodes entrance with stagger
  if (nodeObjects.length > 0) {
    timeline.to(nodeObjects.map(obj => obj.scale), {
      x: (i) => nodeObjects[i].userData.originalScale.x || 1,
      y: (i) => nodeObjects[i].userData.originalScale.y || 1,
      z: (i) => nodeObjects[i].userData.originalScale.z || 1,
      duration: 1.2,
      stagger: {
        each: 0.08,
        from: 'start',
      },
      ease: 'back.out(1.7)', // Bounce effect
    }, 0);
  }

  // Animate link opacity
  const scene = graphRef.current.scene();
  const linkObjects = [];
  
  scene.traverse((child) => {
    if (child.isLine) {
      child.material.opacity = 0;
      linkObjects.push(child);
    }
  });

  if (linkObjects.length > 0) {
    timeline.to(linkObjects.map(obj => obj.material), {
      opacity: 0.4,
      duration: 1.0,
      stagger: 0.05,
      ease: 'power2.out',
    }, 0.3); // Start slightly after nodes
  }

  return timeline;
};

/**
 * Animate specific node entrance (for delayed loading)
 */
export const animateNodeEntrance = (nodeObject, delay = 0) => {
  if (!nodeObject) return null;

  // Store original scale
  const originalScale = { ...nodeObject.scale };
  nodeObject.scale.set(0, 0, 0);

  return gsap.to(nodeObject.scale, {
    x: originalScale.x || 1,
    y: originalScale.y || 1,
    z: originalScale.z || 1,
    duration: 1.2,
    delay,
    ease: 'back.out(1.7)',
  });
};

/**
 * Restart the entrance animation
 */
export const restartEntranceAnimation = (graphRef, nodes) => {
  if (!graphRef.current) return;

  const nodeObjects = nodes.map(node => 
    graphRef.current.scene().getObjectByName(node.id)
  ).filter(Boolean);

  nodeObjects.forEach(obj => {
    obj.scale.set(0, 0, 0);
  });

  return animateNetworkEntrance(graphRef, nodes, []);
};

export default {
  animateNetworkEntrance,
  animateNodeEntrance,
  restartEntranceAnimation,
};
