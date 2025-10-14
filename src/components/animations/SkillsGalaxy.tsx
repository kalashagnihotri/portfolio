/**
 * SkillsGalaxy Component
 * 
 * Dynamic orbital skill icons with hover effects and interactive positioning
 * Features category filtering, zoom interactions, and responsive design
 * Based on detailed_animations.md specifications
 */

import { useEffect, useRef, useState, useMemo } from 'react';
import gsap from 'gsap';
import { 
  ANIMATION_CONFIG, 
  createGsapContext, 
  getAnimationDuration, 
  createProximityEffect
} from '../../lib/gsap/core';

interface Skill {
  id: string;
  name: string;
  category: string;
  proficiency: number; // 1-10 scale
  icon?: string;
  color?: string;
  description?: string;
}

interface SkillsGalaxyProps {
  /**
   * Array of skills from Firestore
   */
  skills: Skill[];
  
  /**
   * Galaxy center container ref
   */
  containerRef?: React.RefObject<HTMLDivElement>;
  
  /**
   * Enable orbital motion
   */
  orbitalMotion?: boolean;
  
  /**
   * Enable mouse interaction effects
   */
  interactive?: boolean;
  
  /**
   * Filter by skill category
   */
  activeCategory?: string | null;
  
  /**
   * Galaxy size (radius)
   */
  galaxySize?: number;
  
  /**
   * Animation speed multiplier
   */
  speed?: number;
  
  /**
   * On skill select callback
   */
  onSkillSelect?: (skill: Skill) => void;
  
  /**
   * On category filter change
   */
  onCategoryChange?: (category: string | null) => void;
  
  /**
   * Custom CSS classes
   */
  className?: string;
}

interface SkillOrbit {
  skill: Skill;
  radius: number;
  angle: number;
  speed: number;
  element: HTMLDivElement | null;
  timeline: gsap.core.Timeline | null;
}

const SKILL_COLORS = {
  'Frontend': '#00FFFF',      // Cyan
  'Backend': '#FF00FF',       // Magenta  
  'Database': '#FFFF00',      // Yellow
  'DevOps': '#FF4500',        // Orange Red
  'Mobile': '#32CD32',        // Lime Green
  'Design': '#FF1493',        // Deep Pink
  'Tools': '#00CED1',         // Dark Turquoise
  'Languages': '#9370DB',     // Medium Purple
  'Framework': '#FFD700',     // Gold
  'Other': '#87CEEB'          // Sky Blue
};

