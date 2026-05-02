import React, { useState, useRef } from 'react';
import './AICodeAssistant.css';

const AICodeAssistant = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('fixed'); // 'fixed', 'refactored', 'comparison'
  const [supportedLanguages, setSupportedLanguages] = useState([]);
  const fileInputRef = useRef(null);

  // Load supported languages on component mount
  React.useEffect(() => {
    fetchSupportedLanguages();
  }, []);

  const fetchSupportedLanguages = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/ai/supported-languages');
      const data = await response.json();
      if (data.success) {
        setSupportedLanguages(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch supported languages:', error);
    }
  };

  const handleAnalyzeCode = async () => {
    if (!code.trim()) {
      setError('Please enter some code to analyze');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/api/v1/ai/fix-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          language
        })
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
        setViewMode('fixed');
      } else {
        setError(data.message || 'Failed to analyze code');
      }
    } catch (error) {
      console.error('Analysis error:', error);
      setError('Failed to connect to AI service');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('codeFile', file);

      const response = await fetch('http://localhost:5000/api/v1/ai/fix-code-file', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
        setViewMode('fixed');
        // Set the code from file
        const reader = new FileReader();
        reader.onload = (e) => setCode(e.target.result);
        reader.readAsText(file);
      } else {
        setError(data.message || 'Failed to analyze file');
      }
    } catch (error) {
      console.error('File upload error:', error);
      setError('Failed to upload and analyze file');
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    setResult(null);
    setError('');
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return '#dc2626';
      case 'high': return '#ea580c';
      case 'medium': return '#ca8a04';
      case 'low': return '#16a34a';
      default: return '#6b7280';
    }
  };

  const getBugIcon = (type) => {
    switch (type) {
      case 'syntax': return 'code';
      case 'security': return 'security';
      case 'performance': return 'speed';
      case 'quality': return 'build';
      case 'maintainability': return 'auto_fix_high';
      default: return 'bug_report';
    }
  };

  return (
    <div className="ai-code-assistant">
      <div className="ai-header">
        <h1 className="ai-title">AI Code Assistant</h1>
        <p className="ai-subtitle">Analyze, fix, and refactor your code with AI</p>
      </div>

      <div className="ai-controls">
        <div className="control-group">
          <label className="control-label">Programming Language</label>
          <select 
            value={language} 
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="language-select"
          >
            {supportedLanguages.map(lang => (
              <option key={lang.value} value={lang.value}>
                {lang.name} - {lang.description}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label className="control-label">Upload File</label>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".js,.ts,.py,.java,.cpp,.c++,.cc,.cxx,.h,.hpp"
            className="file-input"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="upload-btn"
            disabled={loading}
          >
            <span className="material-icons">upload_file</span>
            Choose File
          </button>
        </div>
      </div>

      <div className="code-input-section">
        <div className="input-header">
          <h3>Original Code</h3>
          <div className="input-actions">
            <button 
              onClick={() => setCode('')}
              className="clear-btn"
              disabled={loading}
            >
              <span className="material-icons">clear</span>
              Clear
            </button>
            <button 
              onClick={handleAnalyzeCode}
              className="analyze-btn"
              disabled={loading || !code.trim()}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <span className="material-icons">smart_toy</span>
                  Analyze Code
                </>
              )}
            </button>
          </div>
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={`Enter your ${language} code here or upload a file...`}
          className="code-textarea"
          disabled={loading}
        />
      </div>

      {error && (
        <div className="error-message">
          <span className="material-icons">error</span>
          {error}
        </div>
      )}

      {result && (
        <div className="results-section">
          <div className="results-header">
            <h3>Analysis Results</h3>
            <div className="view-toggle">
              <button 
                className={viewMode === 'fixed' ? 'active' : ''}
                onClick={() => setViewMode('fixed')}
              >
                Fixed Code
              </button>
              <button 
                className={viewMode === 'refactored' ? 'active' : ''}
                onClick={() => setViewMode('refactored')}
              >
                Refactored Code
              </button>
              <button 
                className={viewMode === 'comparison' ? 'active' : ''}
                onClick={() => setViewMode('comparison')}
              >
                Comparison
              </button>
            </div>
          </div>

          {/* Bugs Found Section */}
          {result.bugs_found && result.bugs_found.length > 0 && (
            <div className="bugs-section">
              <h4>Bugs Found ({result.summary?.total_bugs || 0})</h4>
              <div className="bugs-list">
                {result.bugs_found.map((bug, index) => (
                  <div key={index} className="bug-item">
                    <div className="bug-header">
                      <span className="material-icons" style={{ color: getSeverityColor(bug.severity) }}>
                        {getBugIcon(bug.type)}
                      </span>
                      <span className="bug-type">{bug.type}</span>
                      <span className="bug-severity" style={{ color: getSeverityColor(bug.severity) }}>
                        {bug.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="bug-description">{bug.description}</p>
                    {bug.suggestion && (
                      <div className="bug-suggestion">
                        <strong>Suggestion:</strong> {bug.suggestion}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Code Display */}
          <div className="code-display">
            {viewMode === 'fixed' && result.fixed_code && (
              <div className="code-section">
                <h4>Fixed Code</h4>
                <pre className="code-output">
                  <code>{result.fixed_code}</code>
                </pre>
              </div>
            )}

            {viewMode === 'refactored' && result.refactored_code && (
              <div className="code-section">
                <h4>Refactored Code</h4>
                <pre className="code-output">
                  <code>{result.refactored_code}</code>
                </pre>
              </div>
            )}

            {viewMode === 'comparison' && (
              <div className="comparison-section">
                <div className="comparison-column">
                  <h4>Original Code</h4>
                  <pre className="code-output">
                    <code>{code}</code>
                  </pre>
                </div>
                <div className="comparison-column">
                  <h4>Refactored Code</h4>
                  <pre className="code-output">
                    <code>{result.refactored_code || result.fixed_code}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Improvements Section */}
          {(result.improvements?.length > 0 || result.performance_optimizations?.length > 0 || result.security_fixes?.length > 0) && (
            <div className="improvements-section">
              <h4>Improvements Made</h4>
              
              {result.improvements?.length > 0 && (
                <div className="improvement-group">
                  <h5>General Improvements</h5>
                  <ul>
                    {result.improvements.map((improvement, index) => (
                      <li key={index}>{improvement}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.performance_optimizations?.length > 0 && (
                <div className="improvement-group">
                  <h5>Performance Optimizations</h5>
                  <ul>
                    {result.performance_optimizations.map((opt, index) => (
                      <li key={index}>{opt}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.security_fixes?.length > 0 && (
                <div className="improvement-group">
                  <h5>Security Fixes</h5>
                  <ul>
                    {result.security_fixes.map((fix, index) => (
                      <li key={index}>{fix}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AICodeAssistant;
