import React from 'react';
import { FiUsers } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const Mentorship = () => (
  <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
    <Navbar />
    <div className="flex-1 flex flex-col items-center justify-center px-4">
      <FiUsers className="w-24 h-24 text-purple-500 mb-6\" />
      <h1 className="text-4xl font-bold gradient-text mb-4\" data-testid="page-title\">Mentorship</h1>
      <p className="text-gray-600 dark:text-gray-400 text-lg text-center max-w-2xl\">Connect with mentors or become a mentor yourself. This feature is coming soon!</p>
    </div>
    <Footer />
  </div>
);

export default Mentorship;