export const SkillsGalaxy: React.FC<SkillsGalaxyProps> = ({
  skills,
  containerRef,
  orbitalMotion = true,
  interactive = true,
  activeCategory = null,
  galaxySize = 300,
  speed = 1,
  onSkillSelect,
  onCategoryChange,
  className = ''
}) => {
  const galaxyRef = useRef<HTMLDivElement>(null);
  const skillRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const orbitRef = useRef<Map<string, SkillOrbit>>(new Map());
  const cleanupRef = useRef<(() => void) | null>(null);
  const masterTimelineRef = useRef<gsap.core.Timeline | null>(null);
  
  const [, setHoveredSkill] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Filter skills by active category
  const filteredSkills = useMemo(() => {
    if (!activeCategory) return skills;
    return skills.filter(skill => skill.category === activeCategory);
  }, [skills, activeCategory]);

  // Get unique categories for filtering
  const categories = useMemo(() => {
    return Array.from(new Set(skills.map(skill => skill.category)));
  }, [skills]);

  // Calculate orbital positions for skills
  const calculateOrbitalPositions = useMemo(() => {
    const positions: SkillOrbit[] = [];
    
    filteredSkills.forEach((skill) => {
      // Create orbit layers based on proficiency
      const proficiencyLayer = Math.ceil(skill.proficiency / 3); // 1-3 layers
      const layerRadius = (galaxySize / 3) * proficiencyLayer;
      
      // Calculate angle for even distribution in layer
      const skillsInLayer = filteredSkills.filter(s => 
        Math.ceil(s.proficiency / 3) === proficiencyLayer
      ).length;
      const skillIndexInLayer = filteredSkills.filter(s => 
        Math.ceil(s.proficiency / 3) === proficiencyLayer
      ).indexOf(skill);
      
      const angle = (skillIndexInLayer / skillsInLayer) * Math.PI * 2;
      const orbitalSpeed = (0.5 + Math.random() * 0.5) * speed;
      
      positions.push({
        skill,
        radius: layerRadius,
        angle,
        speed: orbitalSpeed,
        element: null,
        timeline: null
      });
    });
    
    return positions;
  }, [filteredSkills, galaxySize, speed]);

  // Initialize galaxy positioning
  useEffect(() => {
    if (!galaxyRef.current || calculateOrbitalPositions.length === 0) return;

    const cleanup = createGsapContext(() => {
      // Clear existing orbits
      orbitRef.current.clear();
      
      // Set up new orbital positions
      calculateOrbitalPositions.forEach((orbit) => {
        const skillElement = skillRefs.current.get(orbit.skill.id);
        if (skillElement) {
          orbit.element = skillElement;
          orbitRef.current.set(orbit.skill.id, orbit);
          
          // Initial positioning
          const x = Math.cos(orbit.angle) * orbit.radius;
          const y = Math.sin(orbit.angle) * orbit.radius;
          
          gsap.set(skillElement, {
            x,
            y,
            scale: 0.8 + (orbit.skill.proficiency / 10) * 0.4, // Size based on proficiency
            transformOrigin: 'center center'
          });
        }
      });
      
      setIsInitialized(true);
    });

    cleanupRef.current = cleanup;
    return cleanup;
  }, [calculateOrbitalPositions]);

  // Start orbital motion animation
  useEffect(() => {
    if (!orbitalMotion || !isInitialized || orbitRef.current.size === 0) return;

    const cleanup = createGsapContext(() => {
      masterTimelineRef.current = gsap.timeline({ repeat: -1 });
      
      orbitRef.current.forEach((orbit) => {
        if (!orbit.element) return;
        
        // Create individual orbital timeline
        const orbitalTimeline = gsap.timeline({ repeat: -1 });
        
        orbitalTimeline.to(orbit.element, {
          rotation: 360,
          duration: getAnimationDuration(ANIMATION_CONFIG.durations.orbit / orbit.speed),
          ease: ANIMATION_CONFIG.eases.linear,
          transformOrigin: `${-Math.cos(orbit.angle) * orbit.radius}px ${-Math.sin(orbit.angle) * orbit.radius}px`
        });
        
        orbit.timeline = orbitalTimeline;
        masterTimelineRef.current?.add(orbitalTimeline, 0);
      });
    });

    return cleanup;
  }, [orbitalMotion, isInitialized]);

  // Handle mouse proximity effects
  useEffect(() => {
    if (!interactive || !isInitialized) return;
    
    const skillElements = Array.from(skillRefs.current.values());
    if (skillElements.length === 0) return;

    const proximityCleanup = createProximityEffect(
      skillElements,
      80, // maxDistance
      1.3 // maxScale
    );

    return proximityCleanup;
  }, [interactive, isInitialized, filteredSkills]);

  // Handle skill selection
  const handleSkillClick = (skill: Skill) => {
    setSelectedSkill(skill.id);
    
    if (onSkillSelect) {
      onSkillSelect(skill);
    }

    // Animate selection
    const skillElement = skillRefs.current.get(skill.id);
    if (skillElement) {
      gsap.to(skillElement, {
        scale: 1.5,
        rotation: '+=360',
        duration: getAnimationDuration(ANIMATION_CONFIG.durations.entrance),
        ease: ANIMATION_CONFIG.eases.pop,
        yoyo: true,
        repeat: 1
      });
    }
  };

  // Handle skill hover
  const handleSkillHover = (skillId: string | null) => {
    setHoveredSkill(skillId);
    
    if (skillId) {
      const skillElement = skillRefs.current.get(skillId);
      if (skillElement) {
        gsap.to(skillElement, {
          scale: 1.2,
          duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
          ease: ANIMATION_CONFIG.eases.pop
        });
      }
    } else {
      // Reset all hover states
      skillRefs.current.forEach((element, id) => {
        if (id !== selectedSkill) {
          const orbit = orbitRef.current.get(id);
          if (orbit) {
            gsap.to(element, {
              scale: 0.8 + (orbit.skill.proficiency / 10) * 0.4,
              duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
              ease: ANIMATION_CONFIG.eases.smooth
            });
          }
        }
      });
    }
  };

  // Category filter component
  const CategoryFilter = () => (
    <div className="flex flex-wrap justify-center gap-2 mb-8">
      <button
        onClick={() => onCategoryChange?.(null)}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
          !activeCategory
            ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/50'
            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
        }`}
      >
        All Skills
      </button>
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onCategoryChange?.(category)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
            activeCategory === category
              ? 'text-white shadow-lg'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
          style={{
            backgroundColor: activeCategory === category ? SKILL_COLORS[category as keyof typeof SKILL_COLORS] || SKILL_COLORS.Other : undefined,
            boxShadow: activeCategory === category ? `0 10px 25px ${SKILL_COLORS[category as keyof typeof SKILL_COLORS] || SKILL_COLORS.Other}50` : undefined
          }}
        >
          {category}
        </button>
      ))}
    </div>
  );

  // Individual skill card component
  const SkillCard = ({ skill }: { skill: Skill }) => {
    const skillColor = SKILL_COLORS[skill.category as keyof typeof SKILL_COLORS] || SKILL_COLORS.Other;
    
    return (
      <div
        ref={(el) => {
          if (el) skillRefs.current.set(skill.id, el);
        }}
        onClick={() => handleSkillClick(skill)}
        onMouseEnter={() => handleSkillHover(skill.id)}
        onMouseLeave={() => handleSkillHover(null)}
        className="absolute cursor-pointer group"
        style={{
          transform: 'translate(-50%, -50%)'
        }}
      >
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-sm border-2 transition-all duration-300 backdrop-blur-sm"
          style={{
            backgroundColor: `${skillColor}20`,
            borderColor: skillColor,
            boxShadow: `0 0 20px ${skillColor}40`
          }}
        >
          {skill.icon ? (
            <img src={skill.icon} alt={skill.name} className="w-8 h-8" />
          ) : (
            <span className="text-xs">{skill.name.substring(0, 3).toUpperCase()}</span>
          )}
        </div>
        
        {/* Skill tooltip */}
        <div
          className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-10"
          style={{
            boxShadow: `0 4px 15px ${skillColor}30`
          }}
        >
          <div className="font-semibold">{skill.name}</div>
          <div className="text-xs text-gray-400">{skill.category}</div>
          <div className="flex items-center mt-1">
            {Array.from({ length: 10 }, (_, i) => (
              <div
                key={i}
                className={`w-2 h-1 rounded-full mr-1 ${
                  i < skill.proficiency ? 'bg-current' : 'bg-gray-600'
                }`}
                style={{ color: skillColor }}
              />
            ))}
          </div>
          {/* Tooltip arrow */}
          <div
            className="absolute bottom-full left-1/2 transform -translate-x-1/2 w-0 h-0"
            style={{
              borderLeft: '6px solid transparent',
              borderRight: '6px solid transparent',
              borderBottom: '6px solid #1f2937'
            }}
          />
        </div>
      </div>
    );
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
      if (masterTimelineRef.current) {
        masterTimelineRef.current.kill();
      }
      orbitRef.current.forEach((orbit) => {
        if (orbit.timeline) {
          orbit.timeline.kill();
        }
      });
    };
  }, []);

  return (
    <div className={`w-full max-w-4xl mx-auto ${className}`}>
      {/* Category Filter */}
      <CategoryFilter />
      
      {/* Skills Galaxy Container */}
      <div
        ref={containerRef || galaxyRef}
        className="relative mx-auto"
        style={{
          width: galaxySize * 2,
          height: galaxySize * 2
        }}
      >
        {/* Central Hub */}
        <div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-lg"
          style={{
            boxShadow: '0 0 30px rgba(34, 211, 238, 0.6)'
          }}
        >
          <span className="text-sm">SKILLS</span>
        </div>
        
        {/* Orbit Rings (Visual Guide) */}
        {[1, 2, 3].map((ring) => (
          <div
            key={ring}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 border border-gray-700/30 rounded-full pointer-events-none"
            style={{
              width: (galaxySize / 3) * ring * 2,
              height: (galaxySize / 3) * ring * 2
            }}
          />
        ))}
        
        {/* Skill Cards */}
        {filteredSkills.map((skill) => (
          <SkillCard key={skill.id} skill={skill} />
        ))}
      </div>
      
      {/* Skills Count */}
      <div className="text-center mt-6 text-gray-400">
        Showing {filteredSkills.length} of {skills.length} skills
        {activeCategory && ` in ${activeCategory}`}
      </div>
    </div>
  );
};

export default SkillsGalaxy;