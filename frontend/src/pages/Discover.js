import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { search } from '@/api';

const Discover = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ profiles: [], projects: [], opportunities: [] });
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    try {
      setLoading(true);
      const response = await search(query);
      setResults(response.data);
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-4xl font-bold gradient-text mb-8" data-testid="page-title">Discover</h1>
        
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative max-w-3xl">
            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for developers, projects, or opportunities..."
              className="w-full pl-14 pr-4 py-4 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-lg focus:ring-2 focus:ring-purple-500"
              data-testid="search-input"
            />
          </div>
        </form>

        {loading && <div className="text-center py-8"><div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent mx-auto\"></div></div>}

        {!loading && (results.profiles.length > 0 || results.projects.length > 0 || results.opportunities.length > 0) && (
          <div className="space-y-8">
            {results.profiles.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4\">Developers ({results.profiles.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {results.profiles.map(profile => (
                    <Link key={profile.id} to={`/profile/${profile.id}`} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:border-purple-500 transition\">
                      <div className="font-semibold text-gray-900 dark:text-white\">{profile.name}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate\">{profile.bio}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            
            {results.projects.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4\">Projects ({results.projects.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.projects.map(project => (
                    <Link key={project.id} to={`/project/${project.id}`} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:border-purple-500 transition\">
                      <div className="font-semibold text-gray-900 dark:text-white\">{project.title}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2\">{project.description}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {results.opportunities.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4\">Opportunities ({results.opportunities.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.opportunities.map(opp => (
                    <div key={opp.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700\">
                      <div className="font-semibold text-gray-900 dark:text-white\">{opp.title}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400\">{opp.type}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Discover;
