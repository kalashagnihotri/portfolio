/**
 * Firebase Base Service
 * 
 * Generic Firebase operations that can be reused across different collections
 * Provides type-safe CRUD operations with error handling and caching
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
  where,
  QueryConstraint,
  FirestoreError
} from 'firebase/firestore';
import { db } from './config';
import type { FirebaseDocument, FirebaseError } from '@/types';

/**
 * Generic interface for query options
 */
interface QueryOptions {
  orderBy?: {
    field: string;
    direction?: 'asc' | 'desc';
  };
  limit?: number;
  where?: {
    field: string;
    operator: '==' | '!=' | '<' | '<=' | '>' | '>=' | 'array-contains' | 'in' | 'array-contains-any' | 'not-in';
    value: any;
  };
}

/**
 * Fetch all documents from a collection with optional filtering and sorting
 * @param collectionName - Firestore collection name
 * @param options - Query options for filtering and sorting
 * @returns Promise resolving to array of documents with IDs
 */
export const fetchCollection = async <T extends FirebaseDocument>(
  collectionName: string, 
  options: QueryOptions = {}
): Promise<T[]> => {
  try {
    const collectionRef = collection(db, collectionName);
    const constraints: QueryConstraint[] = [];

    // Apply query constraints
    if (options.orderBy) {
      constraints.push(orderBy(options.orderBy.field, options.orderBy.direction || 'asc'));
    }
    
    if (options.limit) {
      constraints.push(limit(options.limit));
    }

    if (options.where) {
      constraints.push(where(options.where.field, options.where.operator, options.where.value));
    }

    const queryRef = constraints.length > 0 ? query(collectionRef, ...constraints) : collectionRef;
    const snapshot = await getDocs(queryRef);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as T));

  } catch (error) {
    const firebaseError = error as FirestoreError;
    throw {
      code: firebaseError.code,
      message: firebaseError.message,
      stack: firebaseError.stack
    } as FirebaseError;
  }
};

/**
 * Fetch a single document by ID
 * @param collectionName - Firestore collection name
 * @param documentId - Document ID to fetch
 * @returns Promise resolving to document or null if not found
 */
export const fetchDocument = async <T extends FirebaseDocument>(
  collectionName: string, 
  documentId: string
): Promise<T | null> => {
  try {
    const docRef = doc(db, collectionName, documentId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      } as T;
    }
    
    return null;
  } catch (error) {
    const firebaseError = error as FirestoreError;
    throw {
      code: firebaseError.code,
      message: firebaseError.message,
      stack: firebaseError.stack
    } as FirebaseError;
  }
};

/**
 * Create a new document in a collection
 * @param collectionName - Firestore collection name
 * @param data - Document data to create
 * @returns Promise resolving to the created document with ID
 */
export const createDocument = async <T extends Omit<FirebaseDocument, 'id'>>(
  collectionName: string,
  data: T
): Promise<FirebaseDocument & T> => {
  try {
    const collectionRef = collection(db, collectionName);
    const docRef = await addDoc(collectionRef, {
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    return {
      id: docRef.id,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    } as FirebaseDocument & T;

  } catch (error) {
    const firebaseError = error as FirestoreError;
    throw {
      code: firebaseError.code,
      message: firebaseError.message,
      stack: firebaseError.stack
    } as FirebaseError;
  }
};

/**
 * Update an existing document
 * @param collectionName - Firestore collection name
 * @param documentId - Document ID to update
 * @param data - Partial data to update
 * @returns Promise resolving to updated document
 */
export const updateDocument = async <T extends FirebaseDocument>(
  collectionName: string,
  documentId: string,
  data: Partial<T>
): Promise<T> => {
  try {
    const docRef = doc(db, collectionName, documentId);
    await updateDoc(docRef, {
      ...data,
      updatedAt: new Date()
    });
    
    // Fetch and return the updated document
    const updatedDoc = await fetchDocument<T>(collectionName, documentId);
    if (!updatedDoc) {
      throw new Error('Document not found after update');
    }
    
    return updatedDoc;

  } catch (error) {
    const firebaseError = error as FirestoreError;
    throw {
      code: firebaseError.code,
      message: firebaseError.message,
      stack: firebaseError.stack
    } as FirebaseError;
  }
};

/**
 * Delete a document from a collection
 * @param collectionName - Firestore collection name
 * @param documentId - Document ID to delete
 * @returns Promise resolving when document is deleted
 */
export const deleteDocument = async (
  collectionName: string,
  documentId: string
): Promise<void> => {
  try {
    const docRef = doc(db, collectionName, documentId);
    await deleteDoc(docRef);
  } catch (error) {
    const firebaseError = error as FirestoreError;
    throw {
      code: firebaseError.code,
      message: firebaseError.message,
      stack: firebaseError.stack
    } as FirebaseError;
  }
};