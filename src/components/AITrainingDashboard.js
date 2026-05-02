import React, { useState, useEffect } from 'react';
import './AITrainingDashboard.css';

const AITrainingDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [trainingProgress, setTrainingProgress] = useState(null);
  const [trainedModels, setTrainedModels] = useState([]);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingStatus, setTrainingStatus] = useState('idle');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [customPatterns, setCustomPatterns] = useState([]);
  const [metrics, setMetrics] = useState(null);

  const languages = [
    { value: 'all', label: 'All Languages', icon: 'language' },
    { value: 'javascript', label: 'JavaScript', icon: 'javascript' },
    { value: 'typescript', label: 'TypeScript', icon: 'code' },
    { value: 'python', label: 'Python', icon: 'data_object' },
    { value: 'java', label: 'Java', icon: 'coffee' },
    { value: 'cpp', label: 'C++', icon: 'memory' },
    { value: 'csharp', label: 'C#', icon: 'developer_mode' },
    { value: 'php', label: 'PHP', icon: 'web' },
    { value: 'ruby', label: 'Ruby', icon: 'ruby' },
    { value: 'go', label: 'Go', icon: 'rocket' },
    { value: 'rust', label: 'Rust', icon: 'shield' },
    { value: 'swift', label: 'Swift', icon: 'apple' },
    { value: 'kotlin', label: 'Kotlin', icon: 'android' }
  ];

  useEffect(() => {
    fetchTrainingProgress();
    fetchTrainedModels();
  }, []);

  const fetchTrainingProgress = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/training/progress');
      const data = await response.json();
      if (data.success) {
        setTrainingProgress(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch training progress:', error);
    }
  };

  const fetchTrainedModels = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/training/models');
      const data = await response.json();
      if (data.success) {
        setTrainedModels(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch trained models:', error);
    }
  };

  const handleGenerateTrainingData = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/training/generate-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await response.json();
      if (data.success) {
        alert(`Generated ${data.data.total_examples} training examples for ${data.data.languages.length} languages`);
      }
    } catch (error) {
      console.error('Failed to generate training data:', error);
      alert('Failed to generate training data');
    }
  };

  const handleStartTraining = async () => {
    setIsTraining(true);
    setTrainingStatus('starting');
    
    try {
      const response = await fetch('http://localhost:5000/api/v1/training/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: selectedLanguage,
          mode: 'comprehensive'
        })
      });
      const data = await response.json();
      if (data.success) {
        setTrainingStatus('training');
        alert('Training started successfully!');
        
        // Poll for progress
        const progressInterval = setInterval(() => {
          fetchTrainingProgress();
        }, 5000);
        
        // Stop polling after 30 minutes
        setTimeout(() => clearInterval(progressInterval), 30 * 60 * 1000);
      }
    } catch (error) {
      console.error('Failed to start training:', error);
      setTrainingStatus('failed');
      alert('Failed to start training');
    } finally {
      setIsTraining(false);
    }
  };

  const handleEvaluateModel = async (modelId, language) => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/training/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelId,
          language
        })
      });
      const data = await response.json();
      if (data.success) {
        setMetrics(data.data);
        alert(`Model evaluation completed: ${data.data.accuracy.toFixed(2)}% accuracy`);
      }
    } catch (error) {
      console.error('Failed to evaluate model:', error);
      alert('Failed to evaluate model');
    }
  };

  const handleDeployModel = async (modelId, language) => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/training/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelId,
          language,
          deploymentConfig: {
            scaling: 'auto',
            region: 'us-west-2',
            instances: 2
          }
        })
      });
      const data = await response.json();
      if (data.success) {
        alert(`Model deployed successfully: ${data.data.endpoint}`);
      }
    } catch (error) {
      console.error('Failed to deploy model:', error);
      alert('Failed to deploy model');
    }
  };

  const addCustomPattern = () => {
    setCustomPatterns([...customPatterns, {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      category: 'syntax',
      severity: 'medium',
      buggy_code: '// Your buggy code pattern',
      fixed_code: '// Your fixed code pattern',
      description: 'Description of the issue',
      explanation: 'Explanation of the fix',
      difficulty: 'intermediate'
    }]);
  };

  const updateCustomPattern = (id, field, value) => {
    setCustomPatterns(patterns =>
      patterns.map(p => p.id === id ? { ...p, [field]: value } : p)
    );
  };

  const removeCustomPattern = (id) => {
    setCustomPatterns(patterns => patterns.filter(p => p.id !== id));
  };

  const renderOverview = () => (
    <div className="training-overview">
      <div className="overview-cards">
        <div className="overview-card">
          <div className="card-header">
            <span className="material-icons">model_training</span>
            <h3>Training Status</h3>
          </div>
          <div className="card-content">
            <div className="status-indicator">
              <span className={`status-dot ${trainingProgress?.overall_status || 'idle'}`}></span>
              <span>{trainingProgress?.overall_status || 'Idle'}</span>
            </div>
            {trainingProgress && (
              <div className="progress-info">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${trainingProgress.progress_percentage}%` }}
                  ></div>
                </div>
                <span>{trainingProgress.progress_percentage}% Complete</span>
              </div>
            )}
          </div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <span className="material-icons">psychology</span>
            <h3>Trained Models</h3>
          </div>
          <div className="card-content">
            <div className="model-count">
              <span className="count">{trainedModels.length}</span>
              <span>Models Ready</span>
            </div>
            <div className="model-accuracy">
              {trainedModels.length > 0 && (
                <span>Avg: {(trainedModels.reduce((sum, m) => sum + m.accuracy, 0) / trainedModels.length).toFixed(1)}%</span>
              )}
            </div>
          </div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <span className="material-icons">code</span>
            <h3>Language Coverage</h3>
          </div>
          <div className="card-content">
            <div className="language-stats">
              <span>{trainedModels.length}/12</span>
              <span>Languages Covered</span>
            </div>
          </div>
        </div>
      </div>

      <div className="training-controls">
        <div className="control-group">
          <label>Training Language</label>
          <select 
            value={selectedLanguage} 
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="language-select"
          >
            {languages.map(lang => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        <button 
          onClick={handleGenerateTrainingData}
          className="btn btn-secondary"
        >
          <span className="material-icons">dataset</span>
          Generate Training Data
        </button>

        <button 
          onClick={handleStartTraining}
          className="btn btn-primary"
          disabled={isTraining}
        >
          <span className="material-icons">
            {isTraining ? 'hourglass_empty' : 'play_arrow'}
          </span>
          {isTraining ? 'Training...' : 'Start Training'}
        </button>
      </div>

      {trainingProgress && (
        <div className="training-progress">
          <h3>Training Progress</h3>
          <div className="progress-jobs">
            {trainingProgress.jobs.map((job, index) => (
              <div key={index} className="job-item">
                <div className="job-header">
                  <span className="material-icons">code</span>
                  <span className="job-language">{job.language}</span>
                  <span className={`job-status ${job.status}`}>{job.status}</span>
                </div>
                <div className="job-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${job.progress}%` }}
                    ></div>
                  </div>
                  <span>{job.progress}%</span>
                </div>
                {job.model_id && (
                  <div className="job-model">
                    <span>Model: {job.model_id}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderModels = () => (
    <div className="trained-models">
      <h3>Trained Models</h3>
      <div className="models-grid">
        {trainedModels.map((model, index) => (
          <div key={index} className="model-card">
            <div className="model-header">
              <span className="material-icons">psychology</span>
              <h4>{model.language.toUpperCase()}</h4>
              <span className={`model-status ${model.status}`}>{model.status}</span>
            </div>
            
            <div className="model-metrics">
              <div className="metric">
                <span className="metric-label">Accuracy</span>
                <span className="metric-value">{model.accuracy.toFixed(2)}%</span>
              </div>
              <div className="metric">
                <span className="metric-label">Examples</span>
                <span className="metric-value">{model.training_examples}</span>
              </div>
            </div>

            <div className="model-info">
              <div className="info-item">
                <span className="material-icons">schedule</span>
                <span>{new Date(model.trained_at).toLocaleDateString()}</span>
              </div>
              <div className="info-item">
                <span className="material-icons">code</span>
                <span className="model-id">{model.model_id.substring(0, 20)}...</span>
              </div>
            </div>

            <div className="model-actions">
              <button 
                onClick={() => handleEvaluateModel(model.model_id, model.language)}
                className="btn btn-small btn-secondary"
              >
                <span className="material-icons">analytics</span>
                Evaluate
              </button>
              <button 
                onClick={() => handleDeployModel(model.model_id, model.language)}
                className="btn btn-small btn-primary"
              >
                <span className="material-icons">cloud_upload</span>
                Deploy
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderCustomTraining = () => (
    <div className="custom-training">
      <h3>Custom Training Data</h3>
      
      <div className="custom-patterns">
        <div className="patterns-header">
          <h4>Bug Patterns</h4>
          <button onClick={addCustomPattern} className="btn btn-primary">
            <span className="material-icons">add</span>
            Add Pattern
          </button>
        </div>

        {customPatterns.map((pattern, index) => (
          <div key={pattern.id} className="pattern-card">
            <div className="pattern-header">
              <input
                type="text"
                placeholder="Pattern description"
                value={pattern.description}
                onChange={(e) => updateCustomPattern(pattern.id, 'description', e.target.value)}
                className="pattern-description"
              />
              <div className="pattern-controls">
                <select
                  value={pattern.category}
                  onChange={(e) => updateCustomPattern(pattern.id, 'category', e.target.value)}
                  className="category-select"
                >
                  <option value="syntax">Syntax</option>
                  <option value="security">Security</option>
                  <option value="performance">Performance</option>
                  <option value="quality">Quality</option>
                </select>
                <select
                  value={pattern.severity}
                  onChange={(e) => updateCustomPattern(pattern.id, 'severity', e.target.value)}
                  className="severity-select"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
                <button 
                  onClick={() => removeCustomPattern(pattern.id)}
                  className="btn btn-danger btn-small"
                >
                  <span className="material-icons">delete</span>
                </button>
              </div>
            </div>

            <div className="pattern-code">
              <div className="code-section">
                <label>Buggy Code:</label>
                <textarea
                  value={pattern.buggy_code}
                  onChange={(e) => updateCustomPattern(pattern.id, 'buggy_code', e.target.value)}
                  placeholder="Enter buggy code pattern..."
                  className="code-textarea"
                />
              </div>
              <div className="code-section">
                <label>Fixed Code:</label>
                <textarea
                  value={pattern.fixed_code}
                  onChange={(e) => updateCustomPattern(pattern.id, 'fixed_code', e.target.value)}
                  placeholder="Enter fixed code pattern..."
                  className="code-textarea"
                />
              </div>
            </div>

            <div className="pattern-explanation">
              <label>Explanation:</label>
              <textarea
                value={pattern.explanation}
                onChange={(e) => updateCustomPattern(pattern.id, 'explanation', e.target.value)}
                placeholder="Explain the fix..."
                className="explanation-textarea"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="custom-actions">
        <button className="btn btn-secondary">
          <span className="material-icons">save</span>
          Save Patterns
        </button>
        <button className="btn btn-primary">
          <span className="material-icons">play_arrow</span>
          Generate Training Data
        </button>
      </div>
    </div>
  );

  const renderMetrics = () => (
    <div className="training-metrics">
      <h3>Model Performance Metrics</h3>
      
      {metrics ? (
        <div className="metrics-dashboard">
          <div className="metrics-overview">
            <div className="metric-card">
              <span className="material-icons">accuracy</span>
              <div className="metric-info">
                <span className="metric-value">{metrics.metrics.accuracy.toFixed(2)}%</span>
                <span className="metric-label">Accuracy</span>
              </div>
            </div>
            
            <div className="metric-card">
              <span className="material-icons">speed</span>
              <div className="metric-info">
                <span className="metric-value">{metrics.metrics.latency_ms}ms</span>
                <span className="metric-label">Latency</span>
              </div>
            </div>
            
            <div className="metric-card">
              <span className="material-icons">trending_up</span>
              <div className="metric-info">
                <span className="metric-value">{metrics.metrics.throughput_rps}</span>
                <span className="metric-label">Requests/sec</span>
              </div>
            </div>
            
            <div className="metric-card">
              <span className="material-icons">error_outline</span>
              <div className="metric-info">
                <span className="metric-value">{(metrics.metrics.error_rate * 100).toFixed(2)}%</span>
                <span className="metric-label">Error Rate</span>
              </div>
            </div>
          </div>

          <div className="performance-trends">
            <h4>Performance Trends</h4>
            <div className="trend-chart">
              {metrics.performance_trends.map((trend, index) => (
                <div key={index} className="trend-point">
                  <span className="trend-date">{trend.date}</span>
                  <span className="trend-accuracy">{trend.accuracy.toFixed(2)}%</span>
                  <span className="trend-latency">{trend.latency_ms}ms</span>
                </div>
              ))}
            </div>
          </div>

          <div className="usage-stats">
            <h4>Usage Statistics</h4>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">Total Requests</span>
                <span className="stat-value">{metrics.usage_stats.total_requests.toLocaleString()}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Success Rate</span>
                <span className="stat-value">{((metrics.usage_stats.successful_requests / metrics.usage_stats.total_requests) * 100).toFixed(2)}%</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Avg Tokens/Request</span>
                <span className="stat-value">{metrics.usage_stats.avg_tokens_per_request}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Total Tokens</span>
                <span className="stat-value">{metrics.usage_stats.total_tokens_processed.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="no-metrics">
          <span className="material-icons">analytics</span>
          <p>No metrics available. Evaluate a model to see performance metrics.</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="ai-training-dashboard">
      <div className="dashboard-header">
        <h1>AI Model Training Dashboard</h1>
        <p>Train and manage AI models for code analysis across all programming languages</p>
      </div>

      <div className="dashboard-tabs">
        <button 
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <span className="material-icons">dashboard</span>
          Overview
        </button>
        <button 
          className={`tab ${activeTab === 'models' ? 'active' : ''}`}
          onClick={() => setActiveTab('models')}
        >
          <span className="material-icons">psychology</span>
          Trained Models
        </button>
        <button 
          className={`tab ${activeTab === 'custom' ? 'active' : ''}`}
          onClick={() => setActiveTab('custom')}
        >
          <span className="material-icons">code</span>
          Custom Training
        </button>
        <button 
          className={`tab ${activeTab === 'metrics' ? 'active' : ''}`}
          onClick={() => setActiveTab('metrics')}
        >
          <span className="material-icons">analytics</span>
          Metrics
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'models' && renderModels()}
        {activeTab === 'custom' && renderCustomTraining()}
        {activeTab === 'metrics' && renderMetrics()}
      </div>
    </div>
  );
};

export default AITrainingDashboard;
