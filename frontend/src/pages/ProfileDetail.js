import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiGithub, FiLinkedin, FiMapPin, FiEdit, FiAward, FiCode } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getProfile, getUserBadges, getProfileMatches } from '@/api';

const ProfileDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [badges, setBadges] = useState([]);
  const [matches, setMatches] = useState({ projects: [], opportunities: [] });
  const [loading, setLoading] = useState(true);
  const [currentProfile, setCurrentProfile] = useState(null);

  useEffect(() => {
    const profileId = localStorage.getItem('currentProfileId');
    if (profileId) {
      setCurrentProfile(profileId);
    }
    loadProfileData();
  }, [id]);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      const [profileRes, badgesRes, matchesRes] = await Promise.all([
        getProfile(id),
        getUserBadges(id),
        getProfileMatches(id, 5)
      ]);

      setProfile(profileRes.data);
      setBadges(badgesRes.data);
      setMatches(matchesRes.data);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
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

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Profile not found</h2>
            <Link to="/profiles" className="text-purple-600 dark:text-purple-400 hover:underline">
              Back to Profiles
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentProfile === id;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Profile Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 mb-8 border border-gray-200 dark:border-gray-700" data-testid="profile-header">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6">
            <div className="flex items-start space-x-6 mb-4 md:mb-0">
              <div className="w-24 h-24 gradient-bg rounded-full flex items-center justify-center text-white font-bold text-4xl">
                {profile.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2" data-testid="profile-name">{profile.name}</h1>
                {profile.location && (
                  <div className="flex items-center text-gray-600 dark:text-gray-400 mb-2">
                    <FiMapPin className="w-4 h-4 mr-2" />
                    {profile.location}
                  </div>
                )}
                {profile.email && (
                  <div className="text-gray-600 dark:text-gray-400">{profile.email}</div>
                )}
              </div>
            </div>

            {isOwnProfile && (
              <Link
                to={`/profile/${id}/edit`}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition inline-flex items-center space-x-2"
                data-testid="edit-profile-btn"
              >
                <FiEdit className="w-4 h-4" />
                <span>Edit Profile</span>
              </Link>
            )}
          </div>

          {profile.bio && (
            <p className="text-gray-700 dark:text-gray-300 mb-6" data-testid="profile-bio">{profile.bio}</p>
          )}

          {/* Skills */}
          {profile.skills && profile.skills.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">SKILLS</h3>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-4 py-2 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 rounded-full font-medium"
                    data-testid={`skill-${index}`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Interests */}
          {profile.interests && profile.interests.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">INTERESTS</h3>
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((interest, index) => (
                  <span
                    key={index}
                    className="px-4 py-2 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-full"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Social Links */}
          <div className="flex items-center space-x-4">
            {profile.github_url && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-gray-900 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition inline-flex items-center space-x-2"
                data-testid="github-link"
              >
                <FiGithub className="w-4 h-4" />
                <span>GitHub</span>
              </a>
            )}
            {profile.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition inline-flex items-center space-x-2"
                data-testid="linkedin-link"
              >
                <FiLinkedin className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Matched Projects */}
            {matches.projects && matches.projects.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Matching Projects</h2>
                <div className="space-y-4">
                  {matches.projects.map((project, index) => (
                    <div
                      key={project.id}
                      className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700"
                      data-testid={`matched-project-${index}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{project.title}</h3>
                        <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300 rounded-full text-sm font-medium">
                          {project.match_score}% match
                        </span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">{project.description}</p>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {project.tech_stack?.slice(0, 4).map((tech, idx) => (
                          <span key={idx} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs">
                            {tech}
                          </span>
                        ))}
                      </div>
                      <Link
                        to={`/project/${project.id}`}
                        className="text-purple-600 dark:text-purple-400 hover:underline text-sm font-medium"
                      >
                        View Project →
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Matched Opportunities */}
            {matches.opportunities && matches.opportunities.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Matching Opportunities</h2>
                <div className="space-y-4">
                  {matches.opportunities.map((opp, index) => (
                    <div
                      key={opp.id}
                      className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700"
                      data-testid={`matched-opportunity-${index}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{opp.title}</h3>
                        <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300 rounded-full text-sm font-medium">
                          {opp.match_score}% match
                        </span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-3">{opp.description}</p>
                      <span className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 rounded-full text-sm">
                        {opp.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Badges */}
            {badges && badges.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
                  <FiAward className="w-5 h-5" />
                  <span>Badges</span>
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {badges.map((badge, index) => (
                    <div
                      key={badge.badge_id}
                      className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                      data-testid={`badge-${index}`}
                    >
                      <div className="text-3xl mb-2">{badge.badge_icon}</div>
                      <div className="text-xs font-medium text-gray-900 dark:text-white">{badge.badge_name}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Projects</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{profile.projects_count || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Skills</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{profile.skills?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Badges</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{badges.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProfileDetail;
