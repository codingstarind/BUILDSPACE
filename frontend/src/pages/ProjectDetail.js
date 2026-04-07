import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCode, FiUsers, FiUserPlus } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getProject, joinProject } from '@/api';

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    loadProject();
  }, [id]);

  const loadProject = async () => {
    try {
      const response = await getProject(id);
      setProject(response.data);
    } catch (error) {
      console.error('Error loading project:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    const profileId = localStorage.getItem('currentProfileId');
    if (!profileId) {
      alert('Please create a profile first');
      return;
    }

    try {
      setJoining(true);
      await joinProject(id, profileId);
      alert('Successfully joined the project!');
      loadProject();
    } catch (error) {
      console.error('Error joining project:', error);
      alert('Error joining project');
    } finally {
      setJoining(false);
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

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Project not found</h2>
            <Link to="/projects" className="text-purple-600 dark:text-purple-400 hover:underline">Back to Projects</Link>
          </div>
        </div>
      </div>
    );
  }

  const currentProfileId = localStorage.getItem('currentProfileId');
  const isMember = project.team_members?.includes(currentProfileId);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2" data-testid="project-title">{project.title}</h1>
              <p className="text-gray-600 dark:text-gray-400">by {project.creator_name}</p>
            </div>
            {!isMember && (
              <button
                onClick={handleJoin}
                disabled={joining}
                className="px-6 py-3 gradient-bg text-white rounded-lg hover:opacity-90 transition inline-flex items-center space-x-2 disabled:opacity-50"
                data-testid="join-project-btn"
              >
                <FiUserPlus className="w-5 h-5" />
                <span>{joining ? 'Joining...' : 'Join Project'}</span>
              </button>
            )}
          </div>

          <p className="text-gray-700 dark:text-gray-300 mb-6 text-lg" data-testid="project-description">{project.description}</p>

          {/* Tech Stack */}
          {project.tech_stack && project.tech_stack.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">TECH STACK</h3>
              <div className="flex flex-wrap gap-2">
                {project.tech_stack.map((tech, index) => (
                  <span key={index} className="px-4 py-2 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-full font-medium">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Looking For Roles */}
          {project.looking_for_roles && project.looking_for_roles.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">LOOKING FOR</h3>
              <div className="flex flex-wrap gap-2">
                {project.looking_for_roles.map((role, index) => (
                  <span key={index} className="px-4 py-2 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300 rounded-full font-medium">
                    {role}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Team Members */}
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2 mb-4">
              <FiUsers className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Team Members ({project.team_members?.length || 0})</h3>
            </div>
            <div className="flex flex-wrap gap-3">
              {project.team_members?.map((memberId, index) => (
                <Link
                  key={memberId}
                  to={`/profile/${memberId}`}
                  className="px-4 py-2 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-800 transition"
                >
                  Member {index + 1}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProjectDetail;
