/**
 * Skills Section Component
 * 
 * Displays skills data dynamically fetched from Firestore
 * Features loading states, error handling, and real-time updates
 * 
 * @author Krish Agnihotri
 */

import React, { useState } from 'react';
import { useSkillsData, useSkillsByCategory, useTopSkills } from '@/hooks/useSkillsData';
import { SkillCategory } from '@/types/portfolio';
import { Loader } from '@/components/common/Loader';

interface SkillCardProps {
  name: string;
  proficiency: number;
  category: SkillCategory;
  icon?: string;
  description?: string;
  featured?: boolean;
}

/**
 * Individual skill card component
 */
const SkillCard: React.FC<SkillCardProps> = ({ 
  name, 
  proficiency, 
  category, 
  icon, 
  description, 
  featured 
}) => (
  <div className={`
    p-4 rounded-lg border transition-all duration-200 hover:scale-105
    ${featured 
      ? 'border-cyan-400 bg-gradient-to-br from-cyan-50 to-purple-50 dark:from-cyan-900/20 dark:to-purple-900/20' 
      : 'border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700'
    }
    hover:shadow-lg hover:border-cyan-300 dark:hover:border-cyan-500
  `}>
    <div className="flex items-center space-x-3 mb-2">
      {icon && (
        <div className="w-8 h-8 flex items-center justify-center">
          <img src={icon} alt={name} className="w-full h-full object-contain" />
        </div>
      )}
      <div className="flex-1">
        <h3 className="font-semibold text-gray-900 dark:text-white">{name}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">{category}</p>
      </div>
      {featured && (
        <span className="text-xs bg-gradient-to-r from-cyan-500 to-purple-500 text-white px-2 py-1 rounded-full">
          Featured
        </span>
      )}
    </div>
    
    {/* Proficiency bar */}
    <div className="mb-2">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600 dark:text-gray-400">Proficiency</span>
        <span className="font-medium text-gray-900 dark:text-white">{proficiency}%</span>
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div 
          className="bg-gradient-to-r from-cyan-500 to-purple-500 h-2 rounded-full transition-all duration-500"
          style={{ width: `${proficiency}%` }}
        />
      </div>
    </div>
    
    {description && (
      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{description}</p>
    )}
  </div>
);

/**
 * Error message component
 */
const ErrorMessage: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div className="text-center py-8 px-4">
    <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full mb-4">
      <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 19c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    </div>
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Unable to load skills</h3>
    <p className="text-gray-600 dark:text-gray-400 mb-4">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="inline-flex items-center px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white font-medium rounded-lg transition-colors"
      >
        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Try Again
      </button>
    )}
  </div>
);

/**
 * Empty state component
 */
const EmptyState: React.FC = () => (
  <div className="text-center py-12 px-4">
    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
      <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    </div>
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No skills found</h3>
    <p className="text-gray-600 dark:text-gray-400">Skills data will appear here when available.</p>
  </div>
);

/**
 * Main Skills section component
 */
export const SkillsSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | undefined>(undefined);
  const [viewMode, setViewMode] = useState<'all' | 'featured' | 'top' | 'category'>('all');

  // Data hooks with different configurations
  const { 
    data: allSkills, 
    isLoading: allLoading, 
    error: allError, 
    refetch: refetchAll,
    isRealTime 
  } = useSkillsData({ 
    category: selectedCategory,
    featuredOnly: viewMode === 'featured',
    realTime: true 
  });

  const { 
    data: skillsByCategory, 
    isLoading: categoryLoading 
  } = useSkillsByCategory({ 
    enabled: viewMode === 'category' 
  });

  const { 
    data: topSkills, 
    isLoading: topLoading 
  } = useTopSkills(6, { 
    enabled: viewMode === 'top' 
  });

  // Determine which data to display
  const getDisplayData = () => {
    switch (viewMode) {
      case 'category':
        return Object.values(skillsByCategory).flat();
      case 'top':
        return topSkills;
      default:
        return allSkills;
    }
  };

  const displayData = getDisplayData();
  const isLoading = allLoading || categoryLoading || topLoading;
  const error = allError;

  // Category options for filter
  const categories: SkillCategory[] = [
    'frontend', 'backend', 'mobile', 'database', 'devops', 'design', 'tools', 'languages'
  ];

  if (isLoading) {
    return (
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Skills & Technologies</h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">Loading skills data...</p>
          </div>
          <div className="flex justify-center">
            <Loader variant="spinner" size="lg" />
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Skills & Technologies</h2>
          </div>
          <ErrorMessage 
            message={error.message || 'Failed to load skills data'} 
            onRetry={refetchAll}
          />
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 px-6 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Skills & Technologies
            {isRealTime && (
              <span className="ml-2 text-sm bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400 px-2 py-1 rounded-full">
                Live
              </span>
            )}
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            My technical expertise and proficiency levels
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <div className="flex gap-2">
            {(['all', 'featured', 'top', 'category'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  viewMode === mode
                    ? 'bg-cyan-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {mode === 'all' && 'All Skills'}
                {mode === 'featured' && 'Featured'}
                {mode === 'top' && 'Top Skills'}
                {mode === 'category' && 'By Category'}
              </button>
            ))}
          </div>

          {/* Category Filter */}
          {(viewMode === 'all' || viewMode === 'featured') && (
            <select
              value={selectedCategory || ''}
              onChange={(e) => setSelectedCategory(e.target.value as SkillCategory || undefined)}
              className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Skills Grid */}
        {displayData.length === 0 ? (
          <EmptyState />
        ) : viewMode === 'category' && Object.keys(skillsByCategory).length > 0 ? (
          // Category view - grouped display
          <div className="space-y-8">
            {Object.entries(skillsByCategory).map(([category, skills]) => (
              skills.length > 0 && (
                <div key={category}>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 capitalize">
                    {category} ({skills.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {skills.map((skill) => (
                      <SkillCard
                        key={skill.id}
                        name={skill.name}
                        proficiency={skill.proficiency}
                        category={skill.category}
                        icon={skill.icon}
                        description={skill.description}
                        featured={skill.featured}
                      />
                    ))}
                  </div>
                </div>
              )
            ))}
          </div>
        ) : (
          // Regular grid view
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayData.map((skill) => (
              <SkillCard
                key={skill.id}
                name={skill.name}
                proficiency={skill.proficiency}
                category={skill.category}
                icon={skill.icon}
                description={skill.description}
                featured={skill.featured}
              />
            ))}
          </div>
        )}

        {/* Data info */}
        <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          Showing {displayData.length} skill{displayData.length !== 1 ? 's' : ''}
          {selectedCategory && ` in ${selectedCategory}`}
          {isRealTime && ' • Updates in real-time'}
        </div>
      </div>
    </section>
  );
};