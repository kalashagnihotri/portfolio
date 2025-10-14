/**
 * Main Application Component
 * 
 * Root component that orchestrates the entire portfolio website
 * Integrates Layout, theme management, and renders all sections
 * Features dynamic content and advanced animations
 */

import React from 'react';
import Layout, { Container, Section } from './components/Layout';
import { Button, Card, Loader } from './components';
import { HeroSection, AboutSection, SkillsSection } from './sections';
import { useFetchCollection } from './hooks/useFetchCollection';
import { COLLECTIONS } from './firebase/config';
import AppErrorBoundary from './components/AppErrorBoundary';

const DemoContent = () => {
  // Test Firebase data fetching
  const { data: projects, loading, error } = useFetchCollection(COLLECTIONS.PROJECTS);

  return (
    <Section id="projects" background="alternate">
      <Container>
        <div className="text-center mb-16">
          <h2 className="text-fluid-3xl font-bold font-heading mb-4 text-gray-900 dark:text-white">
            Dynamic Content Demo
          </h2>
          <p className="text-fluid-base text-gray-600 dark:text-gray-300 font-body">
            Testing Firebase integration and component functionality
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-12">
            <Loader variant="spinner" size="lg" text="Loading projects..." />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded-lg p-6 text-center">
            <p className="text-red-700 dark:text-red-300 font-medium mb-4">
              {error.message}
            </p>
            <Button variant="outline" text="Retry" onClick={() => window.location.reload()} />
          </div>
        )}

        {/* Content Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Sample cards to demonstrate styling */}
            <Card
              title="Sample Project"
              description="This is a demonstration card showing the theme-aware styling and hover animations."
              techStack={['React', 'Firebase', 'TailwindCSS']}
              featured={true}
            />
            <Card
              title="Another Card"
              description="Testing the card component with different content and interactions."
              techStack={['GSAP', 'Three.js']}
            />
            <Card
              title="Third Example"
              description="Demonstrating the responsive grid layout and consistent spacing."
              techStack={['TypeScript', 'Vite']}
            />
            
            {/* Dynamic content from Firebase */}
            {projects.map((project) => (
              <Card
                key={project.id}
                title={project.title || 'Firebase Project'}
                description={project.description || 'Loaded from Firestore'}
                techStack={project.techStack || []}
                image={project.image}
                featured={project.featured || false}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && projects.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 font-body">
              No projects found in Firestore. Add some data to see dynamic content!
            </p>
          </div>
        )}
      </Container>
    </Section>
  );
};

const DemoFooter = () => (
  <Section id="contact" background="gradient">
    <Container>
      <div className="text-center space-y-4">
        <h3 className="text-fluid-xl font-bold font-heading text-gray-900 dark:text-white">
          Portfolio Foundation Ready
        </h3>
        <p className="text-gray-600 dark:text-gray-300 font-body">
          Modular React components • Firebase integration • Theme system • Responsive design
        </p>
        <div className="flex justify-center space-x-4 pt-4">
          <div className="w-3 h-3 bg-neon-cyan rounded-full animate-pulse"></div>
          <div className="w-3 h-3 bg-electric-purple rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
          <div className="w-3 h-3 bg-neon-cyan rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
        </div>
      </div>
    </Container>
  </Section>
);

function App() {
  return (
    <AppErrorBoundary>
      <Layout>
        {/* Hero Section with 3D animations and dynamic content */}
        <HeroSection />
        
        {/* About Section with scroll storytelling and dynamic content */}
        <AboutSection />
        
        {/* Skills Section with interactive galaxy layout */}
        <SkillsSection />
        
        {/* Demo sections for development */}
        <DemoContent />
        <DemoFooter />
      </Layout>
    </AppErrorBoundary>
  );
}

export default App;