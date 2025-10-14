/**
 * Hero Section Component
 * 
 * Main landing section with 3D animations, typewriter effect, and CTAs
 * Features full-screen layout, responsive design, and dynamic content from Firestore
 */

import React, { useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { useAboutData } from '@/lib/react-query';
import { createSectionEntrance } from '@/lib/gsap';
import { AnimatedBox, AnimatedSphere, CodeParticles } from '@/lib/three';
import { TypewriterText } from '@/components/animations';
import { Button } from '@/components/common';
import { cn } from '@/lib/utils';
import type { BaseComponentProps } from '@/types';

interface HeroSectionProps extends BaseComponentProps {}

/**
 * Hero Section with 3D background and dynamic content
 */
export const HeroSection: React.FC<HeroSectionProps> = ({ className }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  
  const { data: aboutData, isLoading } = useAboutData();

  // Section entrance animation
  useEffect(() => {
    if (!sectionRef.current || !contentRef.current) return;

    const cleanup = createSectionEntrance(
      sectionRef.current,
      contentRef.current.children,
      {
        animation: 'fadeInUp',
        stagger: 0.2,
        duration: 0.8
      }
    );

    return cleanup;
  }, []);

  return (
    <section
      ref={sectionRef}
      className={cn(
        'relative min-h-screen flex items-center justify-center overflow-hidden',
        'bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900',
        className
      )}
    >
      {/* 3D Background */}
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
          <ambientLight intensity={0.2} />
          <pointLight position={[10, 10, 10]} intensity={0.5} />
          
          {/* Floating shapes */}
          <AnimatedBox
            position={[-4, 2, -2]}
            color="#00ffff"
            wireframe
            scale={0.8}
          />
          <AnimatedSphere
            position={[4, -1, -3]}
            color="#9b59b6"
            scale={1.2}
          />
          <AnimatedBox
            position={[2, 3, -4]}
            color="#00ff88"
            scale={0.6}
          />
          
          {/* Code particles */}
          <CodeParticles count={30} spread={15} />
        </Canvas>
      </div>

      {/* Content */}
      <div
        ref={contentRef}
        className="relative z-10 text-center max-w-4xl mx-auto px-6"
      >
        <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white">
          {isLoading ? (
            <span className="animate-pulse">Loading...</span>
          ) : (
            <TypewriterText
              text={aboutData?.name || "Creative Developer"}
              duration={2}
              className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent"
            />
          )}
        </h1>

        <h2 className="text-xl md:text-2xl font-medium mb-8 text-gray-300">
          <TypewriterText
            text={aboutData?.title || "Full-Stack Developer & 3D Enthusiast"}
            duration={1.5}
            delay={2.5}
          />
        </h2>

        <p className="text-lg text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
          {aboutData?.description || "Crafting immersive digital experiences with modern web technologies, 3D graphics, and innovative design patterns."}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            variant="neon"
            size="lg"
            onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
          >
            View My Work
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Get In Touch
          </Button>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <div className="animate-bounce">
          <svg
            className="w-6 h-6 text-white opacity-60"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </div>
    </section>
  );
};