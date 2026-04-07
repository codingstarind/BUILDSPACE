import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiTrendingUp, FiUsers, FiCode, FiBriefcase, FiPlus, FiArrowRight, FiStar } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getFeed, getPlatformStats, getProfiles, getProjects, getOpportunities } from '@/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [feed, setFeed] = useState([]);
  const [stats, setStats] = useState({});
  const [recentProfiles, setRecentProfiles] = useState([]);
  const [activeProjects, setActiveProjects] = useState([]);
  const [openOpportunities, setOpenOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentProfile, setCurrentProfile] = useState(null);

  useEffect(() => {
    // Check if user has profile
    const profileId = localStorage.getItem('currentProfileId');
    const profileName = localStorage.getItem('currentProfileName');
    if (profileId && profileName) {
      setCurrentProfile({ id: profileId, name: profileName });
    }
    
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [feedRes, statsRes, profilesRes, projectsRes, opportunitiesRes] = await Promise.all([
        getFeed(20),
        getPlatformStats(),
        getProfiles(6),
        getProjects('active', 6),
        getOpportunities(null, 'open', 6)
      ]);

      setFeed(feedRes.data);
      setStats(statsRes.data);
      setRecentProfiles(profilesRes.data);
      setActiveProjects(projectsRes.data);
      setOpenOpportunities(opportunitiesRes.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'project_created': return <FiCode className="w-5 h-5 text-blue-500" />;
      case 'team_joined': return <FiUsers className="w-5 h-5 text-green-500" />;
      case 'opportunity_posted': return <FiBriefcase className="w-5 h-5 text-purple-500" />;
      case 'profile_created': return <FiStar className="w-5 h-5 text-yellow-500" />;
      default: return <FiTrendingUp className="w-5 h-5 text-gray-500" />;
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000); // seconds

    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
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
        {/* Welcome Banner */}
        <div className="gradient-bg rounded-xl p-8 mb-8 text-white" data-testid="welcome-banner">
          <h1 className="text-3xl font-bold mb-2">Welcome back{currentProfile ? `, ${currentProfile.name}` : ''}! 👋</h1>
          <p className="text-purple-100 mb-6">Here's what's happening in the BuildSpace community</p>
          
          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/project/create"
              className="bg-white bg-opacity-20 backdrop-blur-lg rounded-lg p-4 hover:bg-opacity-30 transition flex items-center space-x-3"
              data-testid="quick-action-create-project"
            >
              <FiPlus className="w-6 h-6" />
              <span className="font-semibold">Create Project</span>
            </Link>
            <Link
              to="/opportunity/create"
              className="bg-white bg-opacity-20 backdrop-blur-lg rounded-lg p-4 hover:bg-opacity-30 transition flex items-center space-x-3"
              data-testid="quick-action-post-opportunity"
            >
              <FiPlus className="w-6 h-6" />
              <span className="font-semibold">Post Opportunity</span>
            </Link>
            <Link
              to="/discover"
              className="bg-white bg-opacity-20 backdrop-blur-lg rounded-lg p-4 hover:bg-opacity-30 transition flex items-center space-x-3"
              data-testid="quick-action-discover"
            >
              <FiArrowRight className="w-6 h-6" />
              <span className="font-semibold">Discover</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700" data-testid="stat-card-developers">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 dark:text-gray-400">Developers</span>
              <FiUsers className="w-5 h-5 text-purple-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total_profiles || 0}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700" data-testid="stat-card-projects">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 dark:text-gray-400">Projects</span>
              <FiCode className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total_projects || 0}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700" data-testid="stat-card-opportunities">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 dark:text-gray-400">Opportunities</span>
              <FiBriefcase className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total_opportunities || 0}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700" data-testid="stat-card-active">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 dark:text-gray-400">Active</span>
              <FiTrendingUp className="w-5 h-5 text-orange-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">{stats.active_projects || 0}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Activity Feed */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Recent Activity</h2>
              <button
                onClick={loadDashboardData}
                className="text-purple-600 dark:text-purple-400 hover:underline text-sm"
                data-testid="refresh-feed"
              >
                Refresh
              </button>
            </div>

            <div className="space-y-4" data-testid="activity-feed">
              {feed.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl p-8 text-center border border-gray-200 dark:border-gray-700">
                  <p className="text-gray-500 dark:text-gray-400">No recent activity. Be the first to start something!</p>
                </div>
              ) : (
                feed.map((activity, index) => (
                  <div
                    key={activity.id || index}
                    className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 transition"
                    data-testid={`activity-${index}`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="mt-1">{getActivityIcon(activity.type)}</div>
                      <div className="flex-1">
                        <p className="text-gray-900 dark:text-white">{activity.content}</p>
                        <span className="text-sm text-gray-500 dark:text-gray-400">{formatTime(activity.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Recent Profiles */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">New Developers</h3>
                <Link to="/profiles" className="text-purple-600 dark:text-purple-400 text-sm hover:underline">View all</Link>
              </div>
              <div className="space-y-3">
                {recentProfiles.slice(0, 5).map((profile, index) => (
                  <Link
                    key={profile.id}
                    to={`/profile/${profile.id}`}
                    className="block bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 transition"
                    data-testid={`recent-profile-${index}`}
                  >
                    <div className="font-medium text-gray-900 dark:text-white">{profile.name}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 truncate">{profile.bio || 'Developer'}</div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Active Projects */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Active Projects</h3>
                <Link to="/projects" className="text-purple-600 dark:text-purple-400 text-sm hover:underline">View all</Link>
              </div>
              <div className="space-y-3">
                {activeProjects.slice(0, 3).map((project, index) => (
                  <Link
                    key={project.id}
                    to={`/project/${project.id}`}
                    className="block bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 transition"
                    data-testid={`active-project-${index}`}
                  >
                    <div className="font-medium text-gray-900 dark:text-white">{project.title}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{project.team_members?.length || 0} members</div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Dashboard;