/**
 * React Query Hooks for Firebase Data
 * 
 * Custom hooks for fetching and mutating Firestore data with React Query
 * Provides optimized caching, loading states, and error handling
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  getAboutData,
  getSkills,
  getSkillsByCategory,
  getSkillsStats,
  getProjects,
  getFeaturedProjects,
  getProjectsByCategory,
  searchProjects,
  getProjectStats,
  getExperience,
  getCurrentExperience,
  getExperienceByType,
  getTotalExperienceYears,
  getContactInfo
} from '@/lib/firebase';
import { QUERY_KEYS } from './config';
import type { 
  SkillCategory, 
  ProjectCategory,
  ProjectStatus,
  ExperienceType
} from '@/types';

/**
 * Hook for fetching about data
 */
export const useAboutData = () => {
  return useQuery({
    queryKey: QUERY_KEYS.about,
    queryFn: getAboutData,
    staleTime: 10 * 60 * 1000 // 10 minutes - static content
  });
};

/**
 * Hook for fetching all skills
 */
export const useSkills = (
  category?: SkillCategory, 
  featuredOnly: boolean = false
) => {
  return useQuery({
    queryKey: category 
      ? QUERY_KEYS.skills.byCategory(category)
      : featuredOnly 
        ? QUERY_KEYS.skills.featured 
        : QUERY_KEYS.skills.all,
    queryFn: () => getSkills(category, featuredOnly),
    staleTime: 5 * 60 * 1000 // 5 minutes
  });
};

/**
 * Hook for fetching skills grouped by category
 */
export const useSkillsByCategory = () => {
  return useQuery({
    queryKey: ['skills', 'by-category'],
    queryFn: getSkillsByCategory,
    staleTime: 5 * 60 * 1000
  });
};

/**
 * Hook for fetching skills statistics
 */
export const useSkillsStats = () => {
  return useQuery({
    queryKey: QUERY_KEYS.skills.stats,
    queryFn: getSkillsStats,
    staleTime: 15 * 60 * 1000 // 15 minutes - stats change less frequently
  });
};

/**
 * Hook for fetching projects
 */
export const useProjects = (
  category?: ProjectCategory,
  status?: ProjectStatus,
  featuredOnly: boolean = false
) => {
  const queryKey = featuredOnly
    ? QUERY_KEYS.projects.featured
    : category
      ? QUERY_KEYS.projects.byCategory(category)
      : status
        ? QUERY_KEYS.projects.byStatus(status)
        : QUERY_KEYS.projects.all;

  return useQuery({
    queryKey,
    queryFn: () => getProjects(category, status, featuredOnly),
    staleTime: 5 * 60 * 1000
  });
};

/**
 * Hook for fetching featured projects
 */
export const useFeaturedProjects = (limit: number = 6) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.projects.featured, limit],
    queryFn: () => getFeaturedProjects(limit),
    staleTime: 10 * 60 * 1000 // Featured projects change less frequently
  });
};

/**
 * Hook for fetching projects by category
 */
export const useProjectsByCategory = () => {
  return useQuery({
    queryKey: ['projects', 'by-category'],
    queryFn: getProjectsByCategory,
    staleTime: 5 * 60 * 1000
  });
};

/**
 * Hook for searching projects
 */
export const useProjectSearch = (searchTerm: string) => {
  return useQuery({
    queryKey: QUERY_KEYS.projects.search(searchTerm),
    queryFn: () => searchProjects(searchTerm),
    enabled: searchTerm.length > 2, // Only search with 3+ characters
    staleTime: 2 * 60 * 1000 // 2 minutes for search results
  });
};

/**
 * Hook for fetching project statistics
 */
export const useProjectStats = () => {
  return useQuery({
    queryKey: QUERY_KEYS.projects.stats,
    queryFn: getProjectStats,
    staleTime: 15 * 60 * 1000
  });
};

/**
 * Hook for fetching experience
 */
export const useExperience = (
  type?: ExperienceType,
  currentOnly: boolean = false
) => {
  const queryKey = currentOnly
    ? QUERY_KEYS.experience.current
    : type
      ? QUERY_KEYS.experience.byType(type)
      : QUERY_KEYS.experience.all;

  return useQuery({
    queryKey,
    queryFn: () => getExperience(type, currentOnly),
    staleTime: 10 * 60 * 1000 // Experience changes less frequently
  });
};

/**
 * Hook for fetching current experience
 */
export const useCurrentExperience = () => {
  return useQuery({
    queryKey: QUERY_KEYS.experience.current,
    queryFn: getCurrentExperience,
    staleTime: 30 * 60 * 1000 // Current positions change rarely
  });
};

/**
 * Hook for fetching experience by type
 */
export const useExperienceByType = () => {
  return useQuery({
    queryKey: ['experience', 'by-type'],
    queryFn: getExperienceByType,
    staleTime: 10 * 60 * 1000
  });
};

/**
 * Hook for calculating total experience years
 */
export const useTotalExperienceYears = (type?: ExperienceType) => {
  return useQuery({
    queryKey: type 
      ? [...QUERY_KEYS.experience.years, type]
      : QUERY_KEYS.experience.years,
    queryFn: () => getTotalExperienceYears(type),
    staleTime: 60 * 60 * 1000 // 1 hour - calculation rarely changes
  });
};

/**
 * Hook for fetching contact information
 */
export const useContactInfo = () => {
  return useQuery({
    queryKey: QUERY_KEYS.contact,
    queryFn: getContactInfo,
    staleTime: 30 * 60 * 1000 // Contact info changes rarely
  });
};

/**
 * Hook for prefetching data on route navigation
 */
export const usePrefetchPortfolioData = () => {
  const queryClient = useQueryClient();

  const prefetchAll = async () => {
    // Prefetch critical data
    await Promise.all([
      queryClient.prefetchQuery({
        queryKey: QUERY_KEYS.about,
        queryFn: getAboutData
      }),
      queryClient.prefetchQuery({
        queryKey: QUERY_KEYS.skills.featured,
        queryFn: () => getSkills(undefined, true)
      }),
      queryClient.prefetchQuery({
        queryKey: QUERY_KEYS.projects.featured,
        queryFn: () => getFeaturedProjects(6)
      }),
      queryClient.prefetchQuery({
        queryKey: QUERY_KEYS.experience.current,
        queryFn: getCurrentExperience
      })
    ]);
  };

  return { prefetchAll };
};

/**
 * Hook for managing cache invalidation
 */
export const useCacheManager = () => {
  const queryClient = useQueryClient();

  const invalidateSkills = () => 
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.skills.all });

  const invalidateProjects = () => 
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.all });

  const invalidateExperience = () => 
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.experience.all });

  const invalidateAll = () => {
    queryClient.invalidateQueries();
  };

  const clearCache = () => {
    queryClient.clear();
  };

  return {
    invalidateSkills,
    invalidateProjects,
    invalidateExperience,
    invalidateAll,
    clearCache
  };
};