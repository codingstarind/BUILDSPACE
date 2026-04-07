import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCode, FiUsers, FiPlus } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getProjects } from '@/api';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredProjects(projects);
    } else {
      setFilteredProjects(projects.filter(p => p.status === statusFilter));
    }
  }, [statusFilter, projects]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const response = await getProjects(null, 100);
      setProjects(response.data);
      setFilteredProjects(response.data);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'planning': return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-300';
      case 'active': return 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300';
      case 'completed': return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
      default: return 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300';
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
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2" data-testid="page-title">Projects</h1>
            <p className="text-gray-600 dark:text-gray-400">Discover and join exciting projects</p>
          </div>
          <Link
            to="/project/create"
            className="px-6 py-3 gradient-bg text-white rounded-lg font-semibold hover:opacity-90 transition inline-flex items-center space-x-2"
            data-testid="create-project-btn"
          >
            <FiPlus className="w-5 h-5" />
            <span>New Project</span>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-8">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition ${statusFilter === 'all' ? 'gradient-bg text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            data-testid="filter-all"
          >
            All
          </button>
          <button
            onClick={() => setStatusFilter('planning')}
            className={`px-4 py-2 rounded-lg font-medium transition ${statusFilter === 'planning' ? 'gradient-bg text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            data-testid="filter-planning"
          >
            Planning
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-4 py-2 rounded-lg font-medium transition ${statusFilter === 'active' ? 'gradient-bg text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            data-testid="filter-active"
          >
            Active
          </button>
          <button
            onClick={() => setStatusFilter('completed')}
            className={`px-4 py-2 rounded-lg font-medium transition ${statusFilter === 'completed' ? 'gradient-bg text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            data-testid="filter-completed"
          >
            Completed
          </button>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-16">
            <FiCode className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg mb-4">No projects found</p>
            <Link
              to="/project/create"
              className="inline-block px-6 py-3 gradient-bg text-white rounded-lg hover:opacity-90 transition"
            >
              Create First Project
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="projects-grid">
            {filteredProjects.map((project, index) => (
              <div
                key={project.id}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 card-hover"
                data-testid={`project-card-${index}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white pr-4">{project.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                    {project.status}
                  </span>
                </div>

                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">{project.description}</p>

                {/* Tech Stack */}
                {project.tech_stack && project.tech_stack.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {project.tech_stack.slice(0, 3).map((tech, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded text-xs font-medium"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.tech_stack.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded text-xs font-medium">
                          +{project.tech_stack.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Team Info */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <FiUsers className="w-4 h-4 mr-2" />
                    <span>{project.team_members?.length || 0} members</span>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    by {project.creator_name || 'Unknown'}
                  </span>
                </div>

                {/* View Button */}
                <Link
                  to={`/project/${project.id}`}
                  className="block w-full text-center px-4 py-2 gradient-bg text-white rounded-lg hover:opacity-90 transition"
                  data-testid={`view-project-btn-${index}`}
                >
                  View Details
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Projects;
