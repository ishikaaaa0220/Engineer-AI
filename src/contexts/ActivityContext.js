import React, { createContext, useContext, useState, useCallback } from 'react';

const ActivityContext = createContext();

export const useActivity = () => {
  const context = useContext(ActivityContext);
  if (!context) {
    throw new Error('useActivity must be used within an ActivityProvider');
  }
  return context;
};

export const ActivityProvider = ({ children }) => {
  const [activities, setActivities] = useState([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const addActivity = useCallback((type, action, status, details = '') => {
    const newActivity = {
      id: Date.now(),
      timestamp: new Date(),
      type,
      action,
      status,
      details
    };
    
    setActivities(prev => [newActivity, ...prev].slice(0, 50)); // Keep last 50 activities
  }, []);

  const clearActivities = useCallback(() => {
    setActivities([]);
  }, []);

  const togglePanel = useCallback(() => {
    setIsPanelOpen(prev => !prev);
  }, []);

  const openPanel = useCallback(() => {
    setIsPanelOpen(true);
  }, []);

  const closePanel = useCallback(() => {
    setIsPanelOpen(false);
  }, []);

  const value = {
    activities,
    isPanelOpen,
    addActivity,
    clearActivities,
    togglePanel,
    openPanel,
    closePanel
  };

  return (
    <ActivityContext.Provider value={value}>
      {children}
    </ActivityContext.Provider>
  );
};
