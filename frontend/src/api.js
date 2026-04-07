import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Profiles
export const createProfile = (data) => axios.post(`${API}/profiles`, data);
export const getProfiles = (limit = 50) => axios.get(`${API}/profiles?limit=${limit}`);
export const getProfile = (id) => axios.get(`${API}/profiles/${id}`);
export const updateProfile = (id, data) => axios.put(`${API}/profiles/${id}`, data);
export const getProfileMatches = (id, limit = 10) => axios.get(`${API}/profiles/${id}/matches?limit=${limit}`);

// Projects
export const createProject = (data) => axios.post(`${API}/projects`, data);
export const getProjects = (status = null, limit = 50) => {
  const url = status ? `${API}/projects?status=${status}&limit=${limit}` : `${API}/projects?limit=${limit}`;
  return axios.get(url);
};
export const getProject = (id) => axios.get(`${API}/projects/${id}`);
export const joinProject = (projectId, profileId) => axios.post(`${API}/projects/${projectId}/join?profile_id=${profileId}`);

// Opportunities
export const createOpportunity = (data) => axios.post(`${API}/opportunities`, data);
export const getOpportunities = (type = null, status = null, limit = 50) => {
  let url = `${API}/opportunities?limit=${limit}`;
  if (type) url += `&type=${type}`;
  if (status) url += `&status=${status}`;
  return axios.get(url);
};
export const getOpportunity = (id) => axios.get(`${API}/opportunities/${id}`);
export const applyOpportunity = (oppId, profileId) => axios.post(`${API}/opportunities/${oppId}/apply?profile_id=${profileId}`);

// Feed
export const getFeed = (limit = 50) => axios.get(`${API}/feed?limit=${limit}`);

// Search
export const search = (q = '', type = null, skills = null) => {
  let url = `${API}/search?q=${q}`;
  if (type) url += `&type=${type}`;
  if (skills) url += `&skills=${skills}`;
  return axios.get(url);
};

// Stats
export const getTechTrends = () => axios.get(`${API}/stats/tech-trends`);
export const getPlatformStats = () => axios.get(`${API}/stats/platform`);

// Badges
export const getBadges = () => axios.get(`${API}/badges`);
export const getUserBadges = (profileId) => axios.get(`${API}/profiles/${profileId}/badges`);
export const seedBadges = () => axios.post(`${API}/seed/badges`);

// Mentorship
export const createMentorship = (data) => axios.post(`${API}/mentorship`, data);
export const getMentorships = (profileId = null, status = null) => {
  let url = `${API}/mentorship`;
  const params = [];
  if (profileId) params.push(`profile_id=${profileId}`);
  if (status) params.push(`status=${status}`);
  if (params.length > 0) url += `?${params.join('&')}`;
  return axios.get(url);
};
export const updateMentorship = (id, status) => axios.put(`${API}/mentorship/${id}?status=${status}`);