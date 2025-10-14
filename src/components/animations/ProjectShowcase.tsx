/**
 * ProjectShowcase Component
 * 
 * Cinematic scroll-based project showcase with parallax effects and smooth transitions
 * Features image reveals, hover states, and dynamic project filtering
 * Based on detailed_animations.md specifications
 */

import { useEffect, useRef, useState, useMemo } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  ANIMATION_CONFIG, 
  createGsapContext, 
  getAnimationDuration
} from '../../lib/gsap/core';

interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  category: string;
  status: 'completed' | 'in-progress' | 'planning';
  image?: string;
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  createdAt: Date;
}

interface ProjectShowcaseProps {
  /**
   * Array of projects from Firestore
   */
  projects: Project[];
  
  /**
   * Current filter category
   */
  activeFilter?: string;
  
  /**
   * Enable parallax effects
   */
  parallaxEnabled?: boolean;
  
  /**
   * Enable cinematic scroll reveal
   */
  cinematicScroll?: boolean;
  
  /**
   * Projects per row
   */
  columns?: number;
  
  /**
   * On project select callback
   */
  onProjectSelect?: (project: Project) => void;
  
  /**
   * On filter change callback
   */
  onFilterChange?: (filter: string) => void;
  
  /**
   * Custom CSS classes
   */
  className?: string;
}

interface ProjectCardState {
  isVisible: boolean;
  isHovered: boolean;
  revealProgress: number;
}

