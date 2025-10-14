/**
 * Experience Data Queries
 * 
 * Functions to fetch and listen to work experience data from Firestore
 * Handles chronological ordering and employment type filtering
 * 
 * @author Kalash Agnihotri
 */

import { Unsubscribe, FirestoreError } from 'firebase/firestore';
import { getCollectionDocs, listenToCollection } from '../firestore';
import { Experience, ExperienceType } from '@/types/portfolio';
import { COLLECTIONS } from '../config';

/**
 * Fetches all experience data from Firestore ordered by start date (newest first)
 * 
 * @param employmentType - Optional filter by employment type
 * @returns Promise resolving to array of Experience documents
 */
export async function fetchExperienceData(
  employmentType?: ExperienceType
): Promise<Experience[]> {
  try {
    console.log('💼 Fetching experience data from Firestore...', { employmentType });
    
    // Fetch all experiences from Firestore
    const allExperiences = await getCollectionDocs<Experience>(COLLECTIONS.EXPERIENCE);
    
    let filteredExperiences = allExperiences;
    
    // Apply employment type filter if specified
    if (employmentType) {
      filteredExperiences = filteredExperiences.filter(
        exp => exp.type === employmentType
      );
      console.log(`🔍 Filtered experiences by type '${employmentType}': ${filteredExperiences.length} results`);
    }
    
    // Sort by start date (newest first)
    // Handle both Date objects and string dates
    filteredExperiences.sort((a, b) => {
      const dateA = typeof a.startDate === 'string' 
        ? new Date(a.startDate) 
        : a.startDate;
      const dateB = typeof b.startDate === 'string' 
        ? new Date(b.startDate) 
        : b.startDate;
      
      return dateB.getTime() - dateA.getTime();
    });
    
    console.log(`✅ Successfully fetched ${filteredExperiences.length} experience entries`);
    return filteredExperiences;
    
  } catch (error) {
    console.error('❌ Error fetching experience data:', error);
    return [];
  }
}

/**
 * Sets up real-time listener for experience data changes
 * 
 * @param callback - Function called when experience data changes
 * @param employmentType - Optional filter by employment type
 * @returns Unsubscribe function to stop listening
 */
export function listenToExperienceData(
  callback: (experiences: Experience[], error?: FirestoreError) => void,
  employmentType?: ExperienceType
): Unsubscribe {
  console.log('🔄 Setting up real-time listener for experience data...', { employmentType });
  
  return listenToCollection<Experience>(
    COLLECTIONS.EXPERIENCE,
    (experiences: Experience[], error?: FirestoreError) => {
      if (error) {
        console.error('❌ Real-time listener error for experience data:', error);
        callback([], error);
        return;
      }
      
      let filteredExperiences = experiences;
      
      // Apply employment type filter if specified
      if (employmentType) {
        filteredExperiences = filteredExperiences.filter(
          exp => exp.type === employmentType
        );
      }
      
      // Sort by start date (newest first)
      filteredExperiences.sort((a, b) => {
        const dateA = typeof a.startDate === 'string' 
          ? new Date(a.startDate) 
          : a.startDate;
        const dateB = typeof b.startDate === 'string' 
          ? new Date(b.startDate) 
          : b.startDate;
        
        return dateB.getTime() - dateA.getTime();
      });
      
      console.log(`🔄 Experience data updated via real-time listener: ${filteredExperiences.length} experiences`);
      callback(filteredExperiences);
    }
  );
}

/**
 * Fetches current/active work experience (no end date)
 * 
 * @returns Promise resolving to array of current Experience documents
 */
export async function fetchCurrentExperience(): Promise<Experience[]> {
  try {
    console.log('🏢 Fetching current work experience...');
    
    const allExperiences = await fetchExperienceData();
    
    // Filter for experiences without end date (current positions)
    const currentExperiences = allExperiences.filter(exp => !exp.endDate);
    
    console.log(`✅ Found ${currentExperiences.length} current position(s)`);
    return currentExperiences;
    
  } catch (error) {
    console.error('❌ Error fetching current experience:', error);
    return [];
  }
}

/**
 * Fetches experience by employment type with count
 * 
 * @returns Promise resolving to experience grouped by type
 */
