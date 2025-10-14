/**
 * Client-Side Firestore Seeding Script
 * 
 * Simple seeding script that runs in the browser
 * Navigate to /seed in your app to run this
 * 
 * Usage:
 * 1. Start your dev server: npm run dev
 * 2. Navigate to http://localhost:5173/seed
 * 3. Click "Seed Database" button
 */

import { collection, doc, setDoc, writeBatch, getDocs } from 'firebase/firestore';
import { db } from '../src/lib/firebase/config';
import seedData from './seedData';

export interface SeedResult {
  success: boolean;
  message: string;
  details?: {
    collection: string;
    count: number;
  }[];
  error?: string;
}

/**
 * Clear a collection
 */
export async function clearCollection(collectionName: string): Promise<number> {
  const collectionRef = collection(db, collectionName);
  const snapshot = await getDocs(collectionRef);
  
  if (snapshot.empty) {
    return 0;
  }
  
  // Firestore has a limit of 500 operations per batch
  const batchSize = 500;
  let deletedCount = 0;
  
  for (let i = 0; i < snapshot.docs.length; i += batchSize) {
    const batch = writeBatch(db);
    const docs = snapshot.docs.slice(i, i + batchSize);
    
    docs.forEach((document) => {
      batch.delete(document.ref);
    });
    
    await batch.commit();
    deletedCount += docs.length;
  }
  
  return deletedCount;
}

/**
 * Seed a collection with data
 */
export async function seedCollection(
  collectionName: string,
  data: any[]
): Promise<number> {
  const batch = writeBatch(db);
  const collectionRef = collection(db, collectionName);
  
  data.forEach((item) => {
    // Use custom ID if provided, otherwise auto-generate
    const docRef = item.id 
      ? doc(collectionRef, item.id)
      : doc(collectionRef);
    
    // Remove the id field from the data
    const { id, ...docData } = item;
    
    batch.set(docRef, docData);
  });
  
  await batch.commit();
  return data.length;
}

/**
 * Main seeding function
 */
export async function seedDatabase(
  options: {
    clearExisting?: boolean;
    collections?: string[];
  } = {}
): Promise<SeedResult> {
  const { clearExisting = false, collections: targetCollections } = options;
  
  try {
    const allCollections = [
      { name: 'aboutMe', data: seedData.aboutMe },
      { name: 'skills', data: seedData.skills },
      { name: 'projects', data: seedData.projects },
      { name: 'experience', data: seedData.experience },
      { name: 'contact', data: seedData.contact }
    ];
    
    // Filter collections if specific ones are requested
    const collectionsToSeed = targetCollections
      ? allCollections.filter(c => targetCollections.includes(c.name))
      : allCollections;
    
    const results: { collection: string; count: number }[] = [];
    
    // Clear existing data if requested
    if (clearExisting) {
      console.log('🗑️ Clearing existing data...');
      for (const { name } of collectionsToSeed) {
        const deleted = await clearCollection(name);
        console.log(`  ✓ Cleared ${deleted} documents from ${name}`);
      }
    }
    
    // Seed data
    console.log('📝 Seeding data...');
    for (const { name, data } of collectionsToSeed) {
      const count = await seedCollection(name, data);
      console.log(`  ✓ Seeded ${count} documents to ${name}`);
      results.push({ collection: name, count });
    }
    
    const totalDocs = results.reduce((sum, r) => sum + r.count, 0);
    
    return {
      success: true,
      message: `Successfully seeded ${totalDocs} documents across ${results.length} collections`,
      details: results
    };
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    return {
      success: false,
      message: 'Failed to seed database',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Seed individual collection
 */
export async function seedSingleCollection(
  collectionName: keyof typeof seedData,
  clearExisting = false
): Promise<SeedResult> {
  try {
    const data = seedData[collectionName];
    
    if (!data) {
      return {
        success: false,
        message: `Collection ${collectionName} not found in seed data`
      };
    }
    
    if (clearExisting) {
      const deleted = await clearCollection(collectionName);
      console.log(`Cleared ${deleted} documents from ${collectionName}`);
    }
    
    const count = await seedCollection(collectionName, data);
    
    return {
      success: true,
      message: `Successfully seeded ${count} documents to ${collectionName}`,
      details: [{ collection: collectionName, count }]
    };
    
  } catch (error) {
    return {
      success: false,
      message: `Failed to seed ${collectionName}`,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Export seed data for reference
export { seedData };
