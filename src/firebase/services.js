/**
 * Firebase Service Functions
 * 
 * Utility functions for common Firestore operations
 * Provides abstraction layer for database interactions
 * Includes error handling and data validation
 */

import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy,
  limit,
  where
} from 'firebase/firestore';
import { db, COLLECTIONS } from './config.js';

/**
 * Fetch all documents from a collection
 * @param {string} collectionName - Firestore collection name
 * @param {object} options - Query options
 * @returns {Promise<Array>} Array of documents with IDs
 */
export const fetchCollection = async (collectionName, options = {}) => {
  try {
    const collectionRef = collection(db, collectionName);
    let queryRef = collectionRef;

    // Apply query options
    if (options.orderBy) {
      queryRef = query(queryRef, orderBy(options.orderBy, options.direction || 'asc'));
    }
    
    if (options.limit) {
      queryRef = query(queryRef, limit(options.limit));
    }

    if (options.where) {
      queryRef = query(queryRef, where(options.where.field, options.where.operator, options.where.value));
    }

    const snapshot = await getDocs(queryRef);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error(`Error fetching collection ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Fetch a single document by ID
 * @param {string} collectionName - Firestore collection name
 * @param {string} docId - Document ID
 * @returns {Promise<object|null>} Document data with ID or null if not found
 */
export const fetchDocument = async (collectionName, docId) => {
  try {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      };
    } else {
      return null;
    }
  } catch (error) {
    console.error(`Error fetching document ${docId} from ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Add a new document to a collection
 * @param {string} collectionName - Firestore collection name
 * @param {object} data - Document data
 * @returns {Promise<string>} New document ID
 */
export const addDocument = async (collectionName, data) => {
  try {
    const docRef = await addDoc(collection(db, collectionName), data);
    console.log(`Document added to ${collectionName} with ID:`, docRef.id);
    return docRef.id;
  } catch (error) {
    console.error(`Error adding document to ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Update an existing document
 * @param {string} collectionName - Firestore collection name
 * @param {string} docId - Document ID
 * @param {object} data - Updated data
 * @returns {Promise<void>}
 */
export const updateDocument = async (collectionName, docId, data) => {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, data);
    console.log(`Document ${docId} updated in ${collectionName}`);
  } catch (error) {
    console.error(`Error updating document ${docId} in ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Delete a document
 * @param {string} collectionName - Firestore collection name
 * @param {string} docId - Document ID
 * @returns {Promise<void>}
 */
export const deleteDocument = async (collectionName, docId) => {
  try {
    await deleteDoc(doc(db, collectionName, docId));
    console.log(`Document ${docId} deleted from ${collectionName}`);
  } catch (error) {
    console.error(`Error deleting document ${docId} from ${collectionName}:`, error);
    throw error;
  }
};

// Convenience functions for specific collections
export const fetchAboutMe = () => fetchCollection(COLLECTIONS.ABOUT_ME);
export const fetchSkills = () => fetchCollection(COLLECTIONS.SKILLS, { orderBy: 'category' });
export const fetchProjects = () => fetchCollection(COLLECTIONS.PROJECTS, { orderBy: 'featured', direction: 'desc' });
export const fetchExperience = () => fetchCollection(COLLECTIONS.EXPERIENCE, { orderBy: 'startDate', direction: 'desc' });