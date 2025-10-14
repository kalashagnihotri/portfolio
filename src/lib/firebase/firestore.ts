/**
 * Firestore Utility Functions
 * 
 * Type-safe helper functions for Firestore operations including:
 * - Collection document retrieval with error handling
 * - Single document fetching with type conversion
 * - Real-time listeners with proper cleanup
 * - Comprehensive error logging and fallback handling
 * 
 * @author Kalash Agnihotri
 */

import {
  collection,
  doc,
  getDocs,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  QuerySnapshot,
  DocumentSnapshot,
  DocumentData,
  QueryDocumentSnapshot,
  Unsubscribe,
  FirestoreError
} from 'firebase/firestore';
import { db } from './config';

/**
 * Interface for Firestore document with ID
 */
export interface FirestoreDocument {
  id: string;
  [key: string]: any;
}

/**
 * Generic type for Firestore converter
 */
export interface FirestoreConverter<T> {
  toFirestore: (data: T) => DocumentData;
  fromFirestore: (snapshot: QueryDocumentSnapshot<DocumentData>) => T;
}

/**
 * Creates a type-safe Firestore converter
 */
export function createConverter<T extends FirestoreDocument>(): FirestoreConverter<T> {
  return {
    toFirestore: (data: T) => {
      const { id, ...rest } = data;
      return rest;
    },
    fromFirestore: (snapshot: QueryDocumentSnapshot<DocumentData>): T => {
      const data = snapshot.data();
      return {
        id: snapshot.id,
        ...data
      } as T;
    }
  };
}

/**
 * Fetches all documents from a collection with type safety
 * 
 * @param collectionName - Name of the Firestore collection
 * @param orderByField - Optional field to order results by
 * @param orderDirection - Sort direction (asc/desc)
 * @returns Promise resolving to array of typed documents
 */
export async function getCollectionDocs<T extends FirestoreDocument>(
  collectionName: string,
  orderByField?: string,
  orderDirection?: 'asc' | 'desc'
): Promise<T[]> {
  try {
    console.log(`📥 Fetching documents from collection: ${collectionName}`);
    
    const collectionRef = collection(db, collectionName);
    const converter = createConverter<T>();
    
    // Build query with optional ordering
    let firestoreQuery = query(collectionRef).withConverter(converter);
    
    if (orderByField) {
      firestoreQuery = query(
        collectionRef,
        orderBy(orderByField, orderDirection || 'asc')
      ).withConverter(converter);
    }
    
    const querySnapshot: QuerySnapshot<T> = await getDocs(firestoreQuery);
    
    const documents: T[] = querySnapshot.docs.map(doc => doc.data());
    
    console.log(`✅ Successfully fetched ${documents.length} documents from ${collectionName}`);
    return documents;
    
  } catch (error) {
    const firestoreError = error as FirestoreError;
    console.error(`❌ Error fetching collection ${collectionName}:`, {
      code: firestoreError.code,
      message: firestoreError.message,
      stack: firestoreError.stack
    });
    
    // Return empty array instead of throwing to prevent UI crashes
    return [];
  }
}

/**
 * Fetches a single document by ID with type safety
 * 
 * @param collectionName - Name of the Firestore collection
 * @param docId - Document ID to fetch
 * @returns Promise resolving to typed document or null if not found
 */
export async function getDocument<T extends FirestoreDocument>(
  collectionName: string, 
  docId: string
): Promise<T | null> {
  try {
    console.log(`📥 Fetching document: ${collectionName}/${docId}`);
    
    const docRef = doc(db, collectionName, docId);
    const converter = createConverter<T>();
    const docSnapshot: DocumentSnapshot<T> = await getDoc(docRef.withConverter(converter));
    
    if (docSnapshot.exists()) {
      const document = docSnapshot.data();
      console.log(`✅ Successfully fetched document: ${collectionName}/${docId}`);
      return document;
    } else {
      console.warn(`⚠️ Document not found: ${collectionName}/${docId}`);
      return null;
    }
    
  } catch (error) {
    const firestoreError = error as FirestoreError;
    console.error(`❌ Error fetching document ${collectionName}/${docId}:`, {
      code: firestoreError.code,
      message: firestoreError.message,
      stack: firestoreError.stack
    });
    
    return null;
  }
}

