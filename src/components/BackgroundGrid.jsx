/**
 * BackgroundGrid Component
 * 
 * Animated background grid with particles and depth
 * Features mouse parallax, theme awareness, and performance optimization
 */

import React, { useEffect, useRef, useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Background Grid with Interactive Particles
 * @param {Object} mousePosition - Current mouse position for parallax
 * @param {string} className - Additional CSS classes
 */
const BackgroundGrid = ({ mousePosition = { x: 50, y: 50 }, className = '' }) => {
  const { isDark } = useTheme();
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);

  // Grid and particle configuration
  const config = useMemo(() => ({
    gridSize: 50,
    particleCount: 20,
    particleSpeed: 0.3,
    maxParticleSize: 3,
    minParticleSize: 1,
    connectionDistance: 150,
    gridOpacity: isDark ? 0.1 : 0.05,
    particleOpacity: isDark ? 0.6 : 0.4
  }), [isDark]);

  // Generate particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const particles = [];
    for (let i = 0; i < config.particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * config.particleSpeed,
        vy: (Math.random() - 0.5) * config.particleSpeed,
        size: config.minParticleSize + Math.random() * (config.maxParticleSize - config.minParticleSize),
        opacity: 0.3 + Math.random() * 0.4,
        hue: isDark ? (Math.random() > 0.5 ? 180 : 280) : (Math.random() > 0.5 ? 200 : 260) // Cyan or Purple hues
      });
    }
    particlesRef.current = particles;
  }, [config, isDark]);

  // Canvas drawing and animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationId;

    // Set canvas size
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Animation loop
    const animate = () => {
      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Draw grid
      drawGrid(ctx, width, height);

      // Update and draw particles
      updateParticles(ctx, width, height);

      // Draw connections between nearby particles
      drawConnections(ctx);

      animationId = requestAnimationFrame(animate);
    };

    const drawGrid = (ctx, width, height) => {
      ctx.strokeStyle = isDark 
        ? `rgba(0, 255, 255, ${config.gridOpacity})` 
        : `rgba(139, 92, 246, ${config.gridOpacity})`;
      ctx.lineWidth = 1;

      // Calculate parallax offset
      const offsetX = (mousePosition.x - 50) * 0.5;
      const offsetY = (mousePosition.y - 50) * 0.5;

      // Vertical lines
      for (let x = offsetX % config.gridSize; x < width; x += config.gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Horizontal lines
      for (let y = offsetY % config.gridSize; y < height; y += config.gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    };

    const updateParticles = (ctx, width, height) => {
      particlesRef.current.forEach(particle => {
        // Update position
        particle.x += particle.vx;
        particle.y += particle.vy;

        // Bounce off edges
        if (particle.x <= 0 || particle.x >= width) particle.vx *= -1;
        if (particle.y <= 0 || particle.y >= height) particle.vy *= -1;

        // Mouse influence
        const mouseInfluence = 50;
        const mouseX = (mousePosition.x / 100) * width;
        const mouseY = (mousePosition.y / 100) * height;
        const dx = mouseX - particle.x;
        const dy = mouseY - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouseInfluence) {
          const force = (mouseInfluence - distance) / mouseInfluence;
          particle.vx -= (dx / distance) * force * 0.02;
          particle.vy -= (dy / distance) * force * 0.02;
        }

        // Draw particle
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${particle.hue}, 70%, 60%, ${particle.opacity * config.particleOpacity})`;
        ctx.fill();

        // Glow effect
        const gradient = ctx.createRadialGradient(
          particle.x, particle.y, 0,
          particle.x, particle.y, particle.size * 3
        );
        gradient.addColorStop(0, `hsla(${particle.hue}, 70%, 60%, ${particle.opacity * 0.3})`);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fill();
      });
    };

    const drawConnections = (ctx) => {
      const particles = particlesRef.current;
      
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < config.connectionDistance) {
            const opacity = (1 - distance / config.connectionDistance) * 0.2;
            
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = isDark 
              ? `rgba(0, 255, 255, ${opacity})` 
              : `rgba(139, 92, 246, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [mousePosition, config, isDark]);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Canvas for dynamic effects */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ opacity: 0.8 }}
      />

      {/* Static gradient overlays */}
      <div className={`
        absolute top-1/4 -left-1/4 w-96 h-96 rounded-full blur-3xl
        ${isDark 
          ? 'bg-gradient-to-r from-neon-cyan/10 to-electric-purple/10' 
          : 'bg-gradient-to-r from-sky-200/30 to-violet-200/30'
        }
        animate-pulse
      `} style={{ animationDuration: '4s' }} />
      
      <div className={`
        absolute bottom-1/4 -right-1/4 w-80 h-80 rounded-full blur-3xl
        ${isDark 
          ? 'bg-gradient-to-l from-electric-purple/10 to-neon-cyan/10' 
          : 'bg-gradient-to-l from-violet-200/30 to-sky-200/30'
        }
        animate-pulse
      `} style={{ animationDuration: '6s', animationDelay: '2s' }} />

      {/* Radial gradient overlay for depth */}
      <div className={`
        absolute inset-0
        ${isDark 
          ? 'bg-radial-gradient from-transparent via-transparent to-gray-900/20'
          : 'bg-radial-gradient from-transparent via-transparent to-white/30'
        }
      `} />
    </div>
  );
};

export default React.memo(BackgroundGrid);