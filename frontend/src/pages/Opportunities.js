import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBriefcase, FiPlus } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getOpportunities } from '@/api';

const Opportunities = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    loadOpportunities();
  }, []);

  const loadOpportunities = async () => {
    try {
      const response = await getOpportunities(null, 'open', 100);
      setOpportunities(response.data);
    } catch (error) {
      console.error('Error loading opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredOpps = typeFilter === 'all' ? opportunities : opportunities.filter(o => o.type === typeFilter);

  const getTypeColor = (type) => {
    switch (type) {
      case 'teammate': return 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300';
      case 'hire': return 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300';
      case 'hackathon': return 'bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2" data-testid="page-title">Opportunities</h1>
            <p className="text-gray-600 dark:text-gray-400">Find teammates, jobs, and hackathon partners</p>
          </div>
          <Link to="/opportunity/create" className="px-6 py-3 gradient-bg text-white rounded-lg font-semibold hover:opacity-90 transition inline-flex items-center space-x-2" data-testid="create-opportunity-btn">
            <FiPlus className="w-5 h-5" />
            <span>Post Opportunity</span>
          </Link>
        </div>

        <div className="flex gap-3 mb-8">
          <button onClick={() => setTypeFilter('all')} className={`px-4 py-2 rounded-lg font-medium transition ${typeFilter === 'all' ? 'gradient-bg text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`} data-testid="filter-all">All</button>
          <button onClick={() => setTypeFilter('teammate')} className={`px-4 py-2 rounded-lg font-medium transition ${typeFilter === 'teammate' ? 'gradient-bg text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`} data-testid="filter-teammate">Teammates</button>
          <button onClick={() => setTypeFilter('hire')} className={`px-4 py-2 rounded-lg font-medium transition ${typeFilter === 'hire' ? 'gradient-bg text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`} data-testid="filter-hire">Hiring</button>
          <button onClick={() => setTypeFilter('hackathon')} className={`px-4 py-2 rounded-lg font-medium transition ${typeFilter === 'hackathon' ? 'gradient-bg text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`} data-testid="filter-hackathon">Hackathons</button>
        </div>

        {filteredOpps.length === 0 ? (
          <div className="text-center py-16">
            <FiBriefcase className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg mb-4">No opportunities found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="opportunities-grid">
            {filteredOpps.map((opp, index) => (
              <div key={opp.id} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 card-hover" data-testid={`opportunity-card-${index}`}>
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white pr-4">{opp.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(opp.type)}`}>{opp.type}</span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-4">{opp.description}</p>
                {opp.skills_needed && opp.skills_needed.length > 0 && (
                  <div className="mb-4">
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Skills needed:</div>
                    <div className="flex flex-wrap gap-2">
                      {opp.skills_needed.map((skill, idx) => (
                        <span key={idx} className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 rounded text-xs">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">by {opp.creator_name}</span>
                  <span className="text-xs text-gray-400">{opp.applicants?.length || 0} applicants</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Opportunities;
