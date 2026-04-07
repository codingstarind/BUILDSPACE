import React, { useEffect, useState } from 'react';
import { FiTrendingUp } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getTechTrends } from '@/api';

const TechTrends = () => {
  const [trends, setTrends] = useState({ trending: [], all: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrends();
  }, []);

  const loadTrends = async () => {
    try {
      const response = await getTechTrends();
      setTrends(response.data);
    } catch (error) {
      console.error('Error loading trends:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (<div className="min-h-screen flex flex-col"><Navbar /><div className="flex-1 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent\"></div></div></div>);
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2\" data-testid="page-title\">Tech Trends</h1>
          <p className="text-gray-600 dark:text-gray-400\">Popular technologies in the BuildSpace community</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700\">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center space-x-2\"><FiTrendingUp className="w-6 h-6\" /><span>Top 10 Trending</span></h2>
            <div className="space-y-4\" data-testid="trending-list\">
              {trends.trending.map((tech, index) => (
                <div key={index} className="flex items-center justify-between\">
                  <div className="flex items-center space-x-3\">
                    <div className="w-8 h-8 gradient-bg rounded-full flex items-center justify-center text-white font-bold text-sm\">{index + 1}</div>
                    <span className="font-medium text-gray-900 dark:text-white\">{tech.name}</span>
                  </div>
                  <div className="flex items-center space-x-2\">
                    <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2\">
                      <div className="bg-purple-600 h-2 rounded-full\" style={{width: `${Math.min(100, (tech.count / (trends.trending[0]?.count || 1)) * 100)}%`}}></div>
                    </div>
                    <span className="text-gray-600 dark:text-gray-400 text-sm font-medium\">{tech.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700\">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6\">All Technologies</h2>
            <div className="flex flex-wrap gap-3\" data-testid="all-tech-list\">
              {trends.all.map((tech, index) => (
                <span key={index} className="px-4 py-2 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 rounded-full font-medium\">
                  {tech.name} <span className="text-purple-400 dark:text-purple-500\">({tech.count})</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default TechTrends;
