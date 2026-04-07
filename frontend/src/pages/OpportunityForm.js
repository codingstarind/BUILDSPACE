import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiX } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { createOpportunity } from '@/api';

const OpportunityForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ type: 'teammate', title: '', description: '', skills_needed: [] });
  const [skillInput, setSkillInput] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const profileId = localStorage.getItem('currentProfileId');
    if (!profileId) { alert('Please create a profile first'); navigate('/profile/create'); return; }
    try {
      setLoading(true);
      await createOpportunity({ ...formData, creator_id: profileId });
      navigate('/opportunities');
    } catch (error) {
      alert('Error creating opportunity');
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills_needed.includes(skillInput.trim())) {
      setFormData({ ...formData, skills_needed: [...formData.skills_needed, skillInput.trim()] });
      setSkillInput('');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-4xl font-bold gradient-text mb-8" data-testid="form-title">Post Opportunity</h1>
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-200 dark:border-gray-700">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Type *</label>
            <select name="type" value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500" data-testid="select-type">
              <option value="teammate">Looking for Teammates</option>
              <option value="hire">Hiring</option>
              <option value="hackathon">Hackathon Team</option>
            </select>
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Title *</label>
            <input type="text" name="title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500" data-testid="input-title" />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description *</label>
            <textarea name="description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required rows="5" className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500" data-testid="input-description" />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Skills Needed</label>
            <div className="flex gap-2 mb-3">
              <input type="text" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white" placeholder="e.g., React, Python" data-testid="input-skill" />
              <button type="button" onClick={addSkill} className="px-4 py-2 gradient-bg text-white rounded-lg" data-testid="add-skill-btn">Add</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.skills_needed.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 rounded-full inline-flex items-center space-x-2">
                  <span>{skill}</span>
                  <button type="button" onClick={() => setFormData({...formData, skills_needed: formData.skills_needed.filter(s => s !== skill)})}><FiX className="w-4 h-4" /></button>
                </span>
              ))}
            </div>
          </div>
          <div className="flex gap-4">
            <button type="submit" disabled={loading} className="flex-1 px-6 py-3 gradient-bg text-white rounded-lg font-semibold hover:opacity-90 transition inline-flex items-center justify-center space-x-2 disabled:opacity-50" data-testid="submit-btn">
              <FiPlus className="w-5 h-5" /><span>{loading ? 'Creating...' : 'Post Opportunity'}</span>
            </button>
            <button type="button" onClick={() => navigate(-1)} className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold" data-testid="cancel-btn">Cancel</button>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
};

export default OpportunityForm;
