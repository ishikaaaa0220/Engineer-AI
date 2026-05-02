import React, { useState, useRef, useEffect } from 'react';
import './AICodeAssistant.css';

const EnhancedAICodeAssistant = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('auto'); // Auto-detect mode
  const [detectedLanguage, setDetectedLanguage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('fixed');
  const [supportedLanguages, setSupportedLanguages] = useState([]);
  const [autoDetectEnabled, setAutoDetectEnabled] = useState(true);
  const fileInputRef = useRef(null);

  // Load supported languages on component mount
  useEffect(() => {
    fetchSupportedLanguages();
  }, []);

  // Auto-detect language when code changes
  useEffect(() => {
    if (autoDetectEnabled && code.trim()) {
      detectLanguage(code);
    }
  }, [code, autoDetectEnabled]);

  const fetchSupportedLanguages = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/ai/supported-languages');
      const data = await response.json();
      if (data.success) {
        setSupportedLanguages([
          { name: 'Auto Detect', value: 'auto', description: 'Automatically detect programming language' },
          ...data.data
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch supported languages:', error);
    }
  };

  const detectLanguage = async (codeText) => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/ai/detect-language', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: codeText
        })
      });

      const data = await response.json();
      if (data.success) {
        setDetectedLanguage(data.data);
        if (language === 'auto') {
          // Update language for analysis
          setLanguage(data.data.detected_language);
        }
      }
    } catch (error) {
      console.error('Language detection failed:', error);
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
      const analysisLanguage = language === 'auto' ? detectedLanguage?.detected_language || 'javascript' : language;
      
      // Use comprehensive syntax fixing
      const response = await fetch('http://localhost:5000/api/v1/syntax/fix-all', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          language: analysisLanguage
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
        setDetectedLanguage({
          detected_language: data.data.file_info?.detected_language,
          confidence: data.data.file_info?.detection_confidence
        });
        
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
    if (newLanguage !== 'auto') {
      setAutoDetectEnabled(false);
    } else {
      setAutoDetectEnabled(true);
      if (code.trim()) {
        detectLanguage(code);
      }
    }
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

  const getLanguageIcon = (lang) => {
    const icons = {
      javascript: 'javascript',
      typescript: 'code',
      python: 'data_object',
      java: 'coffee',
      cpp: 'memory',
      csharp: 'developer_mode',
      php: 'web',
      ruby: 'ruby',
      go: 'rocket',
      rust: 'shield',
      swift: 'apple',
      kotlin: 'android',
      auto: 'auto_fix_high'
    };
    return icons[lang] || 'code';
  };

  return (
    <div className="ai-code-assistant">
      <div className="ai-header">
        <h1 className="ai-title">Enhanced AI Code Assistant</h1>
        <p className="ai-subtitle">Auto-detects language and fixes bugs with AI-powered analysis</p>
      </div>

      {/* Language Detection Status */}
      {detectedLanguage && detectedLanguage.detected && (
        <div className="language-detection-status">
          <div className="detection-info">
            <span className="material-icons" style={{ color: '#3b82f6' }}>
              {getLanguageIcon(detectedLanguage.detected_language)}
            </span>
            <span className="detected-language">
              Detected: {detectedLanguage.detected_language.toUpperCase()}
            </span>
            <span className="confidence-badge">
              {Math.round(detectedLanguage.confidence * 100)}% confidence
            </span>
          </div>
        </div>
      )}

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
            accept=".js,.ts,.jsx,.tsx,.py,.java,.cpp,.c++,.cc,.cxx,.h,.hpp,.cs,.php,.rb,.go,.rs,.swift,.kt"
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

        <div className="control-group">
          <label className="control-label">Auto-Detect</label>
          <button 
            className={`toggle-btn ${autoDetectEnabled ? 'active' : ''}`}
            onClick={() => setAutoDetectEnabled(!autoDetectEnabled)}
          >
            <span className="material-icons">
              {autoDetectEnabled ? 'auto_fix_high' : 'auto_fix_off'}
            </span>
            {autoDetectEnabled ? 'Enabled' : 'Disabled'}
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
          placeholder={`Enter your code here... (AI will auto-detect the language)`}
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
            <h3>Enhanced Analysis Results</h3>
            <div className="analysis-info">
              <span className="analysis-method">
                Method: {result.analysis_method || 'rule-based'}
              </span>
              <span className="language-used">
                Language: {result.language_detected?.language || 'unknown'}
              </span>
            </div>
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

          {/* Summary Statistics */}
          <div className="summary-section">
            <h4>Analysis Summary</h4>
            <div className="summary-grid">
              <div className="summary-item">
                <span className="summary-label">Total Bugs</span>
                <span className="summary-value">{result.summary?.total_bugs || 0}</span>
              </div>
              <div className="summary-item critical">
                <span className="summary-label">Critical</span>
                <span className="summary-value">{result.summary?.critical_issues || 0}</span>
              </div>
              <div className="summary-item high">
                <span className="summary-label">High</span>
                <span className="summary-value">{result.summary?.high_issues || 0}</span>
              </div>
              <div className="summary-item medium">
                <span className="summary-label">Medium</span>
                <span className="summary-value">{result.summary?.medium_issues || 0}</span>
              </div>
              <div className="summary-item low">
                <span className="summary-label">Low</span>
                <span className="summary-value">{result.summary?.low_issues || 0}</span>
              </div>
              <div className="summary-item improvements">
                <span className="summary-label">Improvements</span>
                <span className="summary-value">{result.summary?.total_improvements || 0}</span>
              </div>
            </div>
          </div>

          {/* Complexity Analysis */}
          {result.complexity_analysis && (
            <div className="complexity-section">
              <h4>Complexity Analysis</h4>
              <div className="complexity-grid">
                <div className="complexity-item">
                  <span className="complexity-label">Cyclomatic Complexity</span>
                  <span className="complexity-value">{result.complexity_analysis.cyclomatic_complexity}</span>
                </div>
                <div className="complexity-item">
                  <span className="complexity-label">Cognitive Complexity</span>
                  <span className="complexity-value">{result.complexity_analysis.cognitive_complexity}</span>
                </div>
                <div className="complexity-item">
                  <span className="complexity-label">Maintainability Index</span>
                  <span className="complexity-value">{result.complexity_analysis.maintainability_index}</span>
                </div>
              </div>
            </div>
          )}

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
                      {bug.line_number && (
                        <span className="bug-line">Line {bug.line_number}</span>
                      )}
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
          {(result.improvements?.length > 0 || result.performance_optimizations?.length > 0 || result.security_fixes?.length > 0 || result.best_practices_applied?.length > 0) && (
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

              {result.best_practices_applied?.length > 0 && (
                <div className="improvement-group">
                  <h5>Best Practices Applied</h5>
                  <ul>
                    {result.best_practices_applied.map((practice, index) => (
                      <li key={index}>{practice}</li>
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

export default EnhancedAICodeAssistant;
