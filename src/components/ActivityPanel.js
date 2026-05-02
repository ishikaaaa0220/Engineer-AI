import React, { useRef, useEffect } from 'react';
import './ActivityPanel.css';
import { useActivity } from '../contexts/ActivityContext';

const ActivityPanel = () => {
  const { activities, isPanelOpen, togglePanel, clearActivities } = useActivity();
  const logsEndRef = useRef(null);

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isPanelOpen) {
      scrollToBottom();
    }
  }, [activities, isPanelOpen]);

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return '✓';
      case 'error':
        return '✗';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return '•';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return '#10b981';
      case 'error':
        return '#ef4444';
      case 'warning':
        return '#f59e0b';
      case 'info':
        return '#3b82f6';
      default:
        return '#9ca3af';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'bugfix':
        return '🐛';
      case 'refactor':
        return '⚡';
      case 'deploy':
        return '🚀';
      default:
        return '📝';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'bugfix':
        return 'BUG_FIX';
      case 'refactor':
        return 'REFACTOR';
      case 'deploy':
        return 'DEPLOY';
      default:
        return 'ACTION';
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <button 
        className={`activity-toggle ${isPanelOpen ? 'active' : ''}`}
        onClick={togglePanel}
        title="View Activity Log"
      >
        <span className="toggle-icon">📋</span>
        {activities.length > 0 && (
          <span className="activity-badge">{activities.length}</span>
        )}
      </button>

      {/* Activity Panel */}
      <div className={`activity-panel ${isPanelOpen ? 'open' : ''}`}>
        <div className="activity-panel-header">
          <div className="panel-title">
            <span className="terminal-icon">⌘</span>
            <h3>Activity Log</h3>
          </div>
          <div className="panel-actions">
            <button 
              className="clear-btn"
              onClick={clearActivities}
              title="Clear all activities"
            >
              Clear
            </button>
            <button 
              className="close-btn"
              onClick={togglePanel}
              title="Close panel"
            >
              ×
            </button>
          </div>
        </div>

        <div className="activity-panel-body">
          {activities.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📭</span>
              <p>No recent activities</p>
              <span className="empty-hint">Actions will appear here when you use the app</span>
            </div>
          ) : (
            <div className="activity-logs">
              {activities.map((activity) => (
                <div 
                  key={activity.id} 
                  className={`activity-entry ${activity.status}`}
                >
                  <div className="entry-header">
                    <span className="timestamp">
                      [{formatTimestamp(activity.timestamp)}]
                    </span>
                    <span 
                      className="status-icon"
                      style={{ color: getStatusColor(activity.status) }}
                    >
                      {getStatusIcon(activity.status)}
                    </span>
                    <span className="type-badge">
                      {getTypeIcon(activity.type)} {getTypeLabel(activity.type)}
                    </span>
                  </div>
                  <div className="entry-content">
                    <span className="action-text">{activity.action}</span>
                    {activity.details && (
                      <span className="details-text">{activity.details}</span>
                    )}
                  </div>
                </div>
              ))}
              <div ref={logsEndRef} />
            </div>
          )}
        </div>

        <div className="activity-panel-footer">
          <span className="footer-text">
            {activities.length} activity{activities.length !== 1 ? 'ies' : 'y'} recorded
          </span>
          <div className="terminal-blink">
            <span className="cursor">_</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default ActivityPanel;
