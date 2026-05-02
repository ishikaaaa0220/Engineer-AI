import React, { useState } from 'react';
import './Navbar.css';
import { useTheme } from '../contexts/ThemeContext';

const Navbar = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { theme, toggleTheme, isDark, isLight } = useTheme();

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div className="project-info">
          <h1 className="project-name">AI Engineering Assistant</h1>
          <span className="project-status">Active</span>
        </div>
      </div>
      
      <div className="navbar-right">
        <div className="navbar-actions">
          <button className="theme-toggle-btn" onClick={toggleTheme} title={`Switch to ${isDark ? 'light' : 'dark'} mode`}>
            <span className="theme-icon">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
          
          <button className="notification-btn">
            <span className="notification-icon"> bell</span>
            <span className="notification-badge">3</span>
          </button>
          
          <div className="profile-dropdown">
            <button className="profile-btn" onClick={toggleProfile}>
              <div className="profile-avatar">
                <span className="avatar-text">JD</span>
              </div>
              <span className="profile-name">John Doe</span>
              <span className="profile-arrow">chevron_down</span>
            </button>
            
            {isProfileOpen && (
              <div className="profile-menu">
                <div className="profile-header">
                  <div className="profile-avatar">
                    <span className="avatar-text">JD</span>
                  </div>
                  <div className="profile-info">
                    <h4>John Doe</h4>
                    <p>john.doe@example.com</p>
                  </div>
                </div>
                <div className="profile-menu-items">
                  <button className="menu-item">Profile Settings</button>
                  <button className="menu-item">Preferences</button>
                  <button className="menu-item">Help Center</button>
                  <div className="menu-divider"></div>
                  <button className="menu-item logout">Sign Out</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
