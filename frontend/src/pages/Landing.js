import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiCode, FiUsers, FiBriefcase, FiTrendingUp, FiAward, FiZap, FiArrowRight } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getPlatformStats } from '@/api';

const Landing = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_profiles: 0,
    total_projects: 0,
    total_opportunities: 0
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await getPlatformStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const features = [
    {
      icon: <FiUsers className="w-8 h-8" />,
      title: 'Developer Profiles',
      description: 'Showcase your skills, projects, and interests. Connect with like-minded developers.'
    },
    {
      icon: <FiCode className="w-8 h-8" />,
      title: 'Project Collaboration',
      description: 'Create projects, form teams, and build amazing things together.'
    },
    {
      icon: <FiBriefcase className="w-8 h-8" />,
      title: 'Opportunity Board',
      description: 'Find teammates, hackathon partners, or project opportunities.'
    },
    {
      icon: <FiTrendingUp className="w-8 h-8" />,
      title: 'Tech Trends',
      description: 'Stay updated with trending technologies and popular tech stacks.'
    },
    {
      icon: <FiAward className="w-8 h-8" />,
      title: 'Achievement Badges',
      description: 'Earn badges for your contributions and showcase your accomplishments.'
    },
    {
      icon: <FiZap className="w-8 h-8" />,
      title: 'Smart Matching',
      description: 'AI-powered matching to find the perfect projects and teammates.'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <section className="gradient-bg text-white py-20 px-4" data-testid="hero-section">
        <div className="max-w-7xl mx-auto text-center">
          <div className="fade-in">
            <h1 className="text-5xl md:text-7xl font-bold mb-6" data-testid="hero-title">
              Build. Connect. Grow.
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-purple-100 max-w-3xl mx-auto" data-testid="hero-subtitle">
              The ultimate platform for student developers to collaborate, discover opportunities, and build amazing projects together.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/profile/create"
                className="px-8 py-4 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition inline-flex items-center justify-center space-x-2"
                data-testid="cta-get-started"
              >
                <span>Get Started</span>
                <FiArrowRight />
              </Link>
              <Link
                to="/dashboard"
                className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-purple-600 transition"
                data-testid="cta-explore"
              >
                Explore Platform
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16" data-testid="stats-section">
            <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-6">
              <div className="text-4xl font-bold" data-testid="stat-developers">{stats.total_profiles}</div>
              <div className="text-purple-100 mt-2">Developers</div>
            </div>
            <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-6">
              <div className="text-4xl font-bold" data-testid="stat-projects">{stats.total_projects}</div>
              <div className="text-purple-100 mt-2">Projects</div>
            </div>
            <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-6">
              <div className="text-4xl font-bold" data-testid="stat-opportunities">{stats.total_opportunities}</div>
              <div className="text-purple-100 mt-2">Opportunities</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-800" data-testid="features-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 gradient-text">Everything You Need</h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg">Powerful features to supercharge your developer journey</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white dark:bg-gray-900 p-6 rounded-xl card-hover border border-gray-200 dark:border-gray-700"
                data-testid={`feature-${index}`}
              >
                <div className="w-16 h-16 gradient-bg rounded-lg flex items-center justify-center text-white mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4" data-testid="cta-section">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4 gradient-text">Ready to Start Building?</h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-8">
            Join thousands of developers collaborating on BuildSpace
          </p>
          <Link
            to="/profile/create"
            className="px-8 py-4 gradient-bg text-white rounded-lg font-semibold hover:opacity-90 transition inline-flex items-center space-x-2"
            data-testid="cta-join-now"
          >
            <span>Join Now - It's Free!</span>
            <FiArrowRight />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Landing;