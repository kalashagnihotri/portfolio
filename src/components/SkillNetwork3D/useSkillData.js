/**
 * useSkillData Hook
 * 
 * Fetches skills from Firestore and transforms them into graph data
 * for react-force-graph-3d.
 * 
 * Returns:
 * - nodes: Array of skill nodes + central "Kalash" node
 * - links: Array of connections from Kalash to each skill
 */

import { useMemo } from 'react';
import { useSkills } from '@/lib/react-query/hooks';

/**
 * Hook to fetch and transform skills into graph data
 */
export const useSkillData = () => {
  // Use the existing useSkills hook from lib
  const { data: skills = [], isLoading, error } = useSkills();

  // Debug logging
  console.log('[SkillNetwork3D] useSkillData:', { 
    skillsCount: skills?.length, 
    isLoading, 
    error: error?.message 
  });

  // Transform skills into graph data structure
  const graphData = useMemo(() => {
    console.log('[SkillNetwork3D] Transforming skills:', skills?.length);
    
    // TEMPORARY: Fallback test data if no skills loaded
    if (!skills || skills.length === 0) {
      console.warn('[SkillNetwork3D] No skills data - using fallback test data');
      
      // Galaxy-themed spherical distribution
      const nodes = [
        { id: 'Kalash', name: 'Kalash', val: 12, color: '#ffd700', type: 'central', icon: '👨‍💻', fx: 0, fy: 0, fz: 0 },
        { id: 'react', name: 'React', val: 5, color: '#00ffff', type: 'skill', category: 'Frontend', proficiency: 95, icon: '⚛️', description: 'React 18+ with hooks and modern patterns' },
        { id: 'typescript', name: 'TypeScript', val: 4.5, color: '#00d4ff', type: 'skill', category: 'Frontend', proficiency: 90, icon: '📘', description: 'Type-safe development' },
        { id: 'nodejs', name: 'Node.js', val: 5, color: '#9b59b6', type: 'skill', category: 'Backend', proficiency: 87, icon: '🟢', description: 'REST APIs and microservices' },
        { id: 'firebase', name: 'Firebase', val: 4, color: '#e74c3c', type: 'skill', category: 'Backend', proficiency: 82, icon: '🔥', description: 'Firestore, Auth, Cloud Functions' },
        { id: 'tailwind', name: 'TailwindCSS', val: 4.6, color: '#06b6d4', type: 'skill', category: 'Frontend', proficiency: 92, icon: '🎨', description: 'Utility-first CSS framework' },
        { id: 'gsap', name: 'GSAP', val: 4.25, color: '#88ce02', type: 'skill', category: 'Frontend', proficiency: 85, icon: '✨', description: 'Advanced web animations' },
        { id: 'threejs', name: 'Three.js', val: 3.75, color: '#049ef4', type: 'skill', category: 'Frontend', proficiency: 75, icon: '🎮', description: '3D graphics and WebGL' },
      ];
      
      // Position nodes in spherical galaxy arrangement
      const radius = 80; // Orbit radius from center
      nodes.forEach((node, i) => {
        if (node.type !== 'central') {
          const angle = (i / (nodes.length - 1)) * Math.PI * 2;
          const elevation = (Math.random() - 0.5) * Math.PI * 0.8;
          
          node.fx = Math.cos(angle) * Math.cos(elevation) * radius;
          node.fy = Math.sin(elevation) * radius;
          node.fz = Math.sin(angle) * Math.cos(elevation) * radius;
        }
      });
      
      // Create orbital links between nearby nodes (galaxy web)
      const links = [];
      nodes.forEach((source, i) => {
        if (source.type === 'central') {
          // Central node connects to all
          nodes.forEach(target => {
            if (target.type !== 'central') {
              links.push({
                source: source.id,
                target: target.id,
                color: 'rgba(100, 200, 255, 0.15)',
                value: 1
              });
            }
          });
        } else {
          // Skills connect to nearby skills (creating galaxy web)
          nodes.forEach((target, j) => {
            if (j > i && target.type !== 'central') {
              const dx = source.fx - target.fx;
              const dy = source.fy - target.fy;
              const dz = source.fz - target.fz;
              const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
              
              // Connect if close enough (creates web structure)
              if (distance < radius * 1.2) {
                links.push({
                  source: source.id,
                  target: target.id,
                  color: 'rgba(100, 200, 255, 0.1)',
                  value: 0.5
                });
              }
            }
          });
        }
      });
      
      return { nodes, links };
    }

    // Central node at origin (galaxy core)
    const centralNode = {
      id: 'Kalash',
      name: 'Kalash',
      val: 12,
      color: '#ffd700', // Gold galaxy core
      type: 'central',
      icon: '👨‍💻',
      fx: 0, // Fixed at center
      fy: 0,
      fz: 0,
    };

    // Skill nodes in spherical distribution
    const skillNodes = skills.map((skill, index) => ({
      id: skill.id,
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency,
      icon: skill.icon,
      description: skill.description,
      val: 3 + (skill.proficiency / 100) * 3, // Size based on proficiency
      color: getCategoryColor(skill.category),
      type: 'skill',
    }));

    // Position skills in spherical galaxy arrangement
    const orbitRadius = 80;
    skillNodes.forEach((node, i) => {
      const total = skillNodes.length;
      
      // Fibonacci sphere distribution for even spacing
      const phi = Math.acos(1 - 2 * (i + 0.5) / total);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      
      node.fx = orbitRadius * Math.sin(phi) * Math.cos(theta);
      node.fy = orbitRadius * Math.sin(phi) * Math.sin(theta);
      node.fz = orbitRadius * Math.cos(phi);
    });

    // All nodes
    const nodes = [centralNode, ...skillNodes];

    // Create galaxy web structure
    const links = [];
    
    // Central node to all skills (galaxy core connections)
    skillNodes.forEach(skill => {
      links.push({
        source: 'Kalash',
        target: skill.id,
        color: 'rgba(100, 200, 255, 0.15)',
        value: 1,
      });
    });
    
    // Connect nearby skills to create web (galaxy arms)
    skillNodes.forEach((source, i) => {
      skillNodes.forEach((target, j) => {
        if (j > i) {
          const dx = source.fx - target.fx;
          const dy = source.fy - target.fy;
          const dz = source.fz - target.fz;
          const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
          
          // Connect if within galaxy arm distance
          if (distance < orbitRadius * 1.0) {
            links.push({
              source: source.id,
              target: target.id,
              color: 'rgba(100, 200, 255, 0.08)',
              value: 0.3,
            });
          }
        }
      });
    });

    return { nodes, links };
  }, [skills]);

  return {
    graphData,
    skills,
    isLoading,
    error,
  };
};

/**
 * Get galaxy-themed color based on skill category
 */
const getCategoryColor = (category) => {
  const categoryLower = category?.toLowerCase() || '';
  
  // Galaxy-inspired color palette
  const colorMap = {
    frontend: '#00d4ff',     // Bright cyan (nebula blue)
    'front-end': '#00d4ff',
    backend: '#9b59b6',      // Purple (cosmic purple)
    'back-end': '#9b59b6',
    database: '#2ecc71',     // Green (aurora green)
    tools: '#e67e22',        // Orange (stellar orange)
    devops: '#e74c3c',       // Red (red giant)
    design: '#f39c12',       // Yellow (solar yellow)
    mobile: '#3498db',       // Blue (galaxy blue)
    other: '#8e44ad',        // Violet (cosmic violet)
  };

  return colorMap[categoryLower] || '#00d4ff';
};

export default useSkillData;
