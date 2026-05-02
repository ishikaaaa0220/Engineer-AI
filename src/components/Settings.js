import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Settings.css';
import { useTheme } from '../contexts/ThemeContext';
import { useActivity } from '../contexts/ActivityContext';
import ProfileDropdown from './ProfileDropdown';
import apiService from '../services/apiService';

const Settings = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme, isDark } = useTheme();
  const { addActivity } = useActivity();
  
  // Form states
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [githubToken, setGithubToken] = useState('');
  const [showGithubToken, setShowGithubToken] = useState(false);
  const [githubConnected, setGithubConnected] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState('success');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', path: '/dashboard' },
    { id: 'bug-fix', label: 'Bug Fixing', icon: 'bug_report', path: '/bug-fix' },
    { id: 'refactor', label: 'Refactoring', icon: 'autorenew', path: '/refactor' },
    { id: 'deploy', label: 'Deployment', icon: 'rocket_launch', path: '/deploy' },
    { id: 'home', label: 'Home', icon: 'home', path: '/home' },
    { id: 'settings', label: 'Settings', icon: 'settings', path: '/settings' }
  ];

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedApiKey = localStorage.getItem('ai_api_key') || '';
    const savedGithubToken = localStorage.getItem('github_token') || '';
    const savedGithubConnected = localStorage.getItem('github_connected') === 'true';
    
    setApiKey(savedApiKey);
    setGithubToken(savedGithubToken);
    setGithubConnected(savedGithubConnected);
  }, []);

  // Show notification helper
  const showNotificationMessage = (message, type = 'success') => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);
    
    setTimeout(() => {
      setShowNotification(false);
    }, 3000);
  };

  // Save settings
  const handleSave = () => {
    // Save to API service and localStorage
    apiService.setApiKey(apiKey);
    apiService.setGithubToken(githubToken);
    
    localStorage.setItem('ai_api_key', apiKey);
    localStorage.setItem('github_token', githubToken);
    localStorage.setItem('github_connected', githubConnected.toString());
    localStorage.setItem('theme', theme);
    
    showNotificationMessage('Settings saved successfully!', 'success');
    addActivity('settings', 'Updated settings', 'success', 'Configuration saved');
  };

  // Test GitHub connection
  const handleTestGithubConnection = async () => {
    if (!githubToken.trim()) {
      showNotificationMessage('Please enter a GitHub token first', 'error');
      return;
    }
    
    try {
      showNotificationMessage('Testing GitHub connection...', 'info');
      
      // Use API service to validate token
      const response = await apiService.validateGithubToken(githubToken);
      
      if (response.success && response.data.valid) {
        setGithubConnected(true);
        apiService.setGithubToken(githubToken);
        localStorage.setItem('github_connected', 'true');
        showNotificationMessage('GitHub connection successful!', 'success');
        addActivity('settings', 'Connected GitHub account', 'success', 'Token validated');
      } else {
        throw new Error('Invalid GitHub token');
      }
      
    } catch (error) {
      setGithubConnected(false);
      showNotificationMessage('GitHub connection failed: ' + error.message, 'error');
      addActivity('settings', 'GitHub connection failed', 'error', error.message);
    }
  };

  // Disconnect GitHub
  const handleDisconnectGithub = () => {
    setGithubConnected(false);
    localStorage.setItem('github_connected', 'false');
    showNotificationMessage('GitHub disconnected', 'info');
    addActivity('settings', 'Disconnected GitHub', 'info', 'Integration disabled');
  };

  // Reset to defaults
  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all settings to default?')) {
      setApiKey('');
      setGithubToken('');
      setGithubConnected(false);
      
      localStorage.removeItem('ai_api_key');
      localStorage.removeItem('github_token');
      localStorage.removeItem('github_connected');
      
      showNotificationMessage('Settings reset to default', 'info');
      addActivity('settings', 'Reset settings', 'info', 'Restored defaults');
    }
  };

  return (
    <div className="settings">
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
              className={`sidebar-nav-item ${item.id === 'settings' ? 'active' : ''}`}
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

      <main className="settings-main">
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
            <div className="theme-toggle-container">
              <button 
                className="theme-toggle-btn"
                onClick={toggleTheme}
                title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              >
                <span className="theme-icon">
                  {isDark ? '☀️' : '🌙'}
                </span>
                <span className="theme-label">
                  {isDark ? 'Light' : 'Dark'}
                </span>
              </button>
            </div>
            <ProfileDropdown />
          </div>
        </header>

        <div className="settings-content-wrapper">
          {/* Notification */}
          {showNotification && (
            <div className={`notification ${notificationType}`}>
              <span className="notification-icon">
                {notificationType === 'success' ? '✓' : notificationType === 'error' ? '✗' : 'ℹ'}
              </span>
              <span className="notification-message">{notificationMessage}</span>
              <button className="notification-close" onClick={() => setShowNotification(false)}>×</button>
            </div>
          )}
          
          <div className="settings-content">
        <div className="page-header">
          <h1>⚙️ Settings</h1>
          <p>Configure your AI Engineering Assistant preferences</p>
        </div>
        
        {/* API Configuration Section */}
        <div className="settings-section">
          <h2>🔑 API Configuration</h2>
          <p className="section-description">Configure your AI service API keys for code analysis and refactoring</p>
          
          <div className="setting-item">
            <div className="setting-label-group">
              <label>AI Service API Key</label>
              <span className="setting-hint">Used for bug fixing and code refactoring</span>
            </div>
            <div className="input-group">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your API key"
                className="setting-input"
              />
              <button 
                className="toggle-visibility"
                onClick={() => setShowApiKey(!showApiKey)}
                title={showApiKey ? 'Hide API key' : 'Show API key'}
              >
                {showApiKey ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          
          <div className="api-status">
            {apiKey ? (
              <span className="status-badge success">
                <span className="status-dot"></span>
                API Key configured
              </span>
            ) : (
              <span className="status-badge warning">
                <span className="status-dot"></span>
                API Key not set
              </span>
            )}
          </div>
        </div>
        
        {/* GitHub Integration Section */}
        <div className="settings-section">
          <h2>🔗 GitHub Integration</h2>
          <p className="section-description">Connect your GitHub account for deployment and repository management</p>
          
          <div className="setting-item">
            <div className="setting-label-group">
              <label>GitHub Personal Access Token</label>
              <span className="setting-hint">Required for deployment features</span>
            </div>
            <div className="input-group">
              <input
                type={showGithubToken ? 'text' : 'password'}
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxx"
                className="setting-input"
              />
              <button 
                className="toggle-visibility"
                onClick={() => setShowGithubToken(!showGithubToken)}
                title={showGithubToken ? 'Hide token' : 'Show token'}
              >
                {showGithubToken ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          
          <div className="github-actions">
            {!githubConnected ? (
              <button 
                className="test-connection-btn"
                onClick={handleTestGithubConnection}
              >
                Test Connection
              </button>
            ) : (
              <div className="connection-status">
                <span className="status-badge success">
                  <span className="status-dot connected"></span>
                  ✓ Connected to GitHub
                </span>
                <button 
                  className="disconnect-btn"
                  onClick={handleDisconnectGithub}
                >
                  Disconnect
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Appearance Section */}
        <div className="settings-section">
          <h2>🎨 Appearance</h2>
          <p className="section-description">Customize the look and feel of your dashboard</p>
          
          <div className="setting-item">
            <div className="setting-label-group">
              <label>Theme Mode</label>
              <span className="setting-hint">Choose your preferred color scheme</span>
            </div>
            <div className="theme-toggle-container">
              <button 
                className={`theme-toggle-btn ${isDark ? 'active' : ''}`}
                onClick={() => isDark || toggleTheme()}
              >
                <span className="theme-icon">🌙</span>
                <span>Dark</span>
              </button>
              <button 
                className={`theme-toggle-btn ${!isDark ? 'active' : ''}`}
                onClick={() => !isDark || toggleTheme()}
              >
                <span className="theme-icon">☀️</span>
                <span>Light</span>
              </button>
            </div>
          </div>
          
          <div className="current-theme-display">
            <span className="theme-label">Current Theme:</span>
            <span className="theme-value">{isDark ? 'Dark Mode' : 'Light Mode'}</span>
          </div>
        </div>
        
        {/* Actions */}
        <div className="settings-actions">
          <button className="save-button" onClick={handleSave}>
            <span className="btn-icon">💾</span>
            Save Settings
          </button>
          <button className="reset-button" onClick={handleReset}>
            <span className="btn-icon">↺</span>
            Reset to Default
          </button>
        </div>
      </div>
      </div>
      </main>
    </div>
  );
};

export default Settings;
