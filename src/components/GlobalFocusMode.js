import React from 'react';
import { useFocusMode } from '../contexts/FocusModeContext';

const GlobalFocusMode = () => {
  const { isFocusMode, toggleFocusMode, exitFocusMode } = useFocusMode();

  if (!isFocusMode) {
    return (
      <button
        className="global-focus-mode-toggle"
        onClick={toggleFocusMode}
        title="Toggle Focus Mode (Ctrl+Shift+F)"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
          <polyline points="10 17 15 12 10 7"/>
          <line x1="15" y1="12" x2="3" y2="12"/>
        </svg>
      </button>
    );
  }

  return (
    <div className="focus-mode focus-mode-enter">
      <button
        className="global-focus-mode-exit"
        onClick={exitFocusMode}
        title="Exit Focus Mode (Escape)"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
        Exit Focus Mode
      </button>
      
      <div className="focus-mode-content">
        <div className="page-header">
          <h1>Focus Mode</h1>
          <p>Distraction-free environment for deep work. Press Escape to exit.</p>
        </div>
        <div className="main-content">
          {/* Content will be rendered here by the active page component */}
        </div>
      </div>
    </div>
  );
};

export default GlobalFocusMode;
