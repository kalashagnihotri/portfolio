/**
 * Firebase Configuration and Initialization
 * 
 * Configures Firebase app, Firestore database, and analytics
 * Uses environment variables for secure configuration management
 * Exports initialized services for use throughout the application
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Firebase configuration using environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Validate required environment variables
const requiredEnvVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN', 
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID'
];

const missingVars = requiredEnvVars.filter(varName => !import.meta.env[varName]);
if (missingVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

// Initialize Analytics (only in production)
let analytics = null;
if (import.meta.env.PROD && typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

// Connect to Firestore emulator in development (only if explicitly enabled)
if (import.meta.env.DEV && import.meta.env.VITE_USE_FIRESTORE_EMULATOR === 'true') {
  try {
    connectFirestoreEmulator(db, 'localhost', 8080);
    console.log('Connected to Firestore emulator');
  } catch (error) {
    console.log('Firestore emulator connection failed, using production:', (error as Error).message);
  }
} else {
  console.log('Using production Firestore database');
}

// Export Firebase services
export { app, db, analytics };

// Export Firestore collections for easy reference
export const COLLECTIONS = {
  ABOUT_ME: 'aboutMe',
  SKILLS: 'skills', 
  EXPERIENCE: 'experience',
  PROJECTS: 'projects',
  CONTACT: 'contact'
} as const;

// Log successful Firebase initialization
console.log('Firebase initialized successfully', {
  projectId: firebaseConfig.projectId,
  environment: import.meta.env.MODE
});