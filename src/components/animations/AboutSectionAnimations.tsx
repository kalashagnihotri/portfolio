/**
 * AboutSectionAnimations Component
 * 
 * 3D avatar interactions, parallax photo effects, and text reveal animations
 * Features scroll-triggered content animations and interactive elements
 * Based on detailed_animations.md specifications
 */

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  ANIMATION_CONFIG, 
  createGsapContext, 
  getAnimationDuration,
  createStaggerAnimation,
  createProximityEffect
} from '../../lib/gsap/core';

interface AboutData {
  name: string;
  title: string;
  bio: string;
  avatar?: string;
  backgroundImage?: string;
  interests?: string[];
  values?: string[];
  funFacts?: string[];
  socialLinks?: {
    platform: string;
    url: string;
    icon?: string;
  }[];
}

interface AboutSectionAnimationsProps {
  /**
   * About data from Firestore
   */
  aboutData: AboutData;
  
  /**
   * Enable 3D avatar interactions
   */
  avatarInteractions?: boolean;
  
  /**
   * Enable parallax background effects
   */
  parallaxEnabled?: boolean;
  
  /**
   * Enable text reveal animations
   */
  textRevealEnabled?: boolean;
  
  /**
   * Enable interactive elements
   */
  interactive?: boolean;
  
  /**
   * Custom CSS classes
   */
  className?: string;
}

interface AnimationState {
  avatarRotationX: number;
  avatarRotationY: number;
  parallaxOffset: number;
  textRevealProgress: number;
  isInView: boolean;
}

