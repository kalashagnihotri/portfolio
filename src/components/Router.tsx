/**
 * Simple Route Component
 * 
 * Minimal routing without external dependencies
 * Supports /seed page for database seeding
 */

import { useEffect, useState } from 'react';
import App from '../App';
import SeedPage from '../pages/SeedPage';

export default function Router() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    // Listen for navigation events
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Route to appropriate component
  if (currentPath === '/seed') {
    return <SeedPage />;
  }

  return <App />;
}
