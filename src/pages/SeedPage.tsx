/**
 * Database Seed Page
 * 
 * UI for seeding Firestore database from the browser
 * Navigate to /seed to access this page
 * 
 * Features:
 * - Seed all collections or individual ones
 * - Clear existing data option
 * - Progress tracking
 * - Success/error feedback
 */

import { useState } from 'react';
import { seedDatabase, seedSingleCollection, seedData, type SeedResult } from '../../scripts/seedClient';

export default function SeedPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SeedResult | null>(null);
  const [clearExisting, setClearExisting] = useState(false);

  const handleSeedAll = async () => {
    setLoading(true);
    setResult(null);
    
    const seedResult = await seedDatabase({ clearExisting });
    
    setResult(seedResult);
    setLoading(false);
  };

  const handleSeedCollection = async (collectionName: keyof typeof seedData) => {
    setLoading(true);
    setResult(null);
    
    const seedResult = await seedSingleCollection(collectionName, clearExisting);
    
    setResult(seedResult);
    setLoading(false);
  };

  const collections = [
    { name: 'aboutMe' as const, label: 'About Me', count: seedData.aboutMe.length, icon: '👤' },
    { name: 'skills' as const, label: 'Skills', count: seedData.skills.length, icon: '💡' },
    { name: 'projects' as const, label: 'Projects', count: seedData.projects.length, icon: '🚀' },
    { name: 'experience' as const, label: 'Experience', count: seedData.experience.length, icon: '💼' },
    { name: 'contact' as const, label: 'Contact', count: seedData.contact.length, icon: '📧' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            🌱 Database Seeding
          </h1>
          <p className="text-gray-300 text-lg">
            Populate your Firestore database with initial data
          </p>
        </div>

        {/* Warning Banner */}
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-6 mb-8">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <h3 className="text-yellow-400 font-semibold mb-2">Important Notes</h3>
              <ul className="text-yellow-200 text-sm space-y-1">
                <li>• This will add data to your Firestore database</li>
                <li>• Enable "Clear Existing Data" to replace current data</li>
                <li>• Make sure you're connected to the correct Firebase project</li>
                <li>• Customize the data in <code className="bg-black/30 px-2 py-1 rounded">scripts/seedData.ts</code></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6 mb-8 border border-white/10">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={clearExisting}
              onChange={(e) => setClearExisting(e.target.checked)}
              className="w-5 h-5 rounded border-2 border-white/30 bg-transparent checked:bg-purple-500 cursor-pointer"
            />
            <div>
              <span className="text-white font-medium">Clear Existing Data</span>
              <p className="text-gray-400 text-sm">Delete all existing documents before seeding</p>
            </div>
          </label>
        </div>

        {/* Seed All Button */}
        <button
          onClick={handleSeedAll}
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-600 disabled:to-gray-600 text-white font-bold py-4 px-8 rounded-lg transition-all transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed mb-8 shadow-lg"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Seeding Database...
            </span>
          ) : (
            <>🌱 Seed All Collections</>
          )}
        </button>

        {/* Individual Collections */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Or Seed Individual Collections</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {collections.map(({ name, label, count, icon }) => (
              <button
                key={name}
                onClick={() => handleSeedCollection(name)}
                disabled={loading}
                className="bg-white/5 hover:bg-white/10 disabled:bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 transition-all text-left disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-3xl">{icon}</span>
                  <span className="text-purple-400 text-sm font-mono">{count} docs</span>
                </div>
                <h3 className="text-white font-semibold text-lg">{label}</h3>
                <p className="text-gray-400 text-sm">Seed {name} collection</p>
              </button>
            ))}
          </div>
        </div>

        {/* Result Message */}
        {result && (
          <div className={`rounded-lg p-6 border ${
            result.success 
              ? 'bg-green-500/10 border-green-500/30' 
              : 'bg-red-500/10 border-red-500/30'
          }`}>
            <div className="flex items-start gap-3">
              <span className="text-2xl">{result.success ? '✅' : '❌'}</span>
              <div className="flex-1">
                <h3 className={`font-semibold mb-2 ${
                  result.success ? 'text-green-400' : 'text-red-400'
                }`}>
                  {result.success ? 'Success!' : 'Error'}
                </h3>
                <p className={result.success ? 'text-green-200' : 'text-red-200'}>
                  {result.message}
                </p>
                {result.details && (
                  <div className="mt-4 space-y-1">
                    {result.details.map(({ collection, count }) => (
                      <div key={collection} className="text-sm text-gray-300 font-mono">
                        • {collection}: {count} documents
                      </div>
                    ))}
                  </div>
                )}
                {result.error && (
                  <pre className="mt-4 bg-black/30 p-4 rounded text-sm text-red-300 overflow-x-auto">
                    {result.error}
                  </pre>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Data Preview */}
        <div className="mt-8 bg-white/5 backdrop-blur-sm rounded-lg p-6 border border-white/10">
          <h2 className="text-xl font-bold text-white mb-4">📊 Data Preview</h2>
          <div className="space-y-4 text-sm">
            <details className="group">
              <summary className="cursor-pointer text-white font-medium hover:text-purple-400 transition-colors">
                View Sample Data Structure
              </summary>
              <pre className="mt-3 bg-black/50 p-4 rounded text-gray-300 overflow-x-auto text-xs">
{JSON.stringify({
  aboutMe: seedData.aboutMe[0],
  skills: seedData.skills.slice(0, 2),
  projects: seedData.projects.slice(0, 1),
  experience: seedData.experience.slice(0, 1),
  contact: seedData.contact[0]
}, null, 2)}
              </pre>
            </details>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-400 text-sm">
          <p>
            💡 Tip: Edit <code className="bg-white/10 px-2 py-1 rounded">scripts/seedData.ts</code> to customize your data
          </p>
          <p className="mt-2">
            <a href="/" className="text-purple-400 hover:text-purple-300 transition-colors">
              ← Back to Portfolio
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
