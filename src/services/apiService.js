// API Service - Handles all API calls with proper error handling and fallbacks

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Mock API responses for development
const mockResponses = {
  '/fix-code': {
    success: true,
    data: {
      fixedCode: `// Fixed code with AI assistance
function calculateSum(a, b) {
  // Added parameter validation
  if (typeof a !== "number" || typeof b !== "number") {
    throw new Error("Both parameters must be numbers");
  }
  return a + b;
}`,
      fixes: [
        "Added parameter type validation",
        "Added error handling for invalid inputs", 
        "Improved code documentation"
      ],
      errorSummary: {
        total: 3,
        syntax: 1,
        logical: 1,
        performance: 1
      }
    }
  },
  '/refactor-code': {
    success: true,
    data: {
      refactoredCode: '// Refactored code with modern patterns\nconst calculateSum = (a, b) => {\n  const validateNumbers = (num) => {\n    if (typeof num !== "number") {\n      throw new Error("Parameter must be a number");\n    }\n  };\n  \n  validateNumbers(a);\n  validateNumbers(b);\n  return a + b;\n};',
      improvements: [
        "Converted to arrow function",
        "Added input validation helper",
        "Improved code structure"
      ]
    }
  },
  '/deploy': {
    success: true,
    data: {
      deploymentId: 'deploy_' + Date.now(),
      status: 'success',
      url: 'https://app-production.example.com',
      logs: [
        "Deployment started",
        "Building application",
        "Running tests",
        "Deploying to production"
      ]
    }
  },
  '/github/validate': {
    success: true,
    data: {
      valid: true,
      repository: 'username/repository',
      permissions: ['read', 'write']
    }
  }
};

class ApiService {
  constructor() {
    this.useMockApi = false;
  }

  // Generic API call method
  async apiCall(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.getApiKey()}`,
        ...options.headers
      },
      ...options
    };

    try {
      if (this.useMockApi) {
        return await this.mockApiCall(endpoint, options);
      }

      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`API call failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Mock API implementation
  async mockApiCall(endpoint, options = {}) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

    const mockData = mockResponses[endpoint];
    if (!mockData) {
      throw new Error(`Mock endpoint not found: ${endpoint}`);
    }

    // Simulate occasional failures for testing (reduced rate)
    if (Math.random() < 0.02) { // 2% chance of failure
      throw new Error('Simulated API failure for testing');
    }

    return mockData;
  }

  // Bug fixing API
  async fixCode(code, language) {
    return this.apiCall('/fix-code', {
      method: 'POST',
      body: JSON.stringify({ code, language })
    });
  }

  // Code refactoring API
  async refactorCode(code, options = {}) {
    return this.apiCall('/refactor-code', {
      method: 'POST',
      body: JSON.stringify({ code, ...options })
    });
  }

  // Deployment API
  async deploy(repoUrl, environment) {
    return this.apiCall('/deploy', {
      method: 'POST',
      body: JSON.stringify({ repoUrl, environment })
    });
  }

  // GitHub validation
  async validateGithubToken(token) {
    return this.apiCall('/github/validate', {
      method: 'POST',
      headers: {
        'Authorization': `token ${token}`
      }
    });
  }

  // Get API usage statistics
  async getUsageStats() {
    return this.apiCall('/usage/stats', {
      method: 'GET'
    });
  }

  // API key management
  getApiKey() {
    return localStorage.getItem('ai_api_key') || '';
  }

  setApiKey(key) {
    localStorage.setItem('ai_api_key', key);
  }

  // GitHub token management
  getGithubToken() {
    return localStorage.getItem('github_token') || '';
  }

  setGithubToken(token) {
    localStorage.setItem('github_token', token);
  }

  // Check if API is configured
  isApiConfigured() {
    return !!this.getApiKey();
  }

  // Check if GitHub is connected
  isGithubConnected() {
    return !!this.getGithubToken();
  }
}

// Create singleton instance
const apiService = new ApiService();

export default apiService;
