import React, { createContext, useState, useContext, useEffect } from 'react';

const FocusModeContext = createContext();

export const useFocusMode = () => {
  const context = useContext(FocusModeContext);
  if (!context) {
    throw new Error('useFocusMode must be used within a FocusModeProvider');
  }
  return context;
};

export const FocusModeProvider = ({ children }) => {
  const [isFocusMode, setIsFocusMode] = useState(false);

  const toggleFocusMode = () => {
    setIsFocusMode(!isFocusMode);
  };

  const enterFocusMode = () => {
    setIsFocusMode(true);
  };

  const exitFocusMode = () => {
    setIsFocusMode(false);
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Ctrl/Cmd + Shift + F to toggle focus mode
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'F') {
        event.preventDefault();
        toggleFocusMode();
      }
      // Escape to exit focus mode
      if (event.key === 'Escape' && isFocusMode) {
        exitFocusMode();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isFocusMode]);

  // Add/remove focus mode class to body
  useEffect(() => {
    if (isFocusMode) {
      document.body.classList.add('focus-mode-active');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.classList.remove('focus-mode-active');
      document.body.style.overflow = '';
    }
  }, [isFocusMode]);

  const value = {
    isFocusMode,
    toggleFocusMode,
    enterFocusMode,
    exitFocusMode
  };

  return (
    <FocusModeContext.Provider value={value}>
      {children}
    </FocusModeContext.Provider>
  );
};

export default FocusModeContext;
