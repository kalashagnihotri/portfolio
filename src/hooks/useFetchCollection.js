/**
 * Custom hook for fetching Firestore collections
 * 
 * Provides loading, error, and empty states for dynamic content
 * Includes retry functionality and proper error handling
 * Optimized for performance with memoization and cleanup
 */

import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config.js';

/**
 * Hook for fetching data from a Firestore collection
 * @param {string} collectionName - Name of the Firestore collection
 * @param {object} options - Optional configuration
 * @param {string} options.orderByField - Field to order by
 * @param {string} options.orderDirection - 'asc' or 'desc'
 * @param {boolean} options.enabled - Whether to fetch data immediately
 * @returns {object} { data, loading, error, isEmpty, retry }
 */
export const useFetchCollection = (collectionName, options = {}) => {
  const { 
    orderByField = null, 
    orderDirection = 'asc',
    enabled = true 
  } = options;

  // State management
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch function with error handling
  const fetchData = useCallback(async () => {
    if (!collectionName || !enabled) return;

    setLoading(true);
    setError(null);

    try {
      console.log(`Fetching collection: ${collectionName}`);
      
      // Create base collection reference
      const collectionRef = collection(db, collectionName);
      
      // Add ordering if specified
      const queryRef = orderByField 
        ? query(collectionRef, orderBy(orderByField, orderDirection))
        : collectionRef;

      // Execute query
      const querySnapshot = await getDocs(queryRef);
      
      // Transform data with document IDs
      const fetchedData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      console.log(`Fetched ${fetchedData.length} items from ${collectionName}`);
      setData(fetchedData);
      
    } catch (err) {
      console.error(`Error fetching ${collectionName}:`, err);
      
      // Set user-friendly error message
      const errorMessage = err.code === 'permission-denied' 
        ? 'Access denied. Please check your permissions.'
        : err.code === 'unavailable'
        ? 'Service temporarily unavailable. Please try again.'
        : 'Failed to load content. Please check your connection.';
        
      setError({
        message: errorMessage,
        code: err.code,
        original: err
      });
      
      // Keep existing data on error to prevent UI flash
      // setData([]);
      
    } finally {
      setLoading(false);
    }
  }, [collectionName, orderByField, orderDirection, enabled]);

  // Retry function for error recovery
  const retry = useCallback(() => {
    setError(null);
    fetchData();
  }, [fetchData]);

  // Fetch data on mount and dependency changes
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Return hook interface
  return {
    data,
    loading,
    error,
    isEmpty: data.length === 0 && !loading && !error,
    retry,
    refetch: fetchData // Alias for manual refetching
  };
};