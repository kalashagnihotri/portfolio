/**
 * Skills Collection Queries
 * 
 * Specialized queries for the skills collection
 * Handles skill categorization, proficiency filtering, and featured skills
 */

import { fetchCollection, fetchDocument, createDocument, updateDocument, deleteDocument } from '../base';
import { COLLECTIONS } from '../config';
import type { Skill, SkillCategory } from '@/types';

/**
 * Fetch all skills with optional category filtering
 * @param category - Optional skill category to filter by
 * @param featuredOnly - Whether to fetch only featured skills
 * @returns Promise resolving to array of skills
 */
export const getSkills = async (
  category?: SkillCategory,
  featuredOnly = false
): Promise<Skill[]> => {
  const options: any = {
    orderBy: { field: 'proficiency', direction: 'desc' as const }
  };

  if (category) {
    options.where = { field: 'category', operator: '==', value: category };
  } else if (featuredOnly) {
    options.where = { field: 'featured', operator: '==', value: true };
  }

  return fetchCollection<Skill>(COLLECTIONS.SKILLS, options);
};

/**
 * Fetch skills grouped by category
 * @returns Promise resolving to object with categories as keys and skills arrays as values
 */
export const getSkillsByCategory = async (): Promise<Record<SkillCategory, Skill[]>> => {
  const allSkills = await getSkills();
  
  const skillsByCategory: Record<string, Skill[]> = {};
  
  allSkills.forEach(skill => {
    if (!skillsByCategory[skill.category]) {
      skillsByCategory[skill.category] = [];
    }
    skillsByCategory[skill.category].push(skill);
  });

  return skillsByCategory as Record<SkillCategory, Skill[]>;
};

/**
 * Fetch a single skill by ID
 * @param skillId - Skill document ID
 * @returns Promise resolving to skill or null
 */
export const getSkillById = async (skillId: string): Promise<Skill | null> => {
  return fetchDocument<Skill>(COLLECTIONS.SKILLS, skillId);
};

/**
 * Create a new skill
 * @param skillData - Skill data without ID
 * @returns Promise resolving to created skill
 */
export const createSkill = async (skillData: Omit<Skill, 'id'>): Promise<Skill> => {
  return createDocument<Omit<Skill, 'id'>>(COLLECTIONS.SKILLS, skillData) as Promise<Skill>;
};

/**
 * Update an existing skill
 * @param skillId - Skill document ID
 * @param updates - Partial skill data to update
 * @returns Promise resolving to updated skill
 */
export const updateSkill = async (skillId: string, updates: Partial<Skill>): Promise<Skill> => {
  return updateDocument<Skill>(COLLECTIONS.SKILLS, skillId, updates);
};

/**
 * Delete a skill
 * @param skillId - Skill document ID
 * @returns Promise resolving when skill is deleted
 */
export const deleteSkill = async (skillId: string): Promise<void> => {
  return deleteDocument(COLLECTIONS.SKILLS, skillId);
};

/**
 * Get skills statistics for dashboard/analytics
 * @returns Promise resolving to skills statistics
 */
export const getSkillsStats = async (): Promise<{
  totalSkills: number;
  byCategory: Record<SkillCategory, number>;
  averageProficiency: number;
  featuredCount: number;
}> => {
  const allSkills = await getSkills();
  
  const stats = {
    totalSkills: allSkills.length,
    byCategory: {} as Record<SkillCategory, number>,
    averageProficiency: 0,
    featuredCount: 0
  };

  if (allSkills.length > 0) {
    // Calculate category counts
    allSkills.forEach(skill => {
      stats.byCategory[skill.category] = (stats.byCategory[skill.category] || 0) + 1;
      if (skill.featured) {
        stats.featuredCount++;
      }
    });

    // Calculate average proficiency
    const totalProficiency = allSkills.reduce((sum, skill) => sum + skill.proficiency, 0);
    stats.averageProficiency = Math.round(totalProficiency / allSkills.length);
  }

  return stats;
};