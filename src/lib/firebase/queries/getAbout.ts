/**
 * About Data Queries
 * 
 * Functions to fetch and listen to about/personal information data
 * Handles both one-time fetches and real-time updates from Firestore
 * 
 * @author Kalash Agnihotri
 */

import { Unsubscribe, FirestoreError } from 'firebase/firestore';
import { getDocument, getCollectionDocs, listenToCollection } from '../firestore';
import { AboutData } from '@/types/portfolio';
import { COLLECTIONS } from '../config';

/**
 * Fetches about data from Firestore
 * Handles both single document (about) and collection approach
 * 
 * @returns Promise resolving to AboutData or null
 */
export async function fetchAboutData(): Promise<AboutData | null> {
  try {
    console.log('📋 Fetching about data from Firestore...');
    
    // First try to get a single document with a known ID (e.g., 'main', 'profile')
    const commonIds = ['main', 'profile', 'about', 'me'];
    
    for (const docId of commonIds) {
      const aboutDoc = await getDocument<AboutData>(COLLECTIONS.ABOUT_ME, docId);
      if (aboutDoc) {
        console.log(`✅ Found about document with ID: ${docId}`);
        return aboutDoc;
      }
    }
    
    // If no document found with common IDs, get the first document from collection
    const aboutCollection = await getCollectionDocs<AboutData>(COLLECTIONS.ABOUT_ME);
    
    if (aboutCollection.length > 0) {
      console.log(`✅ Retrieved about data from collection (${aboutCollection.length} documents found)`);
      return aboutCollection[0]; // Return the first document
    }
    
    console.warn('⚠️ No about data found in Firestore');
    return null;
    
  } catch (error) {
    console.error('❌ Error fetching about data:', error);
    return null;
  }
}

/**
 * Sets up real-time listener for about data changes
 * Automatically detects whether to use document or collection approach
 * 
 * @param callback - Function called when about data changes
 * @returns Unsubscribe function to stop listening
 */
export function listenToAboutData(
  callback: (data: AboutData | null, error?: FirestoreError) => void
): Unsubscribe {
  console.log('🔄 Setting up real-time listener for about data...');
  
  // We'll listen to the collection and return the first document
  return listenToCollection<AboutData>(
    COLLECTIONS.ABOUT_ME,
    (documents: AboutData[], error?: FirestoreError) => {
      if (error) {
        console.error('❌ Real-time listener error for about data:', error);
        callback(null, error);
        return;
      }
      
      if (documents.length > 0) {
        console.log('🔄 About data updated via real-time listener');
        callback(documents[0]);
      } else {
        console.warn('⚠️ No about documents found in real-time update');
        callback(null);
      }
    }
  );
}

/**
 * Fetches about data with retry mechanism
 * Useful for handling temporary network issues
 * 
 * @param maxRetries - Maximum number of retry attempts
 * @param retryDelay - Delay between retries in milliseconds
 * @returns Promise resolving to AboutData or null
 */
export async function fetchAboutDataWithRetry(
  maxRetries: number = 3,
  retryDelay: number = 1000
): Promise<AboutData | null> {
  let lastError: Error | null = null;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🔄 Fetching about data (attempt ${attempt}/${maxRetries})...`);
      
      const aboutData = await fetchAboutData();
      
      if (aboutData) {
        console.log(`✅ Successfully fetched about data on attempt ${attempt}`);
        return aboutData;
      }
      
      // If no data found, don't retry
      if (attempt === maxRetries) {
        console.warn('⚠️ No about data found after all retry attempts');
        return null;
      }
      
    } catch (error) {
      lastError = error as Error;
      console.error(`❌ Attempt ${attempt} failed:`, error);
      
      if (attempt < maxRetries) {
        console.log(`⏳ Retrying in ${retryDelay}ms...`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
        retryDelay *= 2; // Exponential backoff
      }
    }
  }
  
  console.error('❌ All retry attempts failed for about data:', lastError);
  return null;
}

/**
 * Validates about data structure
 * Ensures all required fields are present and valid
 * 
 * @param data - About data to validate
 * @returns Boolean indicating if data is valid
 */
export function validateAboutData(data: any): data is AboutData {
  if (!data || typeof data !== 'object') {
    console.error('❌ About data validation failed: Invalid data structure');
    return false;
  }
  
  const requiredFields = ['id', 'name', 'title', 'description'];
  const missingFields = requiredFields.filter(field => !data[field]);
  
  if (missingFields.length > 0) {
    console.error(`❌ About data validation failed: Missing fields: ${missingFields.join(', ')}`);
    return false;
  }
  
  console.log('✅ About data validation passed');
  return true;
}