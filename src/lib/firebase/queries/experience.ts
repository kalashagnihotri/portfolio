/**
 * Experience Collection Queries
 * 
 * Queries for work experience, education, and professional timeline
 */

import { fetchCollection, fetchDocument, createDocument, updateDocument, deleteDocument } from '../base';
import { COLLECTIONS } from '../config';
import type { Experience, ExperienceType } from '@/types';

/**
 * Fetch all experience entries with optional filtering
 * @param type - Optional experience type to filter by
 * @param currentOnly - Whether to fetch only current positions
 * @returns Promise resolving to array of experience entries
 */
export const getExperience = async (
  type?: ExperienceType,
  currentOnly = false
): Promise<Experience[]> => {
  const options: any = {
    orderBy: { field: 'startDate', direction: 'desc' as const }
  };

  if (currentOnly) {
    // Filter for experiences where endDate is null (current positions)
    options.where = { field: 'endDate', operator: '==', value: null };
  } else if (type) {
    options.where = { field: 'type', operator: '==', value: type };
  }

  return fetchCollection<Experience>(COLLECTIONS.EXPERIENCE, options);
};

/**
 * Fetch current work positions
 * @returns Promise resolving to array of current experience entries
 */
export const getCurrentExperience = async (): Promise<Experience[]> => {
  return getExperience(undefined, true);
};

/**
 * Fetch experience entries grouped by type
 * @returns Promise resolving to object with types as keys and experience arrays as values
 */
export const getExperienceByType = async (): Promise<Record<ExperienceType, Experience[]>> => {
  const allExperience = await getExperience();
  
  const experienceByType: Record<string, Experience[]> = {};
  
  allExperience.forEach(exp => {
    if (!experienceByType[exp.type]) {
      experienceByType[exp.type] = [];
    }
    experienceByType[exp.type].push(exp);
  });

  return experienceByType as Record<ExperienceType, Experience[]>;
};

/**
 * Fetch a single experience entry by ID
 * @param experienceId - Experience document ID
 * @returns Promise resolving to experience or null
 */
export const getExperienceById = async (experienceId: string): Promise<Experience | null> => {
  return fetchDocument<Experience>(COLLECTIONS.EXPERIENCE, experienceId);
};

/**
 * Create a new experience entry
 * @param experienceData - Experience data without ID
 * @returns Promise resolving to created experience
 */
export const createExperience = async (experienceData: Omit<Experience, 'id'>): Promise<Experience> => {
  return createDocument<Omit<Experience, 'id'>>(COLLECTIONS.EXPERIENCE, experienceData) as Promise<Experience>;
};

/**
 * Update an existing experience entry
 * @param experienceId - Experience document ID
 * @param updates - Partial experience data to update
 * @returns Promise resolving to updated experience
 */
export const updateExperience = async (experienceId: string, updates: Partial<Experience>): Promise<Experience> => {
  return updateDocument<Experience>(COLLECTIONS.EXPERIENCE, experienceId, updates);
};

/**
 * Delete an experience entry
 * @param experienceId - Experience document ID
 * @returns Promise resolving when experience is deleted
 */
export const deleteExperience = async (experienceId: string): Promise<void> => {
  return deleteDocument(COLLECTIONS.EXPERIENCE, experienceId);
};

/**
 * Calculate total years of experience
 * @param type - Optional experience type to filter by
 * @returns Promise resolving to total years of experience
 */
export const getTotalExperienceYears = async (type?: ExperienceType): Promise<number> => {
  const experiences = type ? await getExperience(type) : await getExperience();
  
  let totalMonths = 0;
  
  experiences.forEach(exp => {
    const startDate = new Date(exp.startDate);
    const endDate = exp.endDate ? new Date(exp.endDate) : new Date();
    
    const monthsDiff = (endDate.getFullYear() - startDate.getFullYear()) * 12 + 
                       (endDate.getMonth() - startDate.getMonth());
    
    totalMonths += monthsDiff;
  });
  
  return Math.round(totalMonths / 12 * 10) / 10; // Round to 1 decimal place
};