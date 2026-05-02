import React from 'react';
import './Sidebar.css';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'bug-fixing', label: 'Bug Fixing', icon: 'bug_report' },
    { id: 'code-refactor', label: 'Code Refactor', icon: 'autorenew' },
    { id: 'deployment', label: 'Deployment', icon: 'rocket_launch' },
    { id: 'settings', label: 'Settings', icon: 'settings' }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>AI Engineering Assistant</h2>
      </div>
      <nav className="sidebar-nav">
        <ul className="nav-list">
          {menuItems.map((item) => (
            <li key={item.id} className="nav-item">
              <button
                className={`nav-button ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <span className="nav-icon material-icons">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
