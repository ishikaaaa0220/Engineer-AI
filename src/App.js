import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import './styles/theme.css';
import './styles/design-system.css';
import { ThemeProvider } from './contexts/ThemeContext';
import { ActivityProvider } from './contexts/ActivityContext';
import { AuthProvider } from './contexts/AuthContext';
import { FocusModeProvider, useFocusMode } from './contexts/FocusModeContext';
import PrivateRoute from './components/PrivateRoute';

// Page Components
import Login from './components/Login';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import BugFixing from './components/BugFixing';
import CodeRefactor from './components/CodeRefactor';
import Deployment from './components/Deployment';
import Settings from './components/Settings';

// Global Focus Mode Component
const GlobalFocusModeWrapper = ({ children }) => {
  const { isFocusMode, toggleFocusMode, exitFocusMode } = useFocusMode();
  
  if (isFocusMode) {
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
          {children}
        </div>
      </div>
    );
  }
  
  return (
    <>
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
      {children}
    </>
  );
};

const FocusModeApp = () => {
  return (
    <GlobalFocusModeWrapper>
      <div className="App">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/home" element={
            <PrivateRoute>
              <Home />
            </PrivateRoute>
          } />
          <Route path="/dashboard" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />
          <Route path="/bug-fix" element={
            <PrivateRoute>
              <BugFixing />
            </PrivateRoute>
          } />
          <Route path="/refactor" element={
            <PrivateRoute>
              <CodeRefactor />
            </PrivateRoute>
          } />
          <Route path="/deploy" element={
            <PrivateRoute>
              <Deployment />
            </PrivateRoute>
          } />
          <Route path="/settings" element={
            <PrivateRoute>
              <Settings />
            </PrivateRoute>
          } />
        </Routes>
      </div>
    </GlobalFocusModeWrapper>
  );
};

function App() {
  return (
    <ThemeProvider>
      <ActivityProvider>
        <AuthProvider>
          <FocusModeProvider>
            <Router>
              <FocusModeApp />
            </Router>
          </FocusModeProvider>
        </AuthProvider>
      </ActivityProvider>
    </ThemeProvider>
  );
}

export default App;
