/**
 * Firestore Seeding Script
 * 
 * Uploads seed data to Firestore database
 * Run with: npm run seed
 * 
 * Features:
 * - Batch operations for efficiency
 * - Progress logging
 * - Error handling
 * - Dry run mode for testing
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import seedData from './seedData';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Configuration
const DRY_RUN = process.argv.includes('--dry-run');
const CLEAR_EXISTING = process.argv.includes('--clear');
const VERBOSE = process.argv.includes('--verbose');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

function log(message: string, color: string = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function logSuccess(message: string) {
  log(`✓ ${message}`, colors.green);
}

function logWarning(message: string) {
  log(`⚠ ${message}`, colors.yellow);
}

function logError(message: string) {
  log(`✗ ${message}`, colors.red);
}

function logInfo(message: string) {
  log(`ℹ ${message}`, colors.cyan);
}

// Initialize Firebase Admin
let db: FirebaseFirestore.Firestore;

try {
  // Option 1: Using service account key file (recommended for local development)
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  
  if (serviceAccountPath && !DRY_RUN) {
    const serviceAccount = require(path.resolve(__dirname, '..', serviceAccountPath));
    
    initializeApp({
      credential: cert(serviceAccount)
    });
    
    logSuccess('Firebase Admin initialized with service account');
  } 
  // Option 2: Using environment variables
  else if (process.env.VITE_FIREBASE_PROJECT_ID && !DRY_RUN) {
    initializeApp({
      projectId: process.env.VITE_FIREBASE_PROJECT_ID
    });
    
    logSuccess('Firebase Admin initialized with project ID');
  } else if (!DRY_RUN) {
    throw new Error('Missing Firebase credentials');
  }
  
  if (!DRY_RUN) {
    db = getFirestore();
  }
} catch (error) {
  if (!DRY_RUN) {
    logError(`Failed to initialize Firebase: ${error instanceof Error ? error.message : 'Unknown error'}`);
    process.exit(1);
  }
}

/**
 * Clear a collection
 */
async function clearCollection(collectionName: string): Promise<void> {
  if (DRY_RUN) {
    logInfo(`[DRY RUN] Would clear collection: ${collectionName}`);
    return;
  }
  
  const collectionRef = db.collection(collectionName);
  const snapshot = await collectionRef.get();
  
  if (snapshot.empty) {
    logInfo(`Collection ${collectionName} is already empty`);
    return;
  }
  
  const batchSize = 500;
  const batches = [];
  
  for (let i = 0; i < snapshot.docs.length; i += batchSize) {
    const batch = db.batch();
    const docs = snapshot.docs.slice(i, i + batchSize);
    
    docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    batches.push(batch.commit());
  }
  
  await Promise.all(batches);
  logSuccess(`Cleared ${snapshot.docs.length} documents from ${collectionName}`);
}

/**
 * Seed a collection with data
 */
async function seedCollection(
  collectionName: string, 
  data: any[]
): Promise<void> {
  if (DRY_RUN) {
    logInfo(`[DRY RUN] Would seed ${data.length} documents to ${collectionName}`);
    if (VERBOSE) {
      data.forEach((doc, i) => {
        console.log(`  ${i + 1}. ${JSON.stringify(doc).substring(0, 100)}...`);
      });
    }
    return;
  }
  
  const batch = db.batch();
  const collectionRef = db.collection(collectionName);
  
  data.forEach((item) => {
    // Use custom ID if provided, otherwise auto-generate
    const docRef = item.id 
      ? collectionRef.doc(item.id)
      : collectionRef.doc();
    
    // Remove the id field from the data if it exists
    const { id, ...docData } = item;
    
    batch.set(docRef, docData);
    
    if (VERBOSE) {
      logInfo(`  Adding document: ${item.id || docRef.id}`);
    }
  });
  
  await batch.commit();
  logSuccess(`Seeded ${data.length} documents to ${collectionName}`);
}

/**
 * Main seeding function
 */
async function seedDatabase() {
  log('\n' + '='.repeat(60), colors.bright);
  log('  Firestore Database Seeding Script', colors.bright);
  log('='.repeat(60) + '\n', colors.bright);
  
  if (DRY_RUN) {
    logWarning('Running in DRY RUN mode - no changes will be made\n');
  }
  
  if (CLEAR_EXISTING && !DRY_RUN) {
    logWarning('CLEAR mode enabled - existing data will be deleted\n');
  }
  
  try {
    const collections = [
      { name: 'aboutMe', data: seedData.aboutMe },
      { name: 'skills', data: seedData.skills },
      { name: 'projects', data: seedData.projects },
      { name: 'experience', data: seedData.experience },
      { name: 'contact', data: seedData.contact }
    ];
    
    // Clear existing data if requested
    if (CLEAR_EXISTING) {
      log('\n📝 Clearing existing data...', colors.bright);
      for (const { name } of collections) {
        await clearCollection(name);
      }
    }
    
    // Seed data
    log('\n📝 Seeding data...', colors.bright);
    for (const { name, data } of collections) {
      log(`\n${name}:`, colors.bright);
      await seedCollection(name, data);
    }
    
    // Summary
    log('\n' + '='.repeat(60), colors.bright);
    log('  Seeding Summary', colors.bright);
    log('='.repeat(60), colors.bright);
    
    collections.forEach(({ name, data }) => {
      log(`${name.padEnd(20)} ${data.length} documents`, colors.cyan);
    });
    
    const totalDocs = collections.reduce((sum, { data }) => sum + data.length, 0);
    log(`${'TOTAL'.padEnd(20)} ${totalDocs} documents`, colors.green);
    
    if (DRY_RUN) {
      log('\n⚠️  This was a dry run. No changes were made.', colors.yellow);
      log('   Run without --dry-run to actually seed the database.\n', colors.gray);
    } else {
      log('\n✅ Database seeding completed successfully!\n', colors.green);
    }
    
  } catch (error) {
    logError(`\n❌ Seeding failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    if (VERBOSE && error instanceof Error) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

// Run the seeding script
seedDatabase()
  .then(() => {
    if (!DRY_RUN) {
      process.exit(0);
    }
  })
  .catch((error) => {
    logError(`Fatal error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    process.exit(1);
  });
