/**
 * Contact Collection Queries
 * 
 * Queries for contact information and availability status
 */

import { fetchCollection, updateDocument } from '../base';
import { COLLECTIONS } from '../config';
import type { ContactInfo } from '@/types';

/**
 * Fetch the contact information (assuming single document)
 * @returns Promise resolving to contact info or null
 */
export const getContactInfo = async (): Promise<ContactInfo | null> => {
  const contactData = await fetchCollection<ContactInfo>(COLLECTIONS.CONTACT, {
    limit: 1
  });

  return contactData.length > 0 ? contactData[0] : null;
};

/**
 * Update contact information
 * @param updates - Partial contact data to update
 * @returns Promise resolving to updated contact info
 */
export const updateContactInfo = async (updates: Partial<ContactInfo>): Promise<ContactInfo | null> => {
  const currentData = await getContactInfo();
  
  if (!currentData) {
    throw new Error('Contact info not found');
  }

  return updateDocument<ContactInfo>(COLLECTIONS.CONTACT, currentData.id, updates);
};