export const AboutSectionAnimations: React.FC<AboutSectionAnimationsProps> = ({
  aboutData,
  avatarInteractions = true,
  parallaxEnabled = true,
  textRevealEnabled = true,
  interactive = true,
  className = ''
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const textElementsRef = useRef<HTMLElement[]>([]);
  const cleanupRef = useRef<(() => void) | null>(null);
  
  const [animationState, setAnimationState] = useState<AnimationState>({
    avatarRotationX: 0,
    avatarRotationY: 0,
    parallaxOffset: 0,
    textRevealProgress: 0,
    isInView: false
  });

  const [, setMousePosition] = useState({ x: 0, y: 0 });

  // Handle mouse movement for avatar interactions
  useEffect(() => {
    if (!avatarInteractions || !interactive) return;

    const handleMouseMove = (event: MouseEvent) => {
      if (!sectionRef.current) return;

      const rect = sectionRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const mouseX = (event.clientX - centerX) / (rect.width / 2);
      const mouseY = (event.clientY - centerY) / (rect.height / 2);
      
      setMousePosition({ x: mouseX, y: mouseY });
      
      // Calculate avatar rotation based on mouse position
      const maxRotation = 15;
      const rotationX = -mouseY * maxRotation;
      const rotationY = mouseX * maxRotation;
      
      setAnimationState(prev => ({
        ...prev,
        avatarRotationX: rotationX,
        avatarRotationY: rotationY
      }));
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [avatarInteractions, interactive]);

  // Apply avatar rotation animation
  useEffect(() => {
    if (!avatarRef.current || !avatarInteractions) return;

    gsap.to(avatarRef.current, {
      rotationX: animationState.avatarRotationX,
      rotationY: animationState.avatarRotationY,
      duration: getAnimationDuration(ANIMATION_CONFIG.durations.text),
      ease: ANIMATION_CONFIG.eases.smooth,
      transformPerspective: 1000,
      transformOrigin: 'center center'
    });
  }, [animationState.avatarRotationX, animationState.avatarRotationY, avatarInteractions]);

  // Setup scroll-triggered animations
  useEffect(() => {
    if (!sectionRef.current) return;

    const cleanup = createGsapContext(() => {
      // Main section entrance animation
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 80%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse',
        onEnter: () => {
          setAnimationState(prev => ({ ...prev, isInView: true }));
          
          // Animate avatar entrance
          if (avatarRef.current) {
            gsap.fromTo(avatarRef.current,
              { 
                scale: 0.8,
                opacity: 0,
                y: 50,
                rotationX: -20
              },
              { 
                scale: 1,
                opacity: 1,
                y: 0,
                rotationX: 0,
                duration: getAnimationDuration(ANIMATION_CONFIG.durations.entrance),
                ease: ANIMATION_CONFIG.eases.entrance
              }
            );
          }

          // Animate content sections with stagger
          if (textRevealEnabled && textElementsRef.current.length > 0) {
            createStaggerAnimation(
              textElementsRef.current,
              'slideInUp',
              ANIMATION_CONFIG.staggers.normal,
              { delay: 0.3 }
            );
          }
        },
        onLeave: () => {
          setAnimationState(prev => ({ ...prev, isInView: false }));
        },
        onEnterBack: () => {
          setAnimationState(prev => ({ ...prev, isInView: true }));
        }
      });

      // Parallax background effect
      if (parallaxEnabled && backgroundRef.current) {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            const progress = self.progress;
            const offset = (progress - 0.5) * 100 * ANIMATION_CONFIG.parallax.background;
            
            setAnimationState(prev => ({ ...prev, parallaxOffset: offset }));
            
            if (backgroundRef.current) {
              gsap.set(backgroundRef.current, {
                y: offset,
                scale: 1 + Math.abs(offset) * 0.001
              });
            }
          }
        });
      }

      // Text reveal animation on scroll
      if (textRevealEnabled) {
        ScrollTrigger.create({
          trigger: contentRef.current,
          start: 'top 70%',
          end: 'bottom 30%',
          scrub: 1,
          onUpdate: (self) => {
            const progress = self.progress;
            setAnimationState(prev => ({ ...prev, textRevealProgress: progress }));
          }
        });
      }

      // Individual element animations
      const bioElement = sectionRef.current?.querySelector('.bio-text');
      if (bioElement) {
        ScrollTrigger.create({
          trigger: bioElement,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
          animation: gsap.fromTo(bioElement,
            { opacity: 0, y: 30 },
            { 
              opacity: 1, 
              y: 0, 
              duration: getAnimationDuration(ANIMATION_CONFIG.durations.text),
              ease: ANIMATION_CONFIG.eases.entrance
            }
          )
        });
      }

      // Social links animation
      const socialLinks = sectionRef.current?.querySelectorAll('.social-link');
      if (socialLinks && socialLinks.length > 0) {
        ScrollTrigger.create({
          trigger: socialLinks[0].parentElement,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
          animation: createStaggerAnimation(
            Array.from(socialLinks),
            'scaleIn',
            ANIMATION_CONFIG.staggers.fast
          )
        });
      }
    });

    cleanupRef.current = cleanup;
    return cleanup;
  }, [parallaxEnabled, textRevealEnabled, avatarInteractions]);

  // Setup proximity effects for interactive elements
  useEffect(() => {
    if (!interactive || !sectionRef.current) return;

    const interactiveElements = sectionRef.current.querySelectorAll('.interactive-element');
    if (interactiveElements.length === 0) return;

    const proximityCleanup = createProximityEffect(
      Array.from(interactiveElements),
      100, // maxDistance
      1.1  // maxScale
    );

    return proximityCleanup;
  }, [interactive]);

  // Avatar component with 3D interactions
  const Avatar3D = () => (
    <div className="relative">
      {/* Avatar Container */}
      <div
        ref={avatarRef}
        className="relative w-64 h-64 mx-auto interactive-element"
        style={{
          perspective: '1000px'
        }}
      >
        {/* Avatar Image */}
        <div className="relative w-full h-full rounded-full overflow-hidden shadow-2xl">
          {aboutData.avatar ? (
            <img
              src={aboutData.avatar}
              alt={aboutData.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-white text-4xl font-bold">
              {aboutData.name?.split(' ').map(n => n[0]).join('') || 'U'}
            </div>
          )}
          
          {/* Avatar Glow Effect */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400/20 to-purple-600/20 opacity-0 hover:opacity-100 transition-opacity duration-500" />
        </div>

        {/* Floating Elements Around Avatar */}
        {animationState.isInView && (
          <>
            <div className="absolute -top-4 -right-4 w-8 h-8 bg-cyan-400 rounded-full animate-pulse" />
            <div className="absolute -bottom-2 -left-6 w-6 h-6 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '1s' }} />
            <div className="absolute top-1/2 -left-8 w-4 h-4 bg-yellow-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
          </>
        )}
      </div>

      {/* Avatar Info */}
      <div className="text-center mt-6 space-y-2">
        <h2 className="text-3xl font-bold text-white">{aboutData.name}</h2>
        <p className="text-xl text-cyan-400">{aboutData.title}</p>
      </div>
    </div>
  );

  // Content sections with text reveal
  const ContentSections = () => (
    <div ref={contentRef} className="space-y-12">
      {/* Bio Section */}
      <div className="bio-text prose prose-invert max-w-none">
        <h3 className="text-2xl font-bold text-white mb-4">About Me</h3>
        <p className="text-gray-300 text-lg leading-relaxed">
          {aboutData.bio}
        </p>
      </div>

      {/* Interests Grid */}
      <div
        ref={(el) => {
          if (el) textElementsRef.current[0] = el;
        }}
        className="interactive-element"
      >
        <h3 className="text-2xl font-bold text-white mb-6">Interests & Passions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {aboutData.interests?.map((interest, index) => (
            <div
              key={index}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 text-center hover:bg-gray-700/50 transition-colors duration-300 cursor-pointer"
            >
              <span className="text-cyan-400 font-medium">{interest}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Values Section */}
      <div
        ref={(el) => {
          if (el) textElementsRef.current[1] = el;
        }}
        className="interactive-element"
      >
        <h3 className="text-2xl font-bold text-white mb-6">Core Values</h3>
        <div className="space-y-4">
          {aboutData.values?.map((value, index) => (
            <div
              key={index}
              className="flex items-center gap-4 p-4 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-colors duration-300"
            >
              <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse" />
              <span className="text-gray-300 flex-1">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Fun Facts */}
      {aboutData.funFacts && aboutData.funFacts.length > 0 && (
        <div
          ref={(el) => {
            if (el) textElementsRef.current[2] = el;
          }}
          className="interactive-element"
        >
          <h3 className="text-2xl font-bold text-white mb-6">Fun Facts</h3>
          <div className="grid gap-4">
            {aboutData.funFacts?.map((fact, index) => (
              <div
                key={index}
                className="bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-gray-700 rounded-lg p-4 hover:border-cyan-400/50 transition-colors duration-300"
              >
                <p className="text-gray-300">{fact}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Social Links */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-6">Connect With Me</h3>
        <div className="flex justify-center gap-6">
          {aboutData.socialLinks?.map((link, index) => (
            <a
              key={index}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center text-gray-300 hover:text-white hover:bg-cyan-500 transition-all duration-300 transform hover:scale-110"
            >
              {link.icon ? (
                <img src={link.icon} alt={link.platform} className="w-6 h-6" />
              ) : (
                <span className="text-sm font-bold">
                  {link.platform.substring(0, 2).toUpperCase()}
                </span>
              )}
            </a>
          ))}
        </div>
      </div>
    </div>
  );

  // Parallax background
  const ParallaxBackground = () => (
    <div
      ref={backgroundRef}
      className="absolute inset-0 z-0"
    >
      {aboutData.backgroundImage ? (
        <img
          src={aboutData.backgroundImage}
          alt="Background"
          className="w-full h-full object-cover opacity-10"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900" />
      )}
      
      {/* Animated particles */}
      <div className="absolute inset-0">
        {Array.from({ length: 20 }, (_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-cyan-400 rounded-full opacity-20 animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          />
        ))}
      </div>
    </div>
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`relative min-h-screen py-20 overflow-hidden ${className}`}
    >
      {/* Parallax Background */}
      <ParallaxBackground />

      {/* Content Container */}
      <div className="relative z-10 container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Avatar Side */}
          <div className="flex justify-center">
            <Avatar3D />
          </div>

          {/* Content Side */}
          <div className="max-w-2xl">
            <ContentSections />
          </div>
        </div>
      </div>

      {/* Scroll Progress Indicator */}
      <div className="fixed left-0 top-0 w-1 h-full bg-gray-800 z-50">
        <div
          className="w-full bg-gradient-to-b from-cyan-400 to-purple-500 transition-all duration-300"
          style={{
            height: `${animationState.textRevealProgress * 100}%`
          }}
        />
      </div>
    </section>
  );
};

export default AboutSectionAnimations;