/**
 * Projects Data Queries
 * 
 * Functions to fetch and listen to project data from Firestore
 * Supports filtering by category, status, and featured projects
 * 
 * @author Kalash Agnihotri
 */

import { Unsubscribe, FirestoreError } from 'firebase/firestore';
import { getCollectionDocs, listenToCollection } from '../firestore';
import { Project, ProjectCategory, ProjectStatus } from '@/types/portfolio';
import { COLLECTIONS } from '../config';

/**
 * Fetches all projects from Firestore with optional filtering
 * 
 * @param category - Optional project category filter
 * @param status - Optional project status filter
 * @param featuredOnly - Whether to fetch only featured projects
 * @param orderBy - Field to order results by (default: 'createdAt')
 * @param orderDirection - Sort direction (default: 'desc')
 * @returns Promise resolving to array of Project documents
 */
export async function fetchProjectsData(
  category?: ProjectCategory,
  status?: ProjectStatus,
  featuredOnly?: boolean,
  orderBy: string = 'createdAt',
  orderDirection: 'asc' | 'desc' = 'desc'
): Promise<Project[]> {
  try {
    console.log('🚀 Fetching projects data from Firestore...', {
      category,
      status,
      featuredOnly,
      orderBy,
      orderDirection
    });
    
    // Fetch all projects first, then filter in memory
    const allProjects = await getCollectionDocs<Project>(
      COLLECTIONS.PROJECTS,
      orderBy,
      orderDirection
    );
    
    let filteredProjects = allProjects;
    
    // Apply category filter
    if (category) {
      filteredProjects = filteredProjects.filter(project => project.category === category);
      console.log(`🔍 Filtered projects by category '${category}': ${filteredProjects.length} results`);
    }
    
    // Apply status filter
    if (status) {
      filteredProjects = filteredProjects.filter(project => project.status === status);
      console.log(`🔍 Filtered projects by status '${status}': ${filteredProjects.length} results`);
    }
    
    // Apply featured filter
    if (featuredOnly) {
      filteredProjects = filteredProjects.filter(project => project.featured === true);
      console.log(`⭐ Filtered projects by featured status: ${filteredProjects.length} results`);
    }
    
    console.log(`✅ Successfully fetched ${filteredProjects.length} projects`);
    return filteredProjects;
    
  } catch (error) {
    console.error('❌ Error fetching projects data:', error);
    return [];
  }
}

/**
 * Sets up real-time listener for projects data changes
 * 
 * @param callback - Function called when projects data changes
 * @param category - Optional project category filter
 * @param status - Optional project status filter
 * @param featuredOnly - Whether to listen only to featured projects
 * @returns Unsubscribe function to stop listening
 */
export function listenToProjectsData(
  callback: (projects: Project[], error?: FirestoreError) => void,
  category?: ProjectCategory,
  status?: ProjectStatus,
  featuredOnly?: boolean
): Unsubscribe {
  console.log('🔄 Setting up real-time listener for projects data...', {
    category,
    status,
    featuredOnly
  });
  
  return listenToCollection<Project>(
    COLLECTIONS.PROJECTS,
    (projects: Project[], error?: FirestoreError) => {
      if (error) {
        console.error('❌ Real-time listener error for projects data:', error);
        callback([], error);
        return;
      }
      
      let filteredProjects = projects;
      
      // Apply filters
      if (category) {
        filteredProjects = filteredProjects.filter(project => project.category === category);
      }
      
      if (status) {
        filteredProjects = filteredProjects.filter(project => project.status === status);
      }
      
      if (featuredOnly) {
        filteredProjects = filteredProjects.filter(project => project.featured === true);
      }
      
      // Sort by created date (newest first) for consistent ordering
      filteredProjects.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
        const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
        return dateB.getTime() - dateA.getTime();
      });
      
      console.log(`🔄 Projects data updated via real-time listener: ${filteredProjects.length} projects`);
      callback(filteredProjects);
    },
    'createdAt', // Default ordering by creation date
    'desc'
  );
}

/**
 * Fetches only featured projects
 * 
 * @returns Promise resolving to array of featured Project documents
 */
export async function fetchFeaturedProjects(): Promise<Project[]> {
  try {
    console.log('⭐ Fetching featured projects...');
    
    const featuredProjects = await fetchProjectsData(
      undefined, // category
      undefined, // status
      true, // featuredOnly
      'createdAt',
      'desc'
    );
    
    console.log(`✅ Retrieved ${featuredProjects.length} featured projects`);
    return featuredProjects;
    
  } catch (error) {
    console.error('❌ Error fetching featured projects:', error);
    return [];
  }
}

/**
 * Fetches projects grouped by category
 * 
 * @returns Promise resolving to projects grouped by category
 */