export async function fetchExperienceByType(): Promise<Record<ExperienceType, Experience[]>> {
  try {
    console.log('📊 Fetching experience grouped by employment type...');
    
    const allExperiences = await fetchExperienceData();
    
    const experienceByType = allExperiences.reduce((acc, experience) => {
      const type = experience.type;
      if (!acc[type]) {
        acc[type] = [];
      }
      acc[type].push(experience);
      return acc;
    }, {} as Record<ExperienceType, Experience[]>);
    
    console.log('✅ Experience grouped by type:', Object.keys(experienceByType));
    return experienceByType;
    
  } catch (error) {
    console.error('❌ Error fetching experience by type:', error);
    return {} as Record<ExperienceType, Experience[]>;
  }
}

/**
 * Calculates total years of experience across all positions
 * 
 * @returns Promise resolving to total years of experience
 */
export async function calculateTotalExperience(): Promise<number> {
  try {
    console.log('📈 Calculating total years of experience...');
    
    const allExperiences = await fetchExperienceData();
    
    let totalMonths = 0;
    const now = new Date();
    
    allExperiences.forEach(experience => {
      const startDate = typeof experience.startDate === 'string' 
        ? new Date(experience.startDate) 
        : experience.startDate;
      
      const endDate = experience.endDate 
        ? (typeof experience.endDate === 'string' 
          ? new Date(experience.endDate) 
          : experience.endDate)
        : now; // Use current date if still working
      
      const monthsDiff = (endDate.getFullYear() - startDate.getFullYear()) * 12 + 
                        (endDate.getMonth() - startDate.getMonth());
      
      totalMonths += monthsDiff;
    });
    
    const totalYears = Math.round((totalMonths / 12) * 10) / 10; // Round to 1 decimal
    
    console.log(`✅ Total experience calculated: ${totalYears} years (${totalMonths} months)`);
    return totalYears;
    
  } catch (error) {
    console.error('❌ Error calculating total experience:', error);
    return 0;
  }
}

/**
 * Validates experience data structure
 * Ensures all required fields are present and valid
 * 
 * @param data - Experience data to validate
 * @returns Boolean indicating if data is valid
 */
export function validateExperienceData(data: any): data is Experience {
  if (!data || typeof data !== 'object') {
    console.error('❌ Experience data validation failed: Invalid data structure');
    return false;
  }
  
  const requiredFields = ['id', 'company', 'position', 'startDate', 'description', 'type'];
  const missingFields = requiredFields.filter(field => !data[field]);
  
  if (missingFields.length > 0) {
    console.error(`❌ Experience data validation failed: Missing fields: ${missingFields.join(', ')}`);
    return false;
  }
  
  // Validate dates
  const startDate = new Date(data.startDate);
  if (isNaN(startDate.getTime())) {
    console.error('❌ Experience data validation failed: Invalid start date');
    return false;
  }
  
  if (data.endDate) {
    const endDate = new Date(data.endDate);
    if (isNaN(endDate.getTime())) {
      console.error('❌ Experience data validation failed: Invalid end date');
      return false;
    }
    
    if (endDate < startDate) {
      console.error('❌ Experience data validation failed: End date before start date');
      return false;
    }
  }
  
  console.log(`✅ Experience data validation passed: ${data.position} at ${data.company}`);
  return true;
}

/**
 * Gets unique list of technologies used across all experiences
 * 
 * @returns Promise resolving to array of unique technologies
 */
export async function getExperienceTechnologies(): Promise<string[]> {
  try {
    console.log('⚙️ Fetching technologies from experience data...');
    
    const experiences = await fetchExperienceData();
    
    const allTechnologies = experiences.reduce((acc, experience) => {
      if (experience.technologies && Array.isArray(experience.technologies)) {
        acc.push(...experience.technologies);
      }
      return acc;
    }, [] as string[]);
    
    // Remove duplicates and sort alphabetically
    const uniqueTechnologies = [...new Set(allTechnologies)].sort();
    
    console.log(`✅ Found ${uniqueTechnologies.length} unique technologies in experience`);
    return uniqueTechnologies;
    
  } catch (error) {
    console.error('❌ Error fetching experience technologies:', error);
    return [];
  }
}