const PROJECT_CATEGORIES = {
  'Web Application': '#00FFFF',
  'Mobile App': '#FF00FF', 
  'API/Backend': '#FFFF00',
  'Desktop App': '#FF4500',
  'Game': '#32CD32',
  'Tool/Utility': '#FF1493',
  'Website': '#00CED1',
  'Library/Package': '#9370DB',
  'All': '#87CEEB'
};

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({
  projects,
  activeFilter = 'All',
  parallaxEnabled = true,
  cinematicScroll = true,
  columns = 3,
  onProjectSelect,
  onFilterChange,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const projectRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const cleanupRef = useRef<(() => void) | null>(null);
  const scrollTimelineRef = useRef<gsap.core.Timeline | null>(null);
  
  const [, setCardStates] = useState<Map<string, ProjectCardState>>(new Map());
  const [, setSelectedProject] = useState<string | null>(null);

  // Filter projects by category
  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return projects;
    return projects.filter(project => project.category === activeFilter);
  }, [projects, activeFilter]);

  // Get unique categories for filtering
  const categories = useMemo(() => {
    const cats = Array.from(new Set(projects.map(project => project.category)));
    return ['All', ...cats];
  }, [projects]);

  // Sort projects (featured first, then by date)
  const sortedProjects = useMemo(() => {
    return [...filteredProjects].sort((a, b) => {
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [filteredProjects]);

  // Initialize card states
  useEffect(() => {
    const newCardStates = new Map<string, ProjectCardState>();
    sortedProjects.forEach(project => {
      newCardStates.set(project.id, {
        isVisible: false,
        isHovered: false,
        revealProgress: 0
      });
    });
    setCardStates(newCardStates);
  }, [sortedProjects]);

  // Setup cinematic scroll animations
  useEffect(() => {
    if (!cinematicScroll || !containerRef.current || sortedProjects.length === 0) return;

    const cleanup = createGsapContext(() => {
      scrollTimelineRef.current = gsap.timeline();

      // Animate project cards on scroll
      sortedProjects.forEach((project, index) => {
        const projectElement = projectRefs.current.get(project.id);
        if (!projectElement) return;

        // Initial state
        gsap.set(projectElement, {
          y: 100,
          opacity: 0,
          scale: 0.9,
          rotationX: 15
        });

        // Create scroll trigger for each project
        ScrollTrigger.create({
          trigger: projectElement,
          start: 'top 85%',
          end: 'bottom 15%',
          onEnter: () => {
            gsap.to(projectElement, {
              y: 0,
              opacity: 1,
              scale: 1,
              rotationX: 0,
              duration: getAnimationDuration(ANIMATION_CONFIG.durations.entrance),
              ease: ANIMATION_CONFIG.eases.entrance,
              delay: index * 0.1
            });
            
            setCardStates(prev => {
              const newStates = new Map(prev);
              const state = newStates.get(project.id);
              if (state) {
                newStates.set(project.id, { ...state, isVisible: true });
              }
              return newStates;
            });
          },
          onLeave: () => {
            if (parallaxEnabled) {
              gsap.to(projectElement, {
                y: -50,
                scale: 0.95,
                duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
                ease: ANIMATION_CONFIG.eases.smooth
              });
            }
          },
          onEnterBack: () => {
            gsap.to(projectElement, {
              y: 0,
              scale: 1,
              duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
              ease: ANIMATION_CONFIG.eases.smooth
            });
          }
        });

        // Parallax effect during scroll
        if (parallaxEnabled) {
          ScrollTrigger.create({
            trigger: projectElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            onUpdate: (self) => {
              const progress = self.progress;
              const yOffset = (progress - 0.5) * 50 * ANIMATION_CONFIG.parallax.midLayer;
              
              gsap.set(projectElement.querySelector('.project-image'), {
                y: yOffset
              });
            }
          });
        }
      });
    });

    cleanupRef.current = cleanup;
    return cleanup;
  }, [cinematicScroll, parallaxEnabled, sortedProjects]);

  // Handle project selection
  const handleProjectClick = (project: Project) => {
    setSelectedProject(project.id);
    
    if (onProjectSelect) {
      onProjectSelect(project);
    }

    // Animate selection
    const projectElement = projectRefs.current.get(project.id);
    if (projectElement) {
      gsap.to(projectElement, {
        scale: 1.05,
        z: 10,
        duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
        ease: ANIMATION_CONFIG.eases.pop,
        yoyo: true,
        repeat: 1
      });
    }
  };

  // Handle project hover
  const handleProjectHover = (projectId: string, isHovering: boolean) => {
    setCardStates(prev => {
      const newStates = new Map(prev);
      const state = newStates.get(projectId);
      if (state) {
        newStates.set(projectId, { ...state, isHovered: isHovering });
      }
      return newStates;
    });

    const projectElement = projectRefs.current.get(projectId);
    if (projectElement) {
      const imageElement = projectElement.querySelector('.project-image') as HTMLElement;
      const overlayElement = projectElement.querySelector('.project-overlay') as HTMLElement;
      
      if (isHovering) {
        // Hover in animation
        gsap.to(projectElement, {
          scale: 1.03,
          y: -5,
          duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
          ease: ANIMATION_CONFIG.eases.pop
        });
        
        if (imageElement) {
          gsap.to(imageElement, {
            scale: 1.1,
            duration: getAnimationDuration(ANIMATION_CONFIG.durations.text),
            ease: ANIMATION_CONFIG.eases.smooth
          });
        }
        
        if (overlayElement) {
          gsap.to(overlayElement, {
            opacity: 1,
            duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
            ease: ANIMATION_CONFIG.eases.smooth
          });
        }
      } else {
        // Hover out animation
        gsap.to(projectElement, {
          scale: 1,
          y: 0,
          duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
          ease: ANIMATION_CONFIG.eases.smooth
        });
        
        if (imageElement) {
          gsap.to(imageElement, {
            scale: 1,
            duration: getAnimationDuration(ANIMATION_CONFIG.durations.text),
            ease: ANIMATION_CONFIG.eases.smooth
          });
        }
        
        if (overlayElement) {
          gsap.to(overlayElement, {
            opacity: 0,
            duration: getAnimationDuration(ANIMATION_CONFIG.durations.fast),
            ease: ANIMATION_CONFIG.eases.smooth
          });
        }
      }
    }
  };

  // Filter component
  const ProjectFilter = () => (
    <div className="flex flex-wrap justify-center gap-3 mb-12">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onFilterChange?.(category)}
          className={`px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 ${
            activeFilter === category
              ? 'text-white shadow-lg transform scale-105'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:scale-105'
          }`}
          style={{
            backgroundColor: activeFilter === category ? PROJECT_CATEGORIES[category as keyof typeof PROJECT_CATEGORIES] || PROJECT_CATEGORIES.All : undefined,
            boxShadow: activeFilter === category ? `0 10px 25px ${PROJECT_CATEGORIES[category as keyof typeof PROJECT_CATEGORIES] || PROJECT_CATEGORIES.All}40` : undefined
          }}
        >
          {category}
        </button>
      ))}
    </div>
  );

  // Project card component
  const ProjectCard = ({ project }: { project: Project }) => {
    const categoryColor = PROJECT_CATEGORIES[project.category as keyof typeof PROJECT_CATEGORIES] || PROJECT_CATEGORIES.All;
    
    return (
      <div
        ref={(el) => {
          if (el) projectRefs.current.set(project.id, el);
        }}
        onClick={() => handleProjectClick(project)}
        onMouseEnter={() => handleProjectHover(project.id, true)}
        onMouseLeave={() => handleProjectHover(project.id, false)}
        className="cursor-pointer group relative bg-gray-900 rounded-xl overflow-hidden shadow-xl"
        style={{
          aspectRatio: '4/3'
        }}
      >
        {/* Project Image */}
        <div className="project-image relative w-full h-full overflow-hidden">
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-white text-xl font-bold"
              style={{ backgroundColor: `${categoryColor}20` }}
            >
              {project.title.substring(0, 2).toUpperCase()}
            </div>
          )}
        </div>

        {/* Overlay */}
        <div className="project-overlay absolute inset-0 bg-black bg-opacity-70 opacity-0 flex flex-col justify-end p-6 transition-opacity duration-300">
          {/* Featured badge */}
          {project.featured && (
            <div className="absolute top-4 right-4">
              <span
                className="px-3 py-1 rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: categoryColor }}
              >
                FEATURED
              </span>
            </div>
          )}

          {/* Status badge */}
          <div className="absolute top-4 left-4">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold text-white ${
                project.status === 'completed' ? 'bg-green-500' :
                project.status === 'in-progress' ? 'bg-yellow-500' : 'bg-blue-500'
              }`}
            >
              {project.status.toUpperCase().replace('-', ' ')}
            </span>
          </div>

          {/* Content */}
          <div>
            <h3 className="text-xl font-bold text-white mb-2">{project.title}</h3>
            <p className="text-gray-300 text-sm mb-4 line-clamp-3">{project.description}</p>
            
            {/* Technologies */}
            <div className="flex flex-wrap gap-2 mb-4">
              {project.technologies.slice(0, 4).map((tech, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-800 text-white text-xs rounded-md"
                >
                  {tech}
                </span>
              ))}
              {project.technologies.length > 4 && (
                <span className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-md">
                  +{project.technologies.length - 4} more
                </span>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-2 px-4 py-2 bg-white text-gray-900 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.25 5.5a.75.75 0 00-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 00.75-.75v-4a.75.75 0 011.5 0v4A2.25 2.25 0 0112.75 17h-8.5A2.25 2.25 0 012 14.75v-8.5A2.25 2.25 0 014.25 4h5a.75.75 0 010 1.5h-5z" clipRule="evenodd" />
                    <path fillRule="evenodd" d="M6.194 12.753a.75.75 0 001.06.053L16.5 4.44v2.81a.75.75 0 001.5 0v-4.5a.75.75 0 00-.75-.75h-4.5a.75.75 0 000 1.5h2.553l-9.056 8.194a.75.75 0 00-.053 1.06z" clipRule="evenodd" />
                  </svg>
                  Live Demo
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-600 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd" />
                  </svg>
                  Code
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Card border glow effect */}
        <div
          className="absolute inset-0 rounded-xl pointer-events-none transition-opacity duration-300 opacity-0 group-hover:opacity-100"
          style={{
            boxShadow: `inset 0 0 0 2px ${categoryColor}, 0 0 20px ${categoryColor}40`
          }}
        />
      </div>
    );
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
      if (scrollTimelineRef.current) {
        scrollTimelineRef.current.kill();
      }
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return (
    <div className={`w-full ${className}`}>
      {/* Project Filter */}
      <ProjectFilter />
      
      {/* Projects Grid */}
      <div
        ref={containerRef}
        className={`grid gap-8 ${
          columns === 2 ? 'grid-cols-1 md:grid-cols-2' :
          columns === 3 ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' :
          'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
        }`}
      >
        {sortedProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
      
      {/* Projects Count */}
      <div className="text-center mt-12 text-gray-400">
        Showing {sortedProjects.length} of {projects.length} projects
        {activeFilter !== 'All' && ` in ${activeFilter}`}
      </div>
    </div>
  );
};

export default ProjectShowcase;