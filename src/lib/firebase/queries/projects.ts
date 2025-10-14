/**
 * Projects Collection Queries
 * 
 * Specialized queries for the projects collection
 * Handles project filtering, categorization, and featured projects
 */

import { fetchCollection, fetchDocument, createDocument, updateDocument, deleteDocument } from '../base';
import { COLLECTIONS } from '../config';
import type { Project, ProjectCategory, ProjectStatus } from '@/types';

/**
 * Fetch all projects with optional filtering
 * @param category - Optional project category to filter by
 * @param status - Optional project status to filter by
 * @param featuredOnly - Whether to fetch only featured projects
 * @returns Promise resolving to array of projects
 */
export const getProjects = async (
  category?: ProjectCategory,
  status?: ProjectStatus,
  featuredOnly = false
): Promise<Project[]> => {
  const options: any = {
    orderBy: { field: 'startDate', direction: 'desc' as const }
  };

  // Apply filters based on parameters
  if (featuredOnly) {
    options.where = { field: 'featured', operator: '==', value: true };
  } else if (category) {
    options.where = { field: 'category', operator: '==', value: category };
  } else if (status) {
    options.where = { field: 'status', operator: '==', value: status };
  }

  return fetchCollection<Project>(COLLECTIONS.PROJECTS, options);
};

/**
 * Fetch featured projects for portfolio showcase
 * @param limit - Maximum number of projects to return
 * @returns Promise resolving to array of featured projects
 */
export const getFeaturedProjects = async (limit = 6): Promise<Project[]> => {
  return fetchCollection<Project>(COLLECTIONS.PROJECTS, {
    where: { field: 'featured', operator: '==', value: true },
    orderBy: { field: 'startDate', direction: 'desc' },
    limit
  });
};

/**
 * Fetch projects grouped by category
 * @returns Promise resolving to object with categories as keys and projects arrays as values
 */
export const getProjectsByCategory = async (): Promise<Record<ProjectCategory, Project[]>> => {
  const allProjects = await getProjects();
  
  const projectsByCategory: Record<string, Project[]> = {};
  
  allProjects.forEach(project => {
    if (!projectsByCategory[project.category]) {
      projectsByCategory[project.category] = [];
    }
    projectsByCategory[project.category].push(project);
  });

  return projectsByCategory as Record<ProjectCategory, Project[]>;
};

/**
 * Fetch a single project by ID
 * @param projectId - Project document ID
 * @returns Promise resolving to project or null
 */
export const getProjectById = async (projectId: string): Promise<Project | null> => {
  return fetchDocument<Project>(COLLECTIONS.PROJECTS, projectId);
};

/**
 * Create a new project
 * @param projectData - Project data without ID
 * @returns Promise resolving to created project
 */
export const createProject = async (projectData: Omit<Project, 'id'>): Promise<Project> => {
  return createDocument<Omit<Project, 'id'>>(COLLECTIONS.PROJECTS, projectData) as Promise<Project>;
};

/**
 * Update an existing project
 * @param projectId - Project document ID
 * @param updates - Partial project data to update
 * @returns Promise resolving to updated project
 */
export const updateProject = async (projectId: string, updates: Partial<Project>): Promise<Project> => {
  return updateDocument<Project>(COLLECTIONS.PROJECTS, projectId, updates);
};

/**
 * Delete a project
 * @param projectId - Project document ID
 * @returns Promise resolving when project is deleted
 */
export const deleteProject = async (projectId: string): Promise<void> => {
  return deleteDocument(COLLECTIONS.PROJECTS, projectId);
};

/**
 * Search projects by technology or title
 * @param searchTerm - Term to search for in title, description, or technologies
 * @returns Promise resolving to array of matching projects
 */
export const searchProjects = async (searchTerm: string): Promise<Project[]> => {
  // Note: Firestore doesn't support full-text search natively
  // This is a basic implementation that would need enhancement with Algolia or similar
  const allProjects = await getProjects();
  
  const lowerSearchTerm = searchTerm.toLowerCase();
  
  return allProjects.filter(project => {
    // Support both 'technologies' and legacy 'techStack'
    const techs = project.technologies || project.techStack || [];
    return (
      project.title.toLowerCase().includes(lowerSearchTerm) ||
      project.description.toLowerCase().includes(lowerSearchTerm) ||
      techs.some(tech => tech.toLowerCase().includes(lowerSearchTerm))
    );
  });
};

/**
 * Get project statistics for analytics
 * @returns Promise resolving to project statistics
 */
export const getProjectStats = async (): Promise<{
  totalProjects: number;
  byCategory: Record<ProjectCategory, number>;
  byStatus: Record<ProjectStatus, number>;
  featuredCount: number;
  technologies: { name: string; count: number; }[];
}> => {
  const allProjects = await getProjects();
  
  const stats = {
    totalProjects: allProjects.length,
    byCategory: {} as Record<ProjectCategory, number>,
    byStatus: {} as Record<ProjectStatus, number>,
    featuredCount: 0,
    technologies: [] as { name: string; count: number; }[]
  };

  if (allProjects.length > 0) {
    const techCounts: Record<string, number> = {};

    allProjects.forEach(project => {
      // Count by category
      stats.byCategory[project.category] = (stats.byCategory[project.category] || 0) + 1;
      
      // Count by status
      stats.byStatus[project.status] = (stats.byStatus[project.status] || 0) + 1;
      
      // Count featured
      if (project.featured) {
        stats.featuredCount++;
      }

      // Count technologies - support both 'technologies' and legacy 'techStack'
      const techs = project.technologies || project.techStack || [];
      techs.forEach(tech => {
        techCounts[tech] = (techCounts[tech] || 0) + 1;
      });
    });

    // Convert tech counts to sorted array
    stats.technologies = Object.entries(techCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }

  return stats;
};