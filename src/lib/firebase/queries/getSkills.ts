/**
 * Skills Data Queries
 * 
 * Functions to fetch and listen to skills data from Firestore
 * Supports filtering by category, featured status, and ordering options
 * 
 * @author Kalash Agnihotri
 */

import { Unsubscribe, FirestoreError } from 'firebase/firestore';
import { getCollectionDocs, listenToCollection } from '../firestore';
import { Skill, SkillCategory } from '@/types/portfolio';
import { COLLECTIONS } from '../config';

/**
 * Fetches all skills from Firestore with optional filtering and ordering
 * 
 * @param category - Optional skill category filter
 * @param featuredOnly - Whether to fetch only featured skills
 * @param orderBy - Field to order results by (default: 'proficiency')
 * @param orderDirection - Sort direction (default: 'desc')
 * @returns Promise resolving to array of Skill documents
 */
export async function fetchSkillsData(
  category?: SkillCategory,
  featuredOnly?: boolean,
  orderBy: string = 'proficiency',
  orderDirection: 'asc' | 'desc' = 'desc'
): Promise<Skill[]> {
  try {
    console.log('🎯 Fetching skills data from Firestore...', {
      category,
      featuredOnly,
      orderBy,
      orderDirection
    });
    
    // Fetch all skills first, then filter in memory
    // This is because complex queries require composite indexes in Firestore
    const allSkills = await getCollectionDocs<Skill>(
      COLLECTIONS.SKILLS,
      orderBy,
      orderDirection
    );
    
    let filteredSkills = allSkills;
    
    // Apply category filter
    if (category) {
      filteredSkills = filteredSkills.filter(skill => skill.category === category);
      console.log(`🔍 Filtered skills by category '${category}': ${filteredSkills.length} results`);
    }
    
    // Apply featured filter
    if (featuredOnly) {
      filteredSkills = filteredSkills.filter(skill => skill.featured === true);
      console.log(`⭐ Filtered skills by featured status: ${filteredSkills.length} results`);
    }
    
    // Sort by proficiency if that's the chosen order
    if (orderBy === 'proficiency') {
      filteredSkills.sort((a, b) => {
        const aVal = a.proficiency || 0;
        const bVal = b.proficiency || 0;
        return orderDirection === 'desc' ? bVal - aVal : aVal - bVal;
      });
    }
    
    console.log(`✅ Successfully fetched ${filteredSkills.length} skills`);
    return filteredSkills;
    
  } catch (error) {
    console.error('❌ Error fetching skills data:', error);
    return [];
  }
}

/**
 * Sets up real-time listener for skills data changes
 * 
 * @param callback - Function called when skills data changes
 * @param category - Optional skill category filter
 * @param featuredOnly - Whether to listen only to featured skills
 * @returns Unsubscribe function to stop listening
 */
export function listenToSkillsData(
  callback: (skills: Skill[], error?: FirestoreError) => void,
  category?: SkillCategory,
  featuredOnly?: boolean
): Unsubscribe {
  console.log('🔄 Setting up real-time listener for skills data...', {
    category,
    featuredOnly
  });
  
  return listenToCollection<Skill>(
    COLLECTIONS.SKILLS,
    (skills: Skill[], error?: FirestoreError) => {
      if (error) {
        console.error('❌ Real-time listener error for skills data:', error);
        callback([], error);
        return;
      }
      
      let filteredSkills = skills;
      
      // Apply filters
      if (category) {
        filteredSkills = filteredSkills.filter(skill => skill.category === category);
      }
      
      if (featuredOnly) {
        filteredSkills = filteredSkills.filter(skill => skill.featured === true);
      }
      
      // Sort by proficiency (desc) for consistent ordering
      filteredSkills.sort((a, b) => (b.proficiency || 0) - (a.proficiency || 0));
      
      console.log(`🔄 Skills data updated via real-time listener: ${filteredSkills.length} skills`);
      callback(filteredSkills);
    },
    'proficiency', // Default ordering by proficiency
    'desc'
  );
}

/**
 * Fetches skills grouped by category
 * 
 * @returns Promise resolving to skills grouped by category
 */
export async function fetchSkillsByCategory(): Promise<Record<SkillCategory, Skill[]>> {
  try {
    console.log('📊 Fetching skills grouped by category...');
    
    const allSkills = await fetchSkillsData();
    
    const skillsByCategory = allSkills.reduce((acc, skill) => {
      const category = skill.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(skill);
      return acc;
    }, {} as Record<SkillCategory, Skill[]>);
    
    // Sort skills within each category by proficiency
    Object.values(skillsByCategory).forEach(categorySkills => {
      categorySkills.sort((a, b) => (b.proficiency || 0) - (a.proficiency || 0));
    });
    
    console.log('✅ Skills grouped by category:', Object.keys(skillsByCategory));
    return skillsByCategory;
    
  } catch (error) {
    console.error('❌ Error fetching skills by category:', error);
    return {} as Record<SkillCategory, Skill[]>;
  }
}

/**
 * Fetches top skills based on proficiency
 * 
 * @param limit - Number of top skills to return (default: 10)
 * @returns Promise resolving to array of top skills
 */
export async function fetchTopSkills(limit: number = 10): Promise<Skill[]> {
  try {
    console.log(`🏆 Fetching top ${limit} skills by proficiency...`);
    
    const skills = await fetchSkillsData(undefined, undefined, 'proficiency', 'desc');
    const topSkills = skills.slice(0, limit);
    
    console.log(`✅ Retrieved top ${topSkills.length} skills`);
    return topSkills;
    
  } catch (error) {
    console.error('❌ Error fetching top skills:', error);
    return [];
  }
}

/**
 * Validates skill data structure
 * Ensures all required fields are present and valid
 * 
 * @param data - Skill data to validate
 * @returns Boolean indicating if data is valid
 */
export function validateSkillData(data: any): data is Skill {
  if (!data || typeof data !== 'object') {
    console.error('❌ Skill data validation failed: Invalid data structure');
    return false;
  }
  
  const requiredFields = ['id', 'name', 'category', 'proficiency'];
  const missingFields = requiredFields.filter(field => !data[field]);
  
  if (missingFields.length > 0) {
    console.error(`❌ Skill data validation failed: Missing fields: ${missingFields.join(', ')}`);
    return false;
  }
  
  // Validate proficiency range
  if (typeof data.proficiency !== 'number' || data.proficiency < 0 || data.proficiency > 100) {
    console.error('❌ Skill data validation failed: Invalid proficiency value');
    return false;
  }
  
  console.log(`✅ Skill data validation passed: ${data.name}`);
  return true;
}

/**
 * Gets available skill categories from the data
 * 
 * @returns Promise resolving to array of unique skill categories
 */
export async function getSkillCategories(): Promise<SkillCategory[]> {
  try {
    console.log('📂 Fetching available skill categories...');
    
    const skills = await fetchSkillsData();
    const categories = [...new Set(skills.map(skill => skill.category))];
    
    console.log(`✅ Found ${categories.length} skill categories:`, categories);
    return categories;
    
  } catch (error) {
    console.error('❌ Error fetching skill categories:', error);
    return [];
  }
}