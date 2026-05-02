// API Configuration
export const API_CONFIG = {
  // Base URLs
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api',
  MOCK_BASE_URL: 'http://localhost:8000/api',
  
  // Endpoints
  ENDPOINTS: {
    // Code Analysis
    FIX_CODE: '/fix-code',
    REFACTOR_CODE: '/refactor-code',
    ANALYZE_CODE: '/analyze-code',
    
    // Deployment
    DEPLOY: '/deploy',
    DEPLOY_STATUS: '/deploy/status',
    
    // GitHub Integration
    GITHUB_VALIDATE: '/github/validate',
    GITHUB_REPOS: '/github/repos',
    
    // Usage & Analytics
    USAGE_STATS: '/usage/stats',
    ACTIVITY_LOG: '/activity/log',
    
    // AI Services
    AI_COMPLETION: '/ai/completion',
    AI_SUGGESTIONS: '/ai/suggestions'
  },
  
  // Timeouts (in milliseconds)
  TIMEOUTS: {
    DEFAULT: 30000,
    UPLOAD: 120000,
    ANALYSIS: 60000
  },
  
  // Retry configuration
  RETRY: {
    MAX_ATTEMPTS: 3,
    DELAY: 1000,
    BACKOFF_FACTOR: 2
  },
  
  // Headers
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};

// Environment detection
export const isDevelopment = () => {
  return process.env.NODE_ENV === 'development';
};

export const isProduction = () => {
  return process.env.NODE_ENV === 'production';
};

export const shouldUseMockApi = () => {
  return !process.env.REACT_APP_API_URL || isDevelopment();
};

export default API_CONFIG;
