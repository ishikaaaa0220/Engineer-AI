import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import ProfileDropdown from './ProfileDropdown';

const Dashboard = () => {
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Stats data
  const stats = [
    {
      id: 1,
      label: 'Total Fixes Done',
      value: '1,247',
      change: '+12%',
      icon: 'bug_report',
      color: 'var(--brand-red)',
      bgClass: 'stat-bg-red'
    },
    {
      id: 2,
      label: 'Code Refactored',
      value: '892',
      change: '+8%',
      icon: 'autorenew',
      color: 'var(--brand-blue)',
      bgClass: 'stat-bg-blue'
    },
    {
      id: 3,
      label: 'Deployments',
      value: '456',
      change: '+24%',
      icon: 'rocket_launch',
      color: 'var(--brand-green)',
      bgClass: 'stat-bg-green'
    },
    {
      id: 4,
      label: 'Success Rate',
      value: '99.2%',
      change: '+2%',
      icon: 'trending_up',
      color: 'var(--brand-purple)',
      bgClass: 'stat-bg-purple'
    }
  ];

  // Recent activity data
  const recentActivity = [
    { id: 1, type: 'fix', message: 'Fixed 3 bugs in user authentication module', time: '2 mins ago', icon: 'bug_report', color: 'var(--brand-red)' },
    { id: 2, type: 'refactor', message: 'Refactored payment processing service', time: '15 mins ago', icon: 'autorenew', color: 'var(--brand-blue)' },
    { id: 3, type: 'deploy', message: 'Deployed v2.4.0 to production', time: '1 hour ago', icon: 'rocket_launch', color: 'var(--brand-green)' },
    { id: 4, type: 'fix', message: 'Optimized database queries', time: '3 hours ago', icon: 'speed', color: 'var(--brand-orange)' },
    { id: 5, type: 'refactor', message: 'Updated API documentation', time: '5 hours ago', icon: 'description', color: 'var(--text-tertiary)' }
  ];

  // Performance graph data (dummy)
  const performanceData = [
    { day: 'Mon', fixes: 12, refactors: 8, deploys: 3 },
    { day: 'Tue', fixes: 19, refactors: 12, deploys: 5 },
    { day: 'Wed', fixes: 15, refactors: 10, deploys: 4 },
    { day: 'Thu', fixes: 25, refactors: 15, deploys: 7 },
    { day: 'Fri', fixes: 22, refactors: 18, deploys: 6 },
    { day: 'Sat', fixes: 8, refactors: 5, deploys: 2 },
    { day: 'Sun', fixes: 5, refactors: 3, deploys: 1 }
  ];

  const maxValue = Math.max(...performanceData.map(d => d.fixes + d.refactors + d.deploys));

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', path: '/dashboard' },
    { id: 'bug-fix', label: 'Bug Fixing', icon: 'bug_report', path: '/bug-fix' },
    { id: 'refactor', label: 'Refactoring', icon: 'autorenew', path: '/refactor' },
    { id: 'deploy', label: 'Deployment', icon: 'rocket_launch', path: '/deploy' },
    { id: 'home', label: 'Home', icon: 'home', path: '/home' },
    { id: 'settings', label: 'Settings', icon: 'settings', path: '/settings' }
  ];

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="logo-icon material-icons">bolt</span>
            {!sidebarCollapsed && <span className="logo-text">Engineer AI</span>}
          </div>
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            <span className="material-icons">
              {sidebarCollapsed ? 'chevron_right' : 'chevron_left'}
            </span>
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar-nav-item ${item.id === 'dashboard' ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
              title={sidebarCollapsed ? item.label : ''}
            >
              <span className="nav-icon material-icons">{item.icon}</span>
              {!sidebarCollapsed && <span className="nav-label">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {!sidebarCollapsed && (
            <div className="usage-stats">
              <div className="usage-label">API Usage</div>
              <div className="usage-bar">
                <div className="usage-fill" style={{ width: '72%' }}></div>
              </div>
              <div className="usage-text">72% of 10,000 calls</div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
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
              <input
                type="text"
                placeholder="Search projects, code, or documentation..."
                className="search-input"
              />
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

        {/* Dashboard Content */}
        <div className="dashboard-content">
          {/* Page Header */}
          <div className="page-header">
            <div>
              <h1 className="page-title">Dashboard</h1>
              <p className="page-subtitle">Welcome back! Here's what's happening with your projects.</p>
            </div>
            <div className="page-actions">
              <button className="btn-secondary">
                <span className="material-icons">calendar_today</span>
                Last 7 Days
              </button>
              <button className="btn-primary" onClick={() => setActiveTab && setActiveTab('bug-fixing')}>
                <span className="material-icons">add</span>
                New Project
              </button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="stats-grid">
            {stats.map((stat) => (
              <div key={stat.id} className={`stat-card ${stat.bgClass}`}>
                <div className="stat-icon-wrapper" style={{ color: stat.color }}>
                  <span className="material-icons">{stat.icon}</span>
                </div>
                <div className="stat-info">
                  <div className="stat-value">{stat.value}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
                <div className="stat-change positive">
                  <span className="material-icons">trending_up</span>
                  {stat.change}
                </div>
              </div>
            ))}
          </div>

          {/* Main Grid */}
          <div className="main-grid">
            {/* Performance Graph */}
            <div className="glass-card performance-card">
              <div className="card-header">
                <h3>Activity Overview</h3>
                <div className="card-actions">
                  <button className="action-btn active">Week</button>
                  <button className="action-btn">Month</button>
                  <button className="action-btn">Year</button>
                </div>
              </div>
              <div className="performance-chart">
                <div className="chart-legend">
                  <div className="legend-item">
                    <span className="legend-dot" style={{ background: 'var(--brand-red)' }}></span>
                    <span>Bug Fixes</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-dot" style={{ background: 'var(--brand-blue)' }}></span>
                    <span>Refactoring</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-dot" style={{ background: 'var(--brand-green)' }}></span>
                    <span>Deployments</span>
                  </div>
                </div>
                <div className="chart-bars">
                  {performanceData.map((data, index) => {
                    const total = data.fixes + data.refactors + data.deploys;
                    const height = (total / maxValue) * 200;
                    return (
                      <div key={index} className="chart-bar-container">
                        <div className="chart-bar-stack" style={{ height: `${height}px` }}>
                          <div 
                            className="bar-segment deploys" 
                            style={{ height: `${(data.deploys / total) * 100}%` }}
                          ></div>
                          <div 
                            className="bar-segment refactors" 
                            style={{ height: `${(data.refactors / total) * 100}%` }}
                          ></div>
                          <div 
                            className="bar-segment fixes" 
                            style={{ height: `${(data.fixes / total) * 100}%` }}
                          ></div>
                        </div>
                        <span className="bar-label">{data.day}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="glass-card activity-card">
              <div className="card-header">
                <h3>Recent Activity</h3>
                <button className="view-all-btn" onClick={() => setActiveTab && setActiveTab('activity')}>
                  View All
                  <span className="material-icons">arrow_forward</span>
                </button>
              </div>
              <div className="activity-list">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="activity-item">
                    <div className="activity-icon" style={{ background: `${activity.color}20`, color: activity.color }}>
                      <span className="material-icons">{activity.icon}</span>
                    </div>
                    <div className="activity-content">
                      <p className="activity-message">{activity.message}</p>
                      <span className="activity-time">{activity.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass-card quick-actions">
            <div className="card-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="actions-grid">
              <button className="action-card" onClick={() => setActiveTab && setActiveTab('bug-fixing')}>
                <div className="action-icon" style={{ color: 'var(--brand-red)' }}>
                  <span className="material-icons">bug_report</span>
                </div>
                <span className="action-label">Fix New Code</span>
                <span className="action-desc">Automatically detect and fix bugs</span>
              </button>
              <button className="action-card" onClick={() => setActiveTab && setActiveTab('code-refactor')}>
                <div className="action-icon" style={{ color: 'var(--brand-blue)' }}>
                  <span className="material-icons">autorenew</span>
                </div>
                <span className="action-label">Refactor Code</span>
                <span className="action-desc">Optimize and modernize code</span>
              </button>
              <button className="action-card" onClick={() => setActiveTab && setActiveTab('deployment')}>
                <div className="action-icon" style={{ color: 'var(--brand-green)' }}>
                  <span className="material-icons">rocket_launch</span>
                </div>
                <span className="action-label">Deploy Project</span>
                <span className="action-desc">Deploy to production or staging</span>
              </button>
              <button className="action-card">
                <div className="action-icon" style={{ color: 'var(--brand-orange)' }}>
                  <span className="material-icons">analytics</span>
                </div>
                <span className="action-label">View Reports</span>
                <span className="action-desc">Detailed performance analytics</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
