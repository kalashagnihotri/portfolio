/**
 * About Me Collection Queries
 * 
 * Queries for personal information, timeline, and profile data
 */

import { fetchCollection, updateDocument } from '../base';
import { COLLECTIONS } from '../config';
import type { AboutData } from '@/types';

/**
 * Fetch the about me profile (assuming single document)
 * @returns Promise resolving to about data or null
 */
export const getAboutData = async (): Promise<AboutData | null> => {
  const aboutData = await fetchCollection<AboutData>(COLLECTIONS.ABOUT_ME, {
    limit: 1
  });

  return aboutData.length > 0 ? aboutData[0] : null;
};

/**
 * Update the about me profile
 * @param updates - Partial about data to update
 * @returns Promise resolving to updated about data
 */
export const updateAboutData = async (updates: Partial<AboutData>): Promise<AboutData | null> => {
  const currentData = await getAboutData();
  
  if (!currentData) {
    throw new Error('About data not found');
  }

  return updateDocument<AboutData>(COLLECTIONS.ABOUT_ME, currentData.id, updates);
};