export async function fetchProjectsByCategory(): Promise<Record<ProjectCategory, Project[]>> {
  try {
    console.log('📊 Fetching projects grouped by category...');
    
    const allProjects = await fetchProjectsData();
    
    const projectsByCategory = allProjects.reduce((acc, project) => {
      const category = project.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(project);
      return acc;
    }, {} as Record<ProjectCategory, Project[]>);
    
    // Sort projects within each category by creation date
    Object.values(projectsByCategory).forEach(categoryProjects => {
      categoryProjects.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
        const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
        return dateB.getTime() - dateA.getTime();
      });
    });
    
    console.log('✅ Projects grouped by category:', Object.keys(projectsByCategory));
    return projectsByCategory;
    
  } catch (error) {
    console.error('❌ Error fetching projects by category:', error);
    return {} as Record<ProjectCategory, Project[]>;
  }
}

/**
 * Fetches projects by status with counts
 * 
 * @returns Promise resolving to projects grouped by status
 */
export async function fetchProjectsByStatus(): Promise<Record<ProjectStatus, Project[]>> {
  try {
    console.log('📈 Fetching projects grouped by status...');
    
    const allProjects = await fetchProjectsData();
    
    const projectsByStatus = allProjects.reduce((acc, project) => {
      const status = project.status;
      if (!acc[status]) {
        acc[status] = [];
      }
      acc[status].push(project);
      return acc;
    }, {} as Record<ProjectStatus, Project[]>);
    
    console.log('✅ Projects grouped by status:', Object.keys(projectsByStatus));
    return projectsByStatus;
    
  } catch (error) {
    console.error('❌ Error fetching projects by status:', error);
    return {} as Record<ProjectStatus, Project[]>;
  }
}

/**
 * Gets unique list of technologies used across all projects
 * 
 * @returns Promise resolving to array of unique technologies
 */
export async function getProjectTechnologies(): Promise<string[]> {
  try {
    console.log('⚙️ Fetching technologies from projects data...');
    
    const projects = await fetchProjectsData();
    
    const allTechnologies = projects.reduce((acc, project) => {
      // Support both 'technologies' and legacy 'techStack'
      const techs = project.technologies || project.techStack;
      if (techs && Array.isArray(techs)) {
        acc.push(...techs);
      }
      return acc;
    }, [] as string[]);
    
    // Remove duplicates and sort alphabetically
    const uniqueTechnologies = [...new Set(allTechnologies)].sort();
    
    console.log(`✅ Found ${uniqueTechnologies.length} unique technologies in projects`);
    return uniqueTechnologies;
    
  } catch (error) {
    console.error('❌ Error fetching project technologies:', error);
    return [];
  }
}

/**
 * Searches projects by title or description
 * 
 * @param searchTerm - Term to search for in project titles and descriptions
 * @returns Promise resolving to array of matching Project documents
 */
export async function searchProjects(searchTerm: string): Promise<Project[]> {
  try {
    console.log(`🔍 Searching projects for term: "${searchTerm}"`);
    
    const allProjects = await fetchProjectsData();
    
    const searchTermLower = searchTerm.toLowerCase();
    
    const matchingProjects = allProjects.filter(project => {
      const titleMatch = project.title.toLowerCase().includes(searchTermLower);
      const descMatch = project.description.toLowerCase().includes(searchTermLower);
      const longDescMatch = project.longDescription?.toLowerCase().includes(searchTermLower);
      // Support both 'technologies' and legacy 'techStack'
      const techs = project.technologies || project.techStack || [];
      const techMatch = techs.some(tech => 
        tech.toLowerCase().includes(searchTermLower)
      );
      
      return titleMatch || descMatch || longDescMatch || techMatch;
    });
    
    console.log(`✅ Found ${matchingProjects.length} projects matching "${searchTerm}"`);
    return matchingProjects;
    
  } catch (error) {
    console.error('❌ Error searching projects:', error);
    return [];
  }
}

/**
 * Validates project data structure
 * Ensures all required fields are present and valid
 * 
 * @param data - Project data to validate
 * @returns Boolean indicating if data is valid
 */
export function validateProjectData(data: any): data is Project {
  if (!data || typeof data !== 'object') {
    console.error('❌ Project data validation failed: Invalid data structure');
    return false;
  }
  
  const requiredFields = ['id', 'title', 'description', 'technologies', 'category', 'status'];
  const missingFields = requiredFields.filter(field => !data[field]);
  
  if (missingFields.length > 0) {
    console.error(`❌ Project data validation failed: Missing fields: ${missingFields.join(', ')}`);
    return false;
  }
  
  // Validate technologies array
  if (!Array.isArray(data.technologies)) {
    console.error('❌ Project data validation failed: Technologies must be an array');
    return false;
  }
  
  console.log(`✅ Project data validation passed: ${data.title}`);
  return true;
}

/**
 * Gets available project categories from the data
 * 
 * @returns Promise resolving to array of unique project categories
 */
export async function getProjectCategories(): Promise<ProjectCategory[]> {
  try {
    console.log('📂 Fetching available project categories...');
    
    const projects = await fetchProjectsData();
    const categories = [...new Set(projects.map(project => project.category))];
    
    console.log(`✅ Found ${categories.length} project categories:`, categories);
    return categories;
    
  } catch (error) {
    console.error('❌ Error fetching project categories:', error);
    return [];
  }
}