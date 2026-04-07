import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiX } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { createProject } from '@/api';

const ProjectForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tech_stack: [],
    status: 'planning',
    looking_for_roles: []
  });
  const [techInput, setTechInput] = useState('');
  const [roleInput, setRoleInput] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addTech = () => {
    if (techInput.trim() && !formData.tech_stack.includes(techInput.trim())) {
      setFormData({ ...formData, tech_stack: [...formData.tech_stack, techInput.trim()] });
      setTechInput('');
    }
  };

  const removeTech = (tech) => {
    setFormData({ ...formData, tech_stack: formData.tech_stack.filter(t => t !== tech) });
  };

  const addRole = () => {
    if (roleInput.trim() && !formData.looking_for_roles.includes(roleInput.trim())) {
      setFormData({ ...formData, looking_for_roles: [...formData.looking_for_roles, roleInput.trim()] });
      setRoleInput('');
    }
  };

  const removeRole = (role) => {
    setFormData({ ...formData, looking_for_roles: formData.looking_for_roles.filter(r => r !== role) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const profileId = localStorage.getItem('currentProfileId');
    if (!profileId) {
      alert('Please create a profile first');
      navigate('/profile/create');
      return;
    }

    if (!formData.title || !formData.description) {
      alert('Title and description are required');
      return;
    }

    try {
      setLoading(true);
      const response = await createProject({ ...formData, creator_id: profileId });
      navigate(`/project/${response.data.id}`);
    } catch (error) {
      console.error('Error creating project:', error);
      alert('Error creating project. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <div className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2" data-testid="form-title">Create Project</h1>
          <p className="text-gray-600 dark:text-gray-400">Start a new project and find collaborators</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-200 dark:border-gray-700">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Project Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="My Awesome Project"
              data-testid="input-title"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="5"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Describe your project..."
              data-testid="input-description"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tech Stack</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTech())}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="e.g., React, Python, MongoDB"
                data-testid="input-tech"
              />
              <button type="button" onClick={addTech} className="px-4 py-2 gradient-bg text-white rounded-lg hover:opacity-90 transition" data-testid="add-tech-btn">Add</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tech_stack.map((tech, index) => (
                <span key={index} className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-full inline-flex items-center space-x-2" data-testid={`tech-tag-${index}`}>
                  <span>{tech}</span>
                  <button type="button" onClick={() => removeTech(tech)} className="hover:text-blue-800"><FiX className="w-4 h-4" /></button>
                </span>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Looking For Roles</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRole())}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="e.g., Frontend Developer, Designer"
                data-testid="input-role"
              />
              <button type="button" onClick={addRole} className="px-4 py-2 gradient-bg text-white rounded-lg hover:opacity-90 transition" data-testid="add-role-btn">Add</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.looking_for_roles.map((role, index) => (
                <span key={index} className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300 rounded-full inline-flex items-center space-x-2">
                  <span>{role}</span>
                  <button type="button" onClick={() => removeRole(role)} className="hover:text-green-800"><FiX className="w-4 h-4" /></button>
                </span>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              data-testid="select-status"
            >
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 gradient-bg text-white rounded-lg font-semibold hover:opacity-90 transition inline-flex items-center justify-center space-x-2 disabled:opacity-50"
              data-testid="submit-btn"
            >
              <FiPlus className="w-5 h-5" />
              <span>{loading ? 'Creating...' : 'Create Project'}</span>
            </button>
            <button type="button" onClick={() => navigate(-1)} className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-300 transition" data-testid="cancel-btn">
              Cancel
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default ProjectForm;