/**
 * Animation and UI related types
 */
import type * as THREE from 'three';

export interface AnimationConfig {
  duration: number;
  ease: string;
  delay?: number;
  stagger?: number;
}

export interface ScrollTriggerConfig {
  trigger: string | Element;
  start?: string;
  end?: string;
  scrub?: boolean | number;
  pin?: boolean;
  onEnter?: () => void;
  onLeave?: () => void;
  onEnterBack?: () => void;
  onLeaveBack?: () => void;
}

export interface GSAPAnimation {
  id: string;
  timeline: any; // GSAP Timeline type
  config: AnimationConfig;
  scrollTrigger?: ScrollTriggerConfig;
}

export interface ThreeJSObject {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  mesh: THREE.Mesh;
  animations?: THREE.AnimationClip[];
}

export interface ParticleSystemConfig {
  count: number;
  spread: number;
  speed: number;
  size: number;
  color: string;
  opacity: number;
}

export interface SkillNodePosition {
  x: number;
  y: number;
  radius: number;
  angle: number;
}

export interface TooltipPosition {
  x: number;
  y: number;
  visible: boolean;
}

export type Theme = 'light' | 'dark';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  neonCyan: string;
  electricPurple: string;
}

export interface ResponsiveBreakpoints {
  mobile: number;
  tablet: number;
  desktop: number;
  ultrawide: number;
}