/**
 * Sets up real-time listener for collection changes
 * 
 * @param collectionName - Name of the Firestore collection
 * @param callback - Function called when data changes
 * @param orderByField - Optional field to order results by
 * @param orderDirection - Sort direction (asc/desc)
 * @returns Unsubscribe function to stop listening
 */
export function listenToCollection<T extends FirestoreDocument>(
  collectionName: string,
  callback: (documents: T[], error?: FirestoreError) => void,
  orderByField?: string,
  orderDirection?: 'asc' | 'desc'
): Unsubscribe {
  console.log(`🔄 Setting up real-time listener for collection: ${collectionName}`);
  
  const collectionRef = collection(db, collectionName);
  const converter = createConverter<T>();
  
  // Build query with optional ordering
  let firestoreQuery = query(collectionRef).withConverter(converter);
  
  if (orderByField) {
    firestoreQuery = query(
      collectionRef,
      orderBy(orderByField, orderDirection || 'asc')
    ).withConverter(converter);
  }
  
  return onSnapshot(
    firestoreQuery,
    (querySnapshot: QuerySnapshot<T>) => {
      try {
        const documents: T[] = querySnapshot.docs.map(doc => doc.data());
        console.log(`🔄 Real-time update for ${collectionName}: ${documents.length} documents`);
        callback(documents);
      } catch (error) {
        console.error(`❌ Error processing real-time update for ${collectionName}:`, error);
        callback([], error as FirestoreError);
      }
    },
    (error: FirestoreError) => {
      console.error(`❌ Real-time listener error for ${collectionName}:`, {
        code: error.code,
        message: error.message
      });
      callback([], error);
    }
  );
}

/**
 * Sets up real-time listener for single document changes
 * 
 * @param collectionName - Name of the Firestore collection
 * @param docId - Document ID to listen to
 * @param callback - Function called when document changes
 * @returns Unsubscribe function to stop listening
 */
export function listenToDocument<T extends FirestoreDocument>(
  collectionName: string,
  docId: string,
  callback: (document: T | null, error?: FirestoreError) => void
): Unsubscribe {
  console.log(`🔄 Setting up real-time listener for document: ${collectionName}/${docId}`);
  
  const docRef = doc(db, collectionName, docId);
  const converter = createConverter<T>();
  
  return onSnapshot(
    docRef.withConverter(converter),
    (docSnapshot: DocumentSnapshot<T>) => {
      try {
        if (docSnapshot.exists()) {
          const document = docSnapshot.data();
          console.log(`🔄 Real-time update for document: ${collectionName}/${docId}`);
          callback(document);
        } else {
          console.warn(`⚠️ Real-time update: Document not found: ${collectionName}/${docId}`);
          callback(null);
        }
      } catch (error) {
        console.error(`❌ Error processing real-time document update:`, error);
        callback(null, error as FirestoreError);
      }
    },
    (error: FirestoreError) => {
      console.error(`❌ Real-time document listener error for ${collectionName}/${docId}:`, {
        code: error.code,
        message: error.message
      });
      callback(null, error);
    }
  );
}

/**
 * Utility function to handle Firestore errors gracefully
 */
export function handleFirestoreError(error: FirestoreError, context: string): void {
  const errorMessages: { [key: string]: string } = {
    'permission-denied': 'Permission denied. Check Firestore security rules.',
    'unavailable': 'Firestore service is currently unavailable. Please try again.',
    'not-found': 'Requested data not found.',
    'already-exists': 'Document already exists.',
    'resource-exhausted': 'Quota exceeded. Please try again later.',
    'unauthenticated': 'Authentication required for this operation.'
  };
  
  const userMessage = errorMessages[error.code] || `An error occurred: ${error.message}`;
  
  console.error(`❌ Firestore Error in ${context}:`, {
    code: error.code,
    message: error.message,
    userMessage,
    stack: error.stack
  });
}