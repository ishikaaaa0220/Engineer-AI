import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Deployment.css';
import { useActivity } from '../contexts/ActivityContext';
import ProfileDropdown from './ProfileDropdown';
import apiService from '../services/apiService';

const Deployment = () => {
  const navigate = useNavigate();
  const { addActivity } = useActivity();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [repoUrl, setRepoUrl] = useState('');
  const [environment, setEnvironment] = useState('development');
  const [status, setStatus] = useState('idle'); // idle, loading, success, failed
  const [logs, setLogs] = useState([]);
  const [progress, setProgress] = useState(0);
  
  const logsEndRef = useRef(null);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', path: '/dashboard' },
    { id: 'bug-fix', label: 'Bug Fixing', icon: 'bug_report', path: '/bug-fix' },
    { id: 'refactor', label: 'Refactoring', icon: 'autorenew', path: '/refactor' },
    { id: 'deploy', label: 'Deployment', icon: 'rocket_launch', path: '/deploy' },
    { id: 'home', label: 'Home', icon: 'home', path: '/home' },
    { id: 'settings', label: 'Settings', icon: 'settings', path: '/settings' }
  ];

  const environments = [
    { value: 'development', label: 'Development', color: 'var(--brand-blue)' },
    { value: 'production', label: 'Production', color: 'var(--brand-green)' }
  ];

  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { 
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, 
      message, 
      timestamp, 
      type 
    }]);
  };

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const deployApplication = async () => {
    setStatus('loading');
    setProgress(0);
    setLogs([]);
    
    try {
      addLog('Initializing deployment pipeline...', 'info');
      setProgress(10);
      
      // Validate GitHub token
      if (!apiService.isGithubConnected()) {
        throw new Error('GitHub token not configured. Please set it in Settings.');
      }
      
      addLog(`Connecting to GitHub repository: ${repoUrl}`, 'info');
      setProgress(20);
      
      const response = await apiService.deploy(repoUrl, environment);
      
      if (response.success) {
        const { deploymentId, url, logs: deploymentLogs } = response.data;
        
        // Display deployment logs
        for (const log of deploymentLogs) {
          addLog(log, 'info');
          setProgress(prev => Math.min(prev + 10, 90));
        }
        
        setStatus('success');
        setProgress(100);
        addLog(`✅ Deployment to ${environment} completed successfully!`, 'success');
        addLog(`🌐 Application URL: ${url}`, 'success');
        addLog(`📋 Deployment ID: ${deploymentId}`, 'info');
        
        addActivity('deploy', `Deployed to ${environment}`, 'success', repoUrl || 'Unknown repository');
        
      } else {
        throw new Error('Deployment API returned failure');
      }
      
    } catch (error) {
      setStatus('failed');
      addLog(`❌ Deployment failed: ${error.message}`, 'error');
      addLog('Please check your repository URL and GitHub token', 'warning');
      
      addActivity('deploy', `Deployment to ${environment} failed`, 'error', error.message);
    }
  };

  const handleDeploy = () => {
    if (!repoUrl.trim()) {
      addLog('⚠️ Please enter a GitHub repository URL', 'warning');
      return;
    }
    
    deployApplication();
  };

  const getStatusColor = () => {
    switch (status) {
      case 'loading': return '#f59e0b';
      case 'success': return '#10b981';
      case 'failed': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'loading': return 'Deploying...';
      case 'success': return 'Deployment Successful';
      case 'failed': return 'Deployment Failed';
      default: return 'Ready to Deploy';
    }
  };

  const clearLogs = () => {
    setLogs([]);
    setStatus('idle');
    setProgress(0);
  };

  return (
    <div className="deployment">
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
              className={`sidebar-nav-item ${item.id === 'deploy' ? 'active' : ''}`}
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

      <main className="deployment-main">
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

        <div className="deployment-content">
          <div className="deployment-header">
            <h1>🚀 Deployment Dashboard</h1>
            <p>CI/CD Pipeline Management</p>
          </div>

          <div className="deployment-dashboard">
          {/* Configuration Panel */}
          <div className="config-panel">
            <h2>Deployment Configuration</h2>
            
            <div className="form-group">
              <label htmlFor="repo-url">GitHub Repository URL</label>
              <input
                id="repo-url"
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/username/repository"
                className="repo-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="environment">Environment</label>
              <select
                id="environment"
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                className="environment-select"
              >
                {environments.map(env => (
                  <option key={env.value} value={env.value}>
                    {env.label}
                  </option>
                ))}
              </select>
            </div>

            <button 
              className={`deploy-button ${status === 'loading' ? 'loading' : ''}`}
              onClick={handleDeploy}
              disabled={status === 'loading'}
            >
              {status === 'loading' ? (
                <>
                  <span className="spinner"></span>
                  <span>Deploying...</span>
                </>
              ) : (
                <>
                  <span className="icon">🚀</span>
                  <span>Deploy</span>
                </>
              )}
            </button>
          </div>

          {/* Status Panel */}
          <div className="status-panel">
            <h2>Deployment Status</h2>
            
            <div className="status-display" style={{ borderColor: getStatusColor() }}>
              <div 
                className="status-indicator" 
                style={{ backgroundColor: getStatusColor() }}
              >
                {status === 'loading' && <span className="pulse"></span>}
              </div>
              <div className="status-info">
                <h3 style={{ color: getStatusColor() }}>{getStatusText()}</h3>
                {status === 'loading' && (
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${progress}%`, backgroundColor: getStatusColor() }}
                    ></div>
                  </div>
                )}
                <span className="progress-text">{progress}%</span>
              </div>
            </div>

            <div className="environment-badge" style={{ backgroundColor: environments.find(e => e.value === environment)?.color }}>
              {environments.find(e => e.value === environment)?.label}
            </div>
          </div>

          {/* Logs Section */}
          <div className="logs-section">
            <div className="logs-header">
              <h2>📋 Deployment Logs</h2>
              <button className="clear-logs-btn" onClick={clearLogs}>
                Clear Logs
              </button>
            </div>
          
            <div className="logs-container">
              {logs.length === 0 ? (
                <div className="logs-placeholder">
                  <span>Deployment logs will appear here...</span>
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className={`log-entry ${log.type}`}>
                    <span className="log-timestamp">[{log.timestamp}]</span>
                    <span className="log-message">{log.message}</span>
                  </div>
                ))
              )}
              <div ref={logsEndRef} />
            </div>
          </div>

          {/* Pipeline Visualization */}
          <div className="pipeline-section">
            <h2>CI/CD Pipeline</h2>
            <div className="pipeline-steps">
              <div className={`pipeline-step ${progress >= 10 ? 'active' : ''} ${progress >= 20 ? 'completed' : ''}`}>
                <div className="step-icon">📥</div>
                <span>Clone</span>
              </div>
              <div className="pipeline-connector"></div>
              <div className={`pipeline-step ${progress >= 30 ? 'active' : ''} ${progress >= 40 ? 'completed' : ''}`}>
                <div className="step-icon">📦</div>
                <span>Install</span>
              </div>
              <div className="pipeline-connector"></div>
              <div className={`pipeline-step ${progress >= 50 ? 'active' : ''} ${progress >= 70 ? 'completed' : ''}`}>
                <div className="step-icon">🔨</div>
                <span>Build</span>
              </div>
              <div className="pipeline-connector"></div>
              <div className={`pipeline-step ${progress >= 80 ? 'active' : ''} ${progress >= 90 ? 'completed' : ''}`}>
                <div className="step-icon">🧪</div>
                <span>Test</span>
              </div>
              <div className="pipeline-connector"></div>
              <div className={`pipeline-step ${progress >= 95 ? 'active' : ''} ${progress >= 100 ? 'completed' : ''}`}>
                <div className="step-icon">🚀</div>
                <span>Deploy</span>
              </div>
            </div>
          </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Deployment;
