import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import '@/App.css';

// Pages
import Landing from '@/pages/Landing';
import Dashboard from '@/pages/Dashboard';
import Profiles from '@/pages/Profiles';
import ProfileDetail from '@/pages/ProfileDetail';
import ProfileForm from '@/pages/ProfileForm';
import Projects from '@/pages/Projects';
import ProjectDetail from '@/pages/ProjectDetail';
import ProjectForm from '@/pages/ProjectForm';
import Opportunities from '@/pages/Opportunities';
import OpportunityForm from '@/pages/OpportunityForm';
import Discover from '@/pages/Discover';
import TechTrends from '@/pages/TechTrends';
import Mentorship from '@/pages/Mentorship';
import Badges from '@/pages/Badges';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profiles" element={<Profiles />} />
        <Route path="/profile/create" element={<ProfileForm />} />
        <Route path="/profile/:id" element={<ProfileDetail />} />
        <Route path="/profile/:id/edit" element={<ProfileForm edit />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/project/create" element={<ProjectForm />} />
        <Route path="/project/:id" element={<ProjectDetail />} />
        <Route path="/opportunities" element={<Opportunities />} />
        <Route path="/opportunity/create" element={<OpportunityForm />} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/trends" element={<TechTrends />} />
        <Route path="/mentorship" element={<Mentorship />} />
        <Route path="/badges" element={<Badges />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;