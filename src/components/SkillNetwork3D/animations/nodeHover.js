/**
 * Node Hover Animation
 * 
 * GSAP-powered hover effects for skill nodes.
 * Scales up the node, increases emissive intensity, and brightens connections.
 */

import gsap from 'gsap';

/**
 * Animate node on hover enter
 * 
 * @param {THREE.Object3D} nodeObject - The Three.js node object
 * @param {Object} node - The node data
 * @param {Object} graphRef - Reference to ForceGraph3D instance
 */
export const onNodeHoverEnter = (nodeObject, node, graphRef) => {
  if (!nodeObject) return;

  // Store original values if not already stored
  if (!nodeObject.userData.originalScale) {
    nodeObject.userData.originalScale = { ...nodeObject.scale };
  }

  // Scale up the node
  gsap.to(nodeObject.scale, {
    x: nodeObject.userData.originalScale.x * 1.3,
    y: nodeObject.userData.originalScale.y * 1.3,
    z: nodeObject.userData.originalScale.z * 1.3,
    duration: 0.3,
    ease: 'power2.out',
  });

  // Increase emissive intensity if material supports it
  if (nodeObject.material && nodeObject.material.emissiveIntensity !== undefined) {
    gsap.to(nodeObject.material, {
      emissiveIntensity: 1.2,
      duration: 0.3,
      ease: 'power2.out',
    });
  }

  // Brighten connected links
  if (graphRef.current) {
    const scene = graphRef.current.scene();
    scene.traverse((child) => {
      if (child.isLine && child.userData.link) {
        const link = child.userData.link;
        if (link.source.id === node.id || link.target.id === node.id) {
          gsap.to(child.material, {
            opacity: 0.8,
            duration: 0.3,
            ease: 'power2.out',
          });
        }
      }
    });
  }

  // Add cursor pointer style
  if (graphRef.current) {
    const renderer = graphRef.current.renderer();
    if (renderer && renderer.domElement) {
      renderer.domElement.style.cursor = 'pointer';
    }
  }
};

/**
 * Animate node on hover leave
 * 
 * @param {THREE.Object3D} nodeObject - The Three.js node object
 * @param {Object} node - The node data
 * @param {Object} graphRef - Reference to ForceGraph3D instance
 */
export const onNodeHoverLeave = (nodeObject, node, graphRef) => {
  if (!nodeObject) return;

  // Restore original scale
  if (nodeObject.userData.originalScale) {
    gsap.to(nodeObject.scale, {
      x: nodeObject.userData.originalScale.x,
      y: nodeObject.userData.originalScale.y,
      z: nodeObject.userData.originalScale.z,
      duration: 0.3,
      ease: 'power2.out',
    });
  }

  // Restore emissive intensity
  if (nodeObject.material && nodeObject.material.emissiveIntensity !== undefined) {
    const isCenter = node.type === 'central';
    gsap.to(nodeObject.material, {
      emissiveIntensity: isCenter ? 0.8 : 0.5,
      duration: 0.3,
      ease: 'power2.out',
    });
  }

  // Restore link opacity
  if (graphRef.current) {
    const scene = graphRef.current.scene();
    scene.traverse((child) => {
      if (child.isLine && child.userData.link) {
        const link = child.userData.link;
        if (link.source.id === node.id || link.target.id === node.id) {
          gsap.to(child.material, {
            opacity: 0.4,
            duration: 0.3,
            ease: 'power2.out',
          });
        }
      }
    });
  }

  // Restore cursor
  if (graphRef.current) {
    const renderer = graphRef.current.renderer();
    if (renderer && renderer.domElement) {
      renderer.domElement.style.cursor = 'default';
    }
  }
};

/**
 * Pulse animation on node click
 * 
 * @param {THREE.Object3D} nodeObject - The Three.js node object
 */
export const onNodeClick = (nodeObject) => {
  if (!nodeObject) return;

  const originalScale = nodeObject.userData.originalScale || nodeObject.scale;

  // Quick pulse effect
  const timeline = gsap.timeline();
  
  timeline
    .to(nodeObject.scale, {
      x: originalScale.x * 1.5,
      y: originalScale.y * 1.5,
      z: originalScale.z * 1.5,
      duration: 0.15,
      ease: 'power2.out',
    })
    .to(nodeObject.scale, {
      x: originalScale.x,
      y: originalScale.y,
      z: originalScale.z,
      duration: 0.3,
      ease: 'elastic.out(1, 0.5)',
    });

  return timeline;
};

export default {
  onNodeHoverEnter,
  onNodeHoverLeave,
  onNodeClick,
};
