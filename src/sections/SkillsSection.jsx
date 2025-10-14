/**
 * SkillsSection Component
 * 
 * Interactive Skills Galaxy showcasing technical expertise
 * Features dynamic Firestore content, GSAP animations, and responsive design
 * Displays skills in circular orbit layout with category-based grouping
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useFetchCollection } from '../hooks/useFetchCollection';
import { COLLECTIONS } from '../firebase/config';
import { Section, Container } from '../components/Layout';
import { Loader } from '../components/index';
import SkillNode from '../components/SkillNode';
import SkillTooltip from '../components/SkillTooltip';
import BackgroundGrid from '../components/BackgroundGrid';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

/**
 * Skills Section with Interactive Galaxy Layout
 * @param {string} className - Additional CSS classes
 */
const SkillsSection = ({ className = '' }) => {
  const { isDark } = useTheme();
  const sectionRef = useRef(null);
  const galaxyRef = useRef(null);
  const skillNodesRef = useRef([]);
  const [animationsComplete, setAnimationsComplete] = useState(false);
  const [hoveredSkill, setHoveredSkill] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Fetch skills data from Firestore
  const { 
    data: skillsData, 
    loading, 
    error 
  } = useFetchCollection(COLLECTIONS.SKILLS);

  // Category color mapping
  const categoryColors = {
    'Frontend': isDark ? '#00ffff' : '#0ea5e9', // neon-cyan / sky-500
    'Backend': isDark ? '#9b59b6' : '#8b5cf6', // electric-purple / violet-500
    'Database': isDark ? '#00ff88' : '#10b981', // emerald-500
    'Tools': isDark ? '#ff8800' : '#f59e0b', // amber-500
    'Animation': isDark ? '#ff00ff' : '#ec4899', // fuchsia-500
    '3D / Visualization': isDark ? '#ff00ff' : '#ec4899', // fuchsia-500
    'Programming Language': isDark ? '#ffff00' : '#eab308', // yellow-500
    'Default': isDark ? '#ffffff' : '#374151' // white / gray-700
  };

  // Fallback skills (for development/testing)
  const fallbackSkills = [
    { name: 'React', category: 'Frontend', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
    { name: 'Node.js', category: 'Backend', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
    { name: 'MongoDB', category: 'Database', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg' },
    { name: 'JavaScript', category: 'Programming Language', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg' },
    { name: 'GSAP', category: 'Animation', icon: 'https://greensock.com/uploads/monthly_2020_03/tweenmax.png.cf27b5268ea41509be9e4af3ddea850c.png' }
  ];

  // Process and categorize skills
  const processedSkills = useMemo(() => {
    const skills = skillsData?.length ? skillsData : (error ? fallbackSkills : []);
    
    // Group skills by category
    const grouped = skills.reduce((acc, skill) => {
      const category = skill.category || 'Other';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push({
        ...skill,
        color: categoryColors[category] || categoryColors.Default,
        id: `${skill.name}-${category}`.replace(/\s+/g, '-').toLowerCase()
      });
      return acc;
    }, {});

    return grouped;
  }, [skillsData, error, isDark]);

  // Generate orbital positions for skills
  const skillPositions = useMemo(() => {
    const positions = [];
    const categories = Object.keys(processedSkills);
    const centerX = 50; // Center percentage
    const centerY = 50;
    
    categories.forEach((category, categoryIndex) => {
      const categorySkills = processedSkills[category];
      const orbitRadius = 25 + (categoryIndex * 8); // Different orbit layers
      const skillsInCategory = categorySkills.length;
      
      categorySkills.forEach((skill, skillIndex) => {
        const angle = (skillIndex / skillsInCategory) * 2 * Math.PI + (categoryIndex * 0.5);
        const x = centerX + orbitRadius * Math.cos(angle);
        const y = centerY + orbitRadius * Math.sin(angle);
        
        positions.push({
          ...skill,
          category,
          x: Math.max(10, Math.min(90, x)), // Keep within bounds
          y: Math.max(10, Math.min(90, y)),
          angle,
          orbitRadius,
          categoryIndex
        });
      });
    });

    return positions;
  }, [processedSkills]);

  // Mouse move handler for parallax effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!galaxyRef.current) return;
      
      const rect = galaxyRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      
      setMousePosition({ x, y });
    };

    const galaxy = galaxyRef.current;
    if (galaxy) {
      galaxy.addEventListener('mousemove', handleMouseMove);
      return () => galaxy.removeEventListener('mousemove', handleMouseMove);
    }
  }, []);

  // GSAP Animations
  useEffect(() => {
    if (!sectionRef.current || skillPositions.length === 0) return;

    const ctx = gsap.context(() => {
      // Set initial states
      gsap.set(skillNodesRef.current, {
        opacity: 0,
        scale: 0,
        rotation: 180
      });

      // Section scroll animation
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          end: "bottom 20%",
          onEnter: () => {
            // Animate skills in with stagger
            gsap.to(skillNodesRef.current, {
              opacity: 1,
              scale: 1,
              rotation: 0,
              duration: 0.8,
              stagger: {
                amount: 1.2,
                from: "center",
                ease: "power2.out"
              },
              ease: "back.out(1.7)",
              onComplete: () => setAnimationsComplete(true)
            });
          },
          onLeave: () => {
            // Reverse animation when scrolling past
            gsap.to(skillNodesRef.current, {
              opacity: 0,
              scale: 0.8,
              duration: 0.5,
              stagger: {
                amount: 0.3,
                from: "edges"
              },
              ease: "power2.in"
            });
            setAnimationsComplete(false);
          },
          onEnterBack: () => {
            // Re-animate when scrolling back
            gsap.to(skillNodesRef.current, {
              opacity: 1,
              scale: 1,
              rotation: 0,
              duration: 0.6,
              stagger: {
                amount: 0.8,
                from: "center"
              },
              ease: "back.out(1.7)"
            });
            setAnimationsComplete(true);
          },
          onLeaveBack: () => {
            // Animate out when scrolling back up
            gsap.to(skillNodesRef.current, {
              opacity: 0,
              scale: 0,
              rotation: -180,
              duration: 0.4,
              stagger: {
                amount: 0.2,
                from: "end"
              }
            });
            setAnimationsComplete(false);
          }
        }
      });

    }, sectionRef);

    return () => ctx.revert();
  }, [skillPositions.length]);

  // Handle skill hover
  const handleSkillHover = (skill, event) => {
    if (!animationsComplete) return;
    
    setHoveredSkill(skill);
    
    // Scale animation on hover
    const skillElement = event.currentTarget;
    gsap.to(skillElement, {
      scale: 1.2,
      duration: 0.3,
      ease: "back.out(1.7)"
    });
  };

  const handleSkillLeave = (event) => {
    setHoveredSkill(null);
    
    // Reset scale
    const skillElement = event.currentTarget;
    gsap.to(skillElement, {
      scale: 1,
      duration: 0.3,
      ease: "power2.out"
    });
  };

  // Loading state
  if (loading) {
    return (
      <Section 
        id="skills"
        className={`relative overflow-hidden min-h-screen flex items-center justify-center ${className}`}
      >
        <Container>
          <div className="text-center">
            <Loader variant="spinner" size="lg" text="Loading Tech Stack..." />
          </div>
        </Container>
      </Section>
    );
  }

  return (
    <Section 
      ref={sectionRef}
      id="skills"
      className={`
        relative overflow-hidden min-h-screen
        ${isDark 
          ? 'bg-gradient-to-br from-gray-900 via-purple-900/10 to-cyan-900/5' 
          : 'bg-gradient-to-br from-gray-50 via-purple-50/20 to-cyan-50/10'
        }
        ${className}
      `}
    >
      {/* Background Grid */}
      <BackgroundGrid mousePosition={mousePosition} />

      <Container className="relative z-10 py-20 md:py-32">
        {/* Section Header */}
        <div className="text-center mb-16 md:mb-24">
          <h2 className={`
            text-4xl md:text-5xl lg:text-6xl font-bold uppercase tracking-wide mb-4
            ${isDark 
              ? 'bg-gradient-to-r from-neon-cyan to-electric-purple bg-clip-text text-transparent' 
              : 'bg-gradient-to-r from-sky-500 to-violet-500 bg-clip-text text-transparent'
            }
          `}>
            Tech Stack
          </h2>
          <p className={`
            text-lg md:text-xl
            ${isDark ? 'text-gray-300' : 'text-gray-600'}
          `}>
            Tools I use to build magic ✨
          </p>
        </div>

        {/* Skills Galaxy */}
        <div 
          ref={galaxyRef}
          className="relative w-full h-[70vh] md:h-[80vh] max-w-6xl mx-auto"
        >
          {/* Central Kalash Node */}
          <div className={`
            absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2
            w-20 h-20 md:w-24 md:h-24 rounded-full
            ${isDark 
              ? 'bg-gradient-to-br from-neon-cyan to-electric-purple' 
              : 'bg-gradient-to-br from-sky-500 to-violet-500'
            }
            flex items-center justify-center
            shadow-lg ${isDark ? 'shadow-neon-cyan/50' : 'shadow-sky-500/30'}
            animate-pulse
          `}>
            <span className="text-white font-bold text-lg md:text-xl">K</span>
          </div>

          {/* Skill Nodes */}
          {skillPositions.map((skill, index) => (
            <SkillNode
              key={skill.id}
              ref={(el) => (skillNodesRef.current[index] = el)}
              skill={skill}
              position={{ x: skill.x, y: skill.y }}
              onHover={(e) => handleSkillHover(skill, e)}
              onLeave={handleSkillLeave}
              mousePosition={mousePosition}
            />
          ))}

          {/* Connection Lines (SVG Overlay) */}
          <svg 
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 1 }}
          >
            {skillPositions.map((skill, index) => (
              <line
                key={`line-${skill.id}`}
                x1="50%"
                y1="50%"
                x2={`${skill.x}%`}
                y2={`${skill.y}%`}
                stroke={skill.color}
                strokeWidth="1"
                opacity="0.2"
                className={`transition-opacity duration-300 ${
                  hoveredSkill?.id === skill.id ? 'opacity-60' : ''
                }`}
              />
            ))}
          </svg>

          {/* Tooltip */}
          {hoveredSkill && (
            <SkillTooltip skill={hoveredSkill} />
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="mt-8 text-center">
            <p className="text-yellow-600 dark:text-yellow-400 text-sm">
              ⚠️ Using fallback skills data. Firestore connection: {error.message}
            </p>
          </div>
        )}
      </Container>
    </Section>
  );
};

export default React.memo(SkillsSection);
