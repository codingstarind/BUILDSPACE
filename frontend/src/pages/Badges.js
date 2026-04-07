import React, { useEffect, useState } from 'react';
import { FiAward } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getBadges } from '@/api';

const Badges = () => {
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBadges();
  }, []);

  const loadBadges = async () => {
    try {
      const response = await getBadges();
      setBadges(response.data);
    } catch (error) {
      console.error('Error loading badges:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
      case 'rare': return 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300';
      case 'epic': return 'bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300';
      case 'legendary': return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-300';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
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
          <h1 className="text-4xl font-bold gradient-text mb-2\" data-testid="page-title\">Badges</h1>
          <p className="text-gray-600 dark:text-gray-400\">Earn badges by being active in the community</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6\" data-testid="badges-grid\">
          {badges.map((badge, index) => (
            <div key={badge.id} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 card-hover\" data-testid={`badge-card-${index}`}>
              <div className="text-center mb-4\">
                <div className="text-6xl mb-4\">{badge.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2\">{badge.name}</h3>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getRarityColor(badge.rarity)}`}>
                  {badge.rarity}
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-center mb-4\">{badge.description}</p>
              <div className="text-xs text-gray-500 dark:text-gray-400 text-center\">
                Criteria: {badge.criteria}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Badges;
