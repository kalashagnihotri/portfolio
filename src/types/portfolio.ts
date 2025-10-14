/**
 * Core data types for portfolio content from Firestore
 * Enhanced with FirestoreDocument compatibility and validation
 */

import { FirestoreDocument } from '@/lib/firebase/firestore';

export interface FirebaseDocument extends FirestoreDocument {
  id: string;
  createdAt?: string; // ISO string for Firestore compatibility
  updatedAt?: string; // ISO string for Firestore compatibility
}

export interface AboutData extends FirebaseDocument {
  name: string;
  title: string;
  description: string;
  avatar?: string;
  location?: string;
  email?: string;
  socialLinks?: SocialLink[];
  timeline?: TimelineItem[];
}

export interface SocialLink {
  platform: string;
  url: string;
  icon?: string;
}

export interface TimelineItem {
  year: string;
  title: string;
  description: string;
  emoji?: string;
  category: 'education' | 'work' | 'achievement' | 'personal';
}

export interface Skill extends FirebaseDocument {
  name: string;
  category: SkillCategory;
  proficiency: number; // 1-100
  icon?: string;
  description?: string;
  yearsOfExperience?: number;
  tags?: string[];
  featured?: boolean;
}

export type SkillCategory = 
  | 'frontend' 
  | 'backend' 
  | 'mobile' 
  | 'database' 
  | 'devops' 
  | 'design' 
  | 'tools' 
  | 'languages';

export interface Project extends FirebaseDocument {
  title: string;
  description: string;
  longDescription?: string;
  technologies: string[];
  techStack?: string[]; // LEGACY: Backward compatibility - remove after DB migration
  category: ProjectCategory;
  status: ProjectStatus;
  featured: boolean;
  images: ProjectImage[];
  links: ProjectLink[];
  challenges?: string[];
  learnings?: string[];
  startDate?: Date;
  endDate?: Date;
  teamSize?: number;
  role?: string;
}

export type ProjectCategory = 
  | 'web' 
  | 'mobile' 
  | 'desktop' 
  | 'ai-ml' 
  | 'backend' 
  | 'fullstack' 
  | 'open-source';

export type ProjectStatus = 
  | 'completed' 
  | 'in-progress' 
  | 'planned' 
  | 'archived';

export interface ProjectImage {
  url: string;
  alt: string;
  caption?: string;
  type: 'screenshot' | 'demo' | 'architecture' | 'mockup';
}

export interface ProjectLink {
  type: 'demo' | 'github' | 'docs' | 'app-store' | 'play-store';
  url: string;
  label?: string;
}

export interface Experience extends FirebaseDocument {
  company: string;
  position: string;
  location: string;
  startDate: Date;
  endDate?: Date; // null if current
  description: string;
  responsibilities: string[];
  achievements?: string[];
  technologies: string[];
  type: ExperienceType;
  logo?: string;
  companyUrl?: string;
}

export type ExperienceType = 
  | 'full-time' 
  | 'part-time' 
  | 'contract' 
  | 'freelance' 
  | 'internship';

export interface ContactInfo extends FirebaseDocument {
  email: string;
  phone?: string;
  location: string;
  availability: 'available' | 'busy' | 'unavailable';
  preferredContactMethod: 'email' | 'phone' | 'linkedin';
  timezone: string;
  responseTime?: string; // e.g., "within 24 hours"
}