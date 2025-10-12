/**
 * Firebase Connection Test Component
 * 
 * Simple component to test Firestore connection and data availability
 * Shows connection status and available collections
 */

import React, { useEffect, useState } from 'react';
import { db, COLLECTIONS } from '../firebase/config';
import { collection, getDocs } from 'firebase/firestore';

const FirebaseTest = () => {
  const [testResults, setTestResults] = useState({
    connection: 'testing',
    collections: {}
  });

  useEffect(() => {
    const testFirebaseConnection = async () => {
      try {
        console.log('Testing Firebase connection...');
        
        // Test each collection
        const results = {};
        
        for (const [key, collectionName] of Object.entries(COLLECTIONS)) {
          try {
            const querySnapshot = await getDocs(collection(db, collectionName));
            results[collectionName] = {
              exists: true,
              docCount: querySnapshot.size,
              docs: querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            };
            console.log(`✅ ${collectionName}: ${querySnapshot.size} documents found`);
          } catch (error) {
            results[collectionName] = {
              exists: false,
              error: error.message
            };
            console.error(`❌ ${collectionName}: ${error.message}`);
          }
        }

        setTestResults({
          connection: 'success',
          collections: results
        });

      } catch (error) {
        console.error('Firebase connection failed:', error);
        setTestResults({
          connection: 'failed',
          error: error.message,
          collections: {}
        });
      }
    };

    testFirebaseConnection();
  }, []);

  return (
    <div className="fixed top-4 right-4 z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 max-w-sm">
      <h3 className="font-bold text-sm mb-2">Firebase Status</h3>
      
      <div className="space-y-2 text-xs">
        <div className={`flex items-center gap-2 ${
          testResults.connection === 'success' ? 'text-green-600' : 
          testResults.connection === 'failed' ? 'text-red-600' : 'text-yellow-600'
        }`}>
          <div className={`w-2 h-2 rounded-full ${
            testResults.connection === 'success' ? 'bg-green-500' : 
            testResults.connection === 'failed' ? 'bg-red-500' : 'bg-yellow-500'
          }`}></div>
          Connection: {testResults.connection}
        </div>

        {testResults.error && (
          <div className="text-red-600 text-xs bg-red-50 dark:bg-red-900/30 p-2 rounded">
            {testResults.error}
          </div>
        )}

        {Object.entries(testResults.collections).map(([name, result]) => (
          <div key={name} className="text-xs">
            <div className={`flex justify-between ${result.exists ? 'text-green-600' : 'text-red-600'}`}>
              <span>{name}:</span>
              <span>{result.exists ? `${result.docCount} docs` : 'missing'}</span>
            </div>
            {result.error && (
              <div className="text-red-500 text-xs ml-2">{result.error}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FirebaseTest;