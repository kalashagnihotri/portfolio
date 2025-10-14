/**
 * SkillsSection Component
 * 
 * Main Skills Section with circular orbital galaxy layout.
 * Features central hub with skill nodes arranged in category-based orbits.
 * 
 * Features:
 * - Circular orbit layout with central "Kalash" hub
 * - Category-grouped skill nodes with connections
 * - Firestore integration with fallback data
 * - Responsive (collapses to grid on mobile)
 * - GSAP scroll-triggered animations
 * - Interactive tooltips on hover/focus
 * - Lazy-loaded components for performance
 */

import React, { useRef, useState, Suspense, lazy, useEffect } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useSkills } from '@/lib/react-query';
import { useGsapScrollReveal } from '@/hooks/animations';
import { Loader } from '@/components/common/Loader';
import type { Skill } from '@/types';

// Lazy-loaded components
const SkillNode = lazy(() => import('./SkillNode'));
const SkillConnection = lazy(() => import('./SkillConnection'));
const SkillTooltip = lazy(() => import('./SkillTooltip'));
const BackgroundGrid = lazy(() => import('./BackgroundGrid'));

// Fallback skills data
const FALLBACK_SKILLS: Skill[] = [
  { id: '1', name: 'React', category: 'frontend', proficiency: 95 },
  { id: '2', name: 'TypeScript', category: 'frontend', proficiency: 90 },
  { id: '3', name: 'Node.js', category: 'backend', proficiency: 85 },
  { id: '4', name: 'Firebase', category: 'backend', proficiency: 80 },
  { id: '5', name: 'PostgreSQL', category: 'database', proficiency: 75 },
  { id: '6', name: 'MongoDB', category: 'database', proficiency: 80 },
  { id: '7', name: 'Git', category: 'tools', proficiency: 90 },
  { id: '8', name: 'Docker', category: 'tools', proficiency: 70 },
  { id: '9', name: 'GSAP', category: 'frontend', proficiency: 85 },
  { id: '10', name: 'Three.js', category: 'frontend', proficiency: 75 }
];

// Error fallback component
const ErrorFallback: React.FC<{ error: any; onRetry?: () => void }> = ({ onRetry }) => (
  <div className="text-center py-12">
    <p className="text-red-500 mb-4">Failed to load skills</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600"
      >
        Retry
      </button>
    )}
  </div>
);

export const SkillsSection: React.FC = () => {
  const { theme } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const [hoveredSkill, setHoveredSkill] = useState<Skill | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Fetch skills from Firestore
  const { data: skills, isLoading, error, refetch } = useSkills();
  const displaySkills = skills && skills.length > 0 ? skills : FALLBACK_SKILLS;

  // Debug logging
  useEffect(() => {
    console.log('Skills Section - Skills data:', displaySkills);
    console.log('Skills Section - Is Loading:', isLoading);
    console.log('Skills Section - Error:', error);
  }, [displaySkills, isLoading, error]);

  // Group skills by category
  const skillsByCategory = displaySkills.reduce((acc, skill) => {
    const category = skill.category || 'default';
    if (!acc[category]) acc[category] = [];
    acc[category].push(skill);
    return acc;
  }, {} as Record<string, Skill[]>);

  const categories = Object.keys(skillsByCategory);

  // Scroll reveal animation for section
  useGsapScrollReveal(sectionRef, {
    y: 40,
    start: 'top 70%',
    once: true
  });

  // Track mouse position for tooltip
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Calculate orbital positions for skills
  const calculateOrbitPosition = (
    categoryIndex: number,
    skillIndex: number,
    totalInCategory: number
  ): { x: number; y: number } => {
    // Orbit radius increases per category (20%, 35%, 50%, 65%)
    const baseRadius = 20 + categoryIndex * 15;
    
    // Angle distribution around circle
    const angleStep = (2 * Math.PI) / totalInCategory;
    const angle = skillIndex * angleStep - Math.PI / 2; // Start from top
    
    // Calculate position (percentage from center)
    const x = 50 + baseRadius * Math.cos(angle);
    const y = 50 + baseRadius * Math.sin(angle);
    
    return { x, y };
  };

  // Handle error state
  if (error) {
    return <ErrorFallback error={error} onRetry={refetch} />;
  }

  return (
    <section
      ref={sectionRef}
      id="skills"
      className={`
        relative min-h-screen
        flex flex-col items-center justify-center
        px-6 py-20
        ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}
        overflow-hidden
      `}
    >
      {/* Background Grid */}
      <Suspense fallback={null}>
        <BackgroundGrid animated density="medium" />
      </Suspense>

      {/* Section Header */}
      <div className="text-center mb-16 z-10">
        <h2 className="text-5xl md:text-6xl font-bold tracking-wide uppercase mb-4 bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
          Tech Stack
        </h2>
        <p className="text-lg md:text-xl opacity-80">
          Tools I use to build magic ✨
        </p>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="z-10">
          <Loader variant="neon" size="md" />
        </div>
      )}

      {/* Orbital Galaxy Layout (Desktop) */}
      {!isLoading && (
        <div className="hidden lg:block relative w-full max-w-5xl h-[800px] z-10">
          <Suspense fallback={<Loader variant="neon" />}>
            {/* Single SVG for all connections */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{ zIndex: 1 }}
            >
              <defs>
                {/* Glow filters for each category */}
                {categories.map(category => (
                  <filter key={`glow-${category}`} id={`glow-${category}`} x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                ))}
              </defs>
              
              {/* Render all connection lines */}
              {categories.map((category, catIndex) =>
                skillsByCategory[category].map((skill, skillIndex) => {
                  const position = calculateOrbitPosition(
                    catIndex,
                    skillIndex,
                    skillsByCategory[category].length
                  );
                  
                  return (
                    <SkillConnection
                      key={`conn-${skill.id || `${category}-${skillIndex}`}`}
                      from={{ x: 50, y: 50 }}
                      to={position}
                      category={category}
                      delay={catIndex * 0.1 + skillIndex * 0.05}
                      isActive={hoveredSkill?.id === skill.id}
                    />
                  );
                })
              )}
            </svg>

            {/* Central Hub - "Kalash" */}
            <div
              ref={hubRef}
              className={`
                absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                w-32 h-32 rounded-full
                flex items-center justify-center
                ${theme === 'dark'
                  ? 'bg-gradient-to-br from-cyan-500 to-purple-600 text-white'
                  : 'bg-gradient-to-br from-cyan-600 to-purple-700 text-white'
                }
                shadow-2xl
                font-bold text-2xl
                z-20
              `}
              style={{
                boxShadow: theme === 'dark'
                  ? '0 0 40px rgba(0, 255, 255, 0.5), 0 0 80px rgba(155, 89, 182, 0.3)'
                  : '0 0 30px rgba(0, 150, 150, 0.4), 0 0 60px rgba(100, 50, 130, 0.2)'
              }}
            >
              Kalash
            </div>

            {/* Skill Nodes */}
            {categories.map((category, catIndex) => (
              <React.Fragment key={category}>
                {skillsByCategory[category].map((skill, skillIndex) => {
                  const position = calculateOrbitPosition(
                    catIndex,
                    skillIndex,
                    skillsByCategory[category].length
                  );

                  return (
                    <SkillNode
                      key={skill.id || `${category}-${skillIndex}`}
                      skill={skill}
                      position={position}
                      size="medium"
                      showProficiency
                      onHover={setHoveredSkill}
                      index={catIndex * 10 + skillIndex}
                    />
                  );
                })}
              </React.Fragment>
            ))}

            {/* Tooltip */}
            <SkillTooltip
              skill={hoveredSkill}
              position={mousePosition}
              visible={!!hoveredSkill}
            />
          </Suspense>
        </div>
      )}

      {/* Mobile Fallback (Grid Layout) */}
      {!isLoading && (
        <div className="block lg:hidden mt-12 w-full max-w-2xl z-10">
          <div className="grid grid-cols-3 gap-4">
            <Suspense fallback={<Loader variant="neon" />}>
              {displaySkills.slice(0, 12).map((skill, index) => (
                <SkillNode
                  key={skill.id || index}
                  skill={skill}
                  size="small"
                  showProficiency={false}
                  onHover={setHoveredSkill}
                  index={index}
                />
              ))}
            </Suspense>
          </div>
        </div>
      )}
    </section>
  );
};

export default SkillsSection;
