import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';
import ProfileDropdown from './ProfileDropdown';

const Home = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: 'bug_report',
      title: 'Bug Fixing',
      description: 'AI-powered bug detection and automatic fixes for your codebase.',
      color: '#ef4444',
      path: '/bug-fix'
    },
    {
      icon: 'code',
      title: 'Code Refactoring',
      description: 'Transform legacy code into modern, efficient, and maintainable solutions.',
      color: '#3b82f6',
      path: '/refactor'
    },
    {
      icon: 'rocket_launch',
      title: 'Smart Deployment',
      description: 'Streamlined CI/CD workflows with intelligent deployment strategies.',
      color: '#10b981',
      path: '/deploy'
    }
  ];

  const quickActions = [
    { icon: 'dashboard', label: 'Dashboard', path: '/dashboard' },
    { icon: 'bug_report', label: 'Bug Fixer', path: '/bug-fix' },
    { icon: 'code', label: 'Refactor', path: '/refactor' },
    { icon: 'settings', label: 'Settings', path: '/settings' }
  ];

  return (
    <div className="home-container">
      {/* Sidebar Navigation */}
      <aside className="home-sidebar">
        <div className="home-sidebar-logo">
          <span className="material-icons">bolt</span>
          <span className="logo-text">Engineer AI</span>
        </div>

        <nav className="home-sidebar-nav">
          <button
            className="sidebar-nav-item active"
            onClick={() => navigate('/home')}
          >
            <span className="material-icons">home</span>
            <span>Home</span>
          </button>
          <button
            className="sidebar-nav-item"
            onClick={() => navigate('/dashboard')}
          >
            <span className="material-icons">dashboard</span>
            <span>Dashboard</span>
          </button>
          <button
            className="sidebar-nav-item"
            onClick={() => navigate('/bug-fix')}
          >
            <span className="material-icons">bug_report</span>
            <span>Bug Fixing</span>
          </button>
          <button
            className="sidebar-nav-item"
            onClick={() => navigate('/refactor')}
          >
            <span className="material-icons">code</span>
            <span>Refactoring</span>
          </button>
          <button
            className="sidebar-nav-item"
            onClick={() => navigate('/deploy')}
          >
            <span className="material-icons">rocket_launch</span>
            <span>Deployment</span>
          </button>
          <button
            className="sidebar-nav-item"
            onClick={() => navigate('/settings')}
          >
            <span className="material-icons">settings</span>
            <span>Settings</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="home-main">
        {/* Top Navbar */}
        <header className="dashboard-navbar">
          <div className="navbar-left">
            <div className="navbar-logo">
              <span className="logo-icon material-icons">code</span>
              <span className="logo-text">Engineer AI</span>
            </div>
          </div>
          
          <div className="navbar-center">
            <div className="search-container">
              <span className="search-icon material-icons">search</span>
              <input type="text" placeholder="Search projects, code, or documentation..." className="search-input" />
            </div>
          </div>
          
          <div className="navbar-right">
            <button className="notification-btn">
              <span className="material-icons">notifications</span>
              <span className="notification-badge">3</span>
            </button>
            <ProfileDropdown />
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="home-content">
          {/* Premium Hero Section */}
          <section className="premium-hero">
            <div className="hero-content">
              <h1 className="hero-headline">
                AI That Writes, Fixes & Ships Code
              </h1>
              <p className="hero-subtext">
                Transform your development workflow with intelligent automation
              </p>
              <button className="primary-cta" onClick={() => navigate('/dashboard')}>
                Get Started
                <span className="material-icons">arrow_forward</span>
              </button>
            </div>
          </section>

          {/* Feature Cards Grid */}
          <section className="features-section">
            <div className="features-grid">
              <div className="feature-card" onClick={() => navigate('/bug-fix')}>
                <div className="feature-icon">
                  <span className="material-icons">bug_report</span>
                </div>
                <h3 className="feature-title">Bug Fixing</h3>
                <p className="feature-description">
                  Automatically detect and fix bugs in any programming language
                </p>
                <div className="feature-arrow">
                  <span className="material-icons">arrow_forward</span>
                </div>
              </div>
              
              <div className="feature-card" onClick={() => navigate('/refactor')}>
                <div className="feature-icon">
                  <span className="material-icons">auto_fix_high</span>
                </div>
                <h3 className="feature-title">Refactoring</h3>
                <p className="feature-description">
                  Improve code quality and maintainability without changing functionality
                </p>
                <div className="feature-arrow">
                  <span className="material-icons">arrow_forward</span>
                </div>
              </div>
              
              <div className="feature-card" onClick={() => navigate('/deployment')}>
                <div className="feature-icon">
                  <span className="material-icons">rocket_launch</span>
                </div>
                <h3 className="feature-title">Deployment</h3>
                <p className="feature-description">
                  Streamline CI/CD pipelines with intelligent deployment automation
                </p>
                <div className="feature-arrow">
                  <span className="material-icons">arrow_forward</span>
                </div>
              </div>
            </div>
          </section>

          {/* Quick Access Section */}
          <section className="quick-access-section">
            <div className="quick-access-header">
              <h2 className="section-title">Quick Access</h2>
            </div>
            <div className="quick-access-grid">
              <div className="quick-access-card">
                <h3 className="quick-access-title">Recent Actions</h3>
                <div className="recent-actions">
                  {quickActions.slice(0, 3).map((action, index) => (
                    <div key={index} className="recent-action-item">
                      <span className="action-icon material-icons">{action.icon}</span>
                      <div className="action-details">
                        <span className="action-title">{action.title}</span>
                        <span className="action-time">2 hours ago</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="quick-access-card">
                <h3 className="quick-access-title">Shortcuts</h3>
                <div className="shortcuts-grid">
                  <button className="shortcut-item" onClick={() => navigate('/dashboard')}>
                    <span className="material-icons">dashboard</span>
                    <span>Dashboard</span>
                  </button>
                  <button className="shortcut-item" onClick={() => navigate('/bug-fix')}>
                    <span className="material-icons">bug_report</span>
                    <span>Bug Fix</span>
                  </button>
                  <button className="shortcut-item" onClick={() => navigate('/refactor')}>
                    <span className="material-icons">auto_fix_high</span>
                    <span>Refactor</span>
                  </button>
                  <button className="shortcut-item" onClick={() => navigate('/deployment')}>
                    <span className="material-icons">rocket_launch</span>
                    <span>Deploy</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Home;
