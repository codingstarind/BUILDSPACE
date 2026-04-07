import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiUser, FiSun, FiMoon } from 'react-icons/fi';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState('light');
  const [currentProfile, setCurrentProfile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Load theme from localStorage
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');

    // Load current profile from localStorage
    const profileId = localStorage.getItem('currentProfileId');
    const profileName = localStorage.getItem('currentProfileName');
    if (profileId && profileName) {
      setCurrentProfile({ id: profileId, name: profileName });
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const handleProfileClick = () => {
    if (currentProfile) {
      navigate(`/profile/${currentProfile.id}`);
    } else {
      navigate('/profile/create');
    }
  };

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2" data-testid="nav-logo">
              <div className="w-10 h-10 gradient-bg rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">B</span>
              </div>
              <span className="text-xl font-bold gradient-text">BuildSpace</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/dashboard" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition" data-testid="nav-dashboard">
              Dashboard
            </Link>
            <Link to="/projects" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition" data-testid="nav-projects">
              Projects
            </Link>
            <Link to="/opportunities" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition" data-testid="nav-opportunities">
              Opportunities
            </Link>
            <Link to="/profiles" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition" data-testid="nav-profiles">
              Developers
            </Link>
            <Link to="/discover" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition" data-testid="nav-discover">
              Discover
            </Link>
            <Link to="/trends" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition" data-testid="nav-trends">
              Trends
            </Link>
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              data-testid="theme-toggle"
            >
              {theme === 'light' ? <FiMoon className="w-5 h-5" /> : <FiSun className="w-5 h-5" />}
            </button>

            {/* Profile Button */}
            <button
              onClick={handleProfileClick}
              className="flex items-center space-x-2 px-4 py-2 gradient-bg text-white rounded-lg hover:opacity-90 transition"
              data-testid="nav-profile-btn"
            >
              <FiUser className="w-4 h-4" />
              <span>{currentProfile ? currentProfile.name : 'Create Profile'}</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition mr-2"
              data-testid="mobile-theme-toggle"
            >
              {theme === 'light' ? <FiMoon className="w-5 h-5" /> : <FiSun className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-700 dark:text-gray-300 p-2"
              data-testid="mobile-menu-toggle"
            >
              {isOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800" data-testid="mobile-menu">
          <div className="px-4 py-3 space-y-3">
            <Link to="/dashboard" className="block text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400" onClick={() => setIsOpen(false)}>
              Dashboard
            </Link>
            <Link to="/projects" className="block text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400" onClick={() => setIsOpen(false)}>
              Projects
            </Link>
            <Link to="/opportunities" className="block text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400" onClick={() => setIsOpen(false)}>
              Opportunities
            </Link>
            <Link to="/profiles" className="block text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400" onClick={() => setIsOpen(false)}>
              Developers
            </Link>
            <Link to="/discover" className="block text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400" onClick={() => setIsOpen(false)}>
              Discover
            </Link>
            <Link to="/trends" className="block text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400" onClick={() => setIsOpen(false)}>
              Trends
            </Link>
            <button
              onClick={() => {
                handleProfileClick();
                setIsOpen(false);
              }}
              className="w-full text-left px-4 py-2 gradient-bg text-white rounded-lg"
            >
              {currentProfile ? currentProfile.name : 'Create Profile'}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;