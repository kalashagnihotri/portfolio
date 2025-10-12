/**
 * Firestore Data Population Utility
 * 
 * Utility functions to populate Firestore with sample data
 * Run this once to set up your database with the portfolio content
 */

import { collection, addDoc, setDoc, doc } from 'firebase/firestore';
import { db, COLLECTIONS } from './config.js';
import { aboutMeData, skillsData, experienceData, projectsData } from './sampleData.js';

/**
 * Populate aboutMe collection with personal information
 */
export const populateAboutMe = async () => {
  try {
    console.log('Populating aboutMe collection...');
    
    // Use setDoc with specific document ID for aboutMe (single document)
    const aboutMeRef = doc(db, COLLECTIONS.ABOUT_ME, 'main');
    await setDoc(aboutMeRef, aboutMeData);
    
    console.log('✅ AboutMe collection populated successfully');
    return true;
  } catch (error) {
    console.error('❌ Error populating aboutMe:', error);
    throw error;
  }
};

/**
 * Populate skills collection with technical skills
 */
export const populateSkills = async () => {
  try {
    console.log('Populating skills collection...');
    
    const skillsCollection = collection(db, COLLECTIONS.SKILLS);
    
    for (const skill of skillsData) {
      await addDoc(skillsCollection, {
        ...skill,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    
    console.log(`✅ Skills collection populated with ${skillsData.length} skills`);
    return true;
  } catch (error) {
    console.error('❌ Error populating skills:', error);
    throw error;
  }
};

/**
 * Populate experience collection with work experience
 */
export const populateExperience = async () => {
  try {
    console.log('Populating experience collection...');
    
    const experienceCollection = collection(db, COLLECTIONS.EXPERIENCE);
    
    for (const exp of experienceData) {
      await addDoc(experienceCollection, {
        ...exp,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    
    console.log(`✅ Experience collection populated with ${experienceData.length} experiences`);
    return true;
  } catch (error) {
    console.error('❌ Error populating experience:', error);
    throw error;
  }
};

/**
 * Populate projects collection with portfolio projects
 */
export const populateProjects = async () => {
  try {
    console.log('Populating projects collection...');
    
    const projectsCollection = collection(db, COLLECTIONS.PROJECTS);
    
    for (const project of projectsData) {
      await addDoc(projectsCollection, {
        ...project,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    
    console.log(`✅ Projects collection populated with ${projectsData.length} projects`);
    return true;
  } catch (error) {
    console.error('❌ Error populating projects:', error);
    throw error;
  }
};

/**
 * Populate all collections at once
 */
export const populateAllCollections = async () => {
  try {
    console.log('🚀 Starting Firestore data population...');
    console.log('⚠️  Make sure your Firebase project is set up and .env file is configured');
    
    await populateAboutMe();
    await populateSkills();
    await populateExperience();
    await populateProjects();
    
    console.log('🎉 All collections populated successfully!');
    console.log('💡 Your portfolio data is now live in Firestore');
    return true;
  } catch (error) {
    console.error('💥 Error populating collections:', error);
    throw error;
  }
};

/**
 * Development helper - call this function from browser console
 * to populate your Firestore database
 */
if (typeof window !== 'undefined') {
  window.populateFirestore = populateAllCollections;
  console.log('💡 Run window.populateFirestore() in browser console to populate Firestore');
}