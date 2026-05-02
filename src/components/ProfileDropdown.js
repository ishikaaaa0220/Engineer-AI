import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ProfileDropdown.css';

const ProfileDropdown = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleProfileClick = () => {
    // Navigate to profile page (you can create a profile page later)
    navigate('/profile');
  };

  const handleSettingsClick = () => {
    navigate('/settings');
    setIsOpen(false);
  };

  const handleLogout = () => {
    // Clear authentication
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="profile-dropdown">
      <button 
        className="profile-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="profile-avatar">
          <span className="material-icons">person</span>
        </div>
        <span className="material-icons dropdown-arrow">
          {isOpen ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {isOpen && (
        <div className="dropdown-menu">
          <div className="dropdown-header">
            <div className="profile-info">
              <div className="profile-avatar large">
                <span className="material-icons">person</span>
              </div>
              <div className="profile-details">
                <div className="profile-name">Alex Developer</div>
                <div className="profile-email">alex@engineer.ai</div>
              </div>
            </div>
          </div>
          
          <div className="dropdown-divider"></div>
          
          <button className="dropdown-item" onClick={handleSettingsClick}>
            <span className="material-icons">settings</span>
            Settings
          </button>
          
          <div className="dropdown-divider"></div>
          
          <button className="dropdown-item logout" onClick={handleLogout}>
            <span className="material-icons">logout</span>
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;
