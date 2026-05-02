import React, { useState, useEffect, useCallback } from 'react';
import './EnhancedComprehensiveBugFixer.css';
import { useFocusMode } from '../contexts/FocusModeContext';

// Simple debounce function implementation
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

const EnhancedComprehensiveBugFixer = () => {
  const { isFocusMode, toggleFocusMode, exitFocusMode } = useFocusMode();
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('auto');
  const [result, setResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingStatus, setTrainingStatus] = useState(null);
  const [showFixedCode, setShowFixedCode] = useState(false);
  const [bugPatterns, setBugPatterns] = useState(null);
  const [supportedLanguages, setSupportedLanguages] = useState(null);

  // Real-time analysis with debouncing
  const debouncedAnalysis = useCallback(
    debounce(async (codeToAnalyze) => {
      if (!codeToAnalyze.trim()) return;
      await analyzeCode(codeToAnalyze);
    }, 800),
    []
  );

  useEffect(() => {
    if (code) {
      debouncedAnalysis(code);
    }
  }, [code, debouncedAnalysis]);

  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  const analyzeCode = async (codeToAnalyze = code) => {
    if (!codeToAnalyze.trim()) {
      setResult(null);
      return;
    }

    setIsAnalyzing(true);

    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-comprehensive-bug-fixer/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: codeToAnalyze,
          language: language
        })
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
        setShowFixedCode(false);
      }
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const detectAndFixAllEnhancedBugs = async () => {
    if (!code.trim()) return;

    setIsAnalyzing(true);
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-comprehensive-bug-fixer/detect-and-fix-all', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          language: language
        })
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
        setShowFixedCode(true);
      }
    } catch (error) {
      console.error('Detection and fixing failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const trainEnhancedModel = async () => {
    setIsTraining(true);
    setTrainingStatus(null);

    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-comprehensive-bug-fixer/train', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (data.success) {
        setTrainingStatus(data.data);
      }
    } catch (error) {
      console.error('Training failed:', error);
    } finally {
      setIsTraining(false);
    }
  };

  const generateEnhancedTrainingData = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-comprehensive-bug-fixer/generate-training-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (data.success) {
        alert(`Enhanced training data generated:\n\nTotal examples: ${data.data.total_examples}\nLanguages: ${data.data.languages.join(', ')}\nCategories: ${Object.keys(data.data.categories).join(', ')}`);
      }
    } catch (error) {
      console.error('Enhanced training data generation failed:', error);
    }
  };

  const validateEnhancedCode = async () => {
    if (!code.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-comprehensive-bug-fixer/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          language: language
        })
      });

      const data = await response.json();

      if (data.success) {
        const validation = data.data;
        alert(`Enhanced Code Validation Results:\n\nValid: ${validation.is_valid ? 'Yes' : 'No'}\nScore: ${Math.round(validation.score * 100)}%\nErrors: ${validation.errors.length}\nWarnings: ${validation.warnings.length}`);
      }
    } catch (error) {
      console.error('Enhanced validation failed:', error);
    }
  };

  const getEnhancedBugPatterns = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-comprehensive-bug-fixer/bug-patterns');
      const data = await response.json();

      if (data.success) {
        setBugPatterns(data.data);
      }
    } catch (error) {
      console.error('Failed to get enhanced bug patterns:', error);
    }
  };

  const getEnhancedSupportedLanguages = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-comprehensive-bug-fixer/supported-languages');
      const data = await response.json();

      if (data.success) {
        setSupportedLanguages(data.data);
      }
    } catch (error) {
      console.error('Failed to get enhanced supported languages:', error);
    }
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

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'syntax_errors': 
        return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="16 18 22 12 16 6"/>
          <polyline points="8 6 2 12 8 18"/>
        </svg>;
      case 'structure_errors': 
        return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect width="18" height="18" x="3" y="3" rx="2"/>
          <path d="M3 9h18"/>
          <path d="M9 21V9"/>
        </svg>;
      case 'spelling_errors': 
        return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20V10"/>
          <path d="M18 20V4"/>
          <path d="M6 20v-4"/>
        </svg>;
      case 'flow_errors': 
        return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 12h18"/>
          <path d="M3 6h18"/>
          <path d="M3 18h18"/>
        </svg>;
      case 'website_flow_errors': 
        return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/>
          <path d="M2 12h20"/>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
        </svg>;
      default: 
        return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2v20"/>
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
        </svg>;
    }
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'syntax_errors': return 'Syntax Errors';
      case 'structure_errors': return 'Structure Errors';
      case 'spelling_errors': return 'Spelling Errors';
      case 'flow_errors': return 'Flow Errors';
      case 'website_flow_errors': return 'Website Flow Errors';
      default: return 'Unknown';
    }
  };

  
  const getIssueStats = () => {
    if (!result) return { total: 0, syntax: 0, structure: 0, spelling: 0, flow: 0, website: 0 };
    
    return {
      total: result.issues_detected.length,
      syntax: result.issues_detected.filter(i => i.category === 'syntax_errors').length,
      structure: result.issues_detected.filter(i => i.category === 'structure_errors').length,
      spelling: result.issues_detected.filter(i => i.category === 'spelling_errors').length,
      flow: result.issues_detected.filter(i => i.category === 'flow_errors').length,
      website: result.issues_detected.filter(i => i.category === 'website_flow_errors').length
    };
  };

  const issueStats = getIssueStats();

  return (
    <>
      <div className={`enhanced-comprehensive-bug-fixer ${isFocusMode ? 'focus-mode-active' : ''}`}>
        <div className="assistant-header">
          <h1>Enhanced Comprehensive Bug Fixer AI</h1>
          <p>Advanced AI model trained to detect and fix ALL types of bugs including missing symbols, line management, and spelling corrections</p>
          {isFocusMode && (
            <div style={{ marginTop: 'var(--space-sm)', fontSize: 'var(--font-size-sm)', color: 'var(--color-accent-600)' }}>
              Focus Mode Active - Press Escape to exit
            </div>
          )}
        </div>

        <div className="controls-section">
        <div className="control-group">
            <label htmlFor="language-select">Programming Language</label>
            <select
              id="language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="language-select"
            >
              <option value="auto">Auto Detect</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="c">C</option>
              <option value="html">HTML</option>
            </select>
          </div>

          <div className="action-buttons">
            <button
              onClick={analyzeCode}
              disabled={isAnalyzing || !code.trim()}
              className="btn btn-secondary"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              {isAnalyzing ? 'Analyzing...' : 'Analyze'}
            </button>
            <button
              onClick={detectAndFixAllEnhancedBugs}
              disabled={isAnalyzing || !code.trim()}
              className="btn btn-primary"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
                <path d="M21 3v5h-5"/>
                <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
                <path d="M8 16H3v5"/>
              </svg>
              {isAnalyzing ? 'Fixing...' : 'Detect & Fix All Enhanced'}
            </button>
            <button
              onClick={validateEnhancedCode}
              disabled={!code.trim()}
              className="btn btn-success"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Validate
            </button>
            <button
              onClick={getEnhancedBugPatterns}
              className="btn btn-secondary"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="8" y1="6" x2="21" y2="6"/>
                <line x1="8" y1="12" x2="21" y2="12"/>
                <line x1="8" y1="18" x2="21" y2="18"/>
                <line x1="3" y1="6" x2="3.01" y2="6"/>
                <line x1="3" y1="12" x2="3.01" y2="12"/>
                <line x1="3" y1="18" x2="3.01" y2="18"/>
              </svg>
              Bug Patterns
            </button>
            <button
              onClick={getEnhancedSupportedLanguages}
              className="btn btn-secondary"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m5 8 6 6"/>
                <path d="m4 14 1 1 7-7"/>
                <path d="m20 8-6 6"/>
                <path d="m19 14 1 1-7 7"/>
              </svg>
              Languages
            </button>
          </div>
        </div>

        <div className="code-input-section">
          <div className="input-header">
            <h3>Code Input</h3>
            {result && (
              <div className="issue-stats">
                <span className="stat-item">Total: {issueStats.total}</span>
                <span className="stat-item syntax">Syntax: {issueStats.syntax}</span>
                <span className="stat-item structure">Structure: {issueStats.structure}</span>
                <span className="stat-item spelling">Spelling: {issueStats.spelling}</span>
                <span className="stat-item flow">Flow: {issueStats.flow}</span>
                <span className="stat-item website">Website: {issueStats.website}</span>
              </div>
            )}
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your code here to detect and fix ALL enhanced bugs including missing symbols, line management, and spelling..."
            className="code-textarea"
            spellCheck={false}
          />
          {isAnalyzing && (
            <div className="analysis-indicator">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="spinning">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
              Analyzing code for all enhanced bug types...
            </div>
          )}
        </div>

        {result && (
          <div className="analysis-section">
            <h3>Enhanced Comprehensive Bug Analysis Results</h3>
            <div className="analysis-grid">
              <div className="analysis-card">
                <h4>Syntax Errors</h4>
                <div className="analysis-details">
                  <div className="detail-item">
                    <span className="detail-label">Count:</span>
                    <span className="detail-value">{result.analysis.syntax_errors.count}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Severity:</span>
                    <span className="detail-value">High</span>
                  </div>
                </div>
              </div>

              <div className="analysis-card">
                <h4>Structure Errors</h4>
                <div className="analysis-details">
                  <div className="detail-item">
                    <span className="detail-label">Count:</span>
                    <span className="detail-value">{result.analysis.structure_errors.count}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Severity:</span>
                    <span className="detail-value">Medium</span>
                  </div>
                </div>
              </div>

              <div className="analysis-card">
                <h4>Spelling Errors</h4>
                <div className="analysis-details">
                  <div className="detail-item">
                    <span className="detail-label">Count:</span>
                    <span className="detail-value">{result.analysis.spelling_errors.count}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Severity:</span>
                    <span className="detail-value">Medium</span>
                  </div>
                </div>
              </div>

              <div className="analysis-card">
                <h4>Flow Errors</h4>
                <div className="analysis-details">
                  <div className="detail-item">
                    <span className="detail-label">Count:</span>
                    <span className="detail-value">{result.analysis.flow_errors.count}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Severity:</span>
                    <span className="detail-value">High</span>
                  </div>
                </div>
              </div>

              <div className="analysis-card">
                <h4>Website Flow Errors</h4>
                <div className="analysis-details">
                  <div className="detail-item">
                    <span className="detail-label">Count:</span>
                    <span className="detail-value">{result.analysis.website_flow_errors.count}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Severity:</span>
                    <span className="detail-value">High</span>
                  </div>
                </div>
              </div>

              <div className="analysis-card">
                <h4>Confidence Score</h4>
                <div className="analysis-details">
                  <div className="detail-item">
                    <span className="detail-label">Score:</span>
                    <span className="detail-value">{Math.round(result.confidence * 100)}%</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Status:</span>
                    <span className="detail-value">Excellent</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {result && result.issues_detected.length > 0 && (
          <div className="issues-section">
            <h3>Detected Issues ({result.issues_detected.length})</h3>
            <div className="issues-list">
              {result.issues_detected.map((issue, index) => (
                <div key={issue.id} className="issue-item">
                  <div className="issue-header">
                    <div style={{ color: getSeverityColor(issue.severity) }}>
                      {getCategoryIcon(issue.category)}
                    </div>
                    <span className="issue-category">{getCategoryLabel(issue.category)}</span>
                    <span className="issue-type">{issue.type.replace('_', ' ')}</span>
                    <span className="issue-severity" style={{ color: getSeverityColor(issue.severity) }}>
                      {issue.severity.toUpperCase()}
                    </span>
                    <span className="issue-line">Line: {issue.line}</span>
                    <span className="issue-language">{issue.language.toUpperCase()}</span>
                  </div>
                  <div className="issue-description">
                    {issue.description}
                  </div>
                  <div className="issue-context">
                    <span className="context-label">Context:</span>
                    <span className="context-value">{issue.context}</span>
                  </div>
                  <div className="issue-content">
                    <span className="content-label">Code:</span>
                    <span className="content-value">{issue.content}</span>
                  </div>
                  {issue.original && issue.corrected && (
                    <div className="issue-correction">
                      <span className="correction-label">Correction:</span>
                      <span className="correction-value">{issue.original} → {issue.corrected}</span>
                    </div>
                  )}
                  {issue.variable && (
                    <div className="issue-variable">
                      <span className="variable-label">Variable:</span>
                      <span className="variable-value">{issue.variable}</span>
                    </div>
                  )}
                  {issue.handler && (
                    <div className="issue-handler">
                      <span className="handler-label">Handler:</span>
                      <span className="handler-value">{issue.handler}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {result && result.fixes_applied && result.fixes_applied.length > 0 && (
          <div className="results-section">
            <div className="results-header">
              <h3>Fixed Code</h3>
              <div className="view-toggle">
                <button
                  className={`view-btn ${!showFixedCode ? 'active' : ''}`}
                  onClick={() => setShowFixedCode(false)}
                >
                  Original
                </button>
                <button
                  className={`view-btn ${showFixedCode ? 'active' : ''}`}
                  onClick={() => setShowFixedCode(true)}
                >
                  Fixed
                </button>
              </div>
            </div>
            
            <div className="code-display">
              <pre className="code-output">
                <code>{showFixedCode ? result.fixed_code : result.original_code}</code>
              </pre>
            </div>

            <div className="fixes-applied">
              <h4>Fixes Applied ({result.fixes_applied.length})</h4>
              <div className="fixes-list">
                {result.fixes_applied.map((fix, index) => (
                  <div key={index} className="fix-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    <span>{fix.description}</span>
                    <span className="confidence">Confidence: {Math.round(fix.confidence * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="training-section">
          <h3>Enhanced Comprehensive Bug Fixer AI Model Training</h3>
          <div className="training-controls">
            <button
              onClick={generateEnhancedTrainingData}
              className="btn btn-secondary"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10 9 9 9 8 9"/>
              </svg>
              Generate Enhanced Training Data
            </button>
            <button
              onClick={trainEnhancedModel}
              disabled={isTraining}
              className="btn btn-primary"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                <path d="M9 12l2 2 4-4"/>
              </svg>
              {isTraining ? 'Training...' : 'Train Enhanced Model'}
            </button>
          </div>
          
          {trainingStatus && (
            <div className="training-status">
              <h4>Enhanced Training Completed!</h4>
              <div className="training-details">
                <div className="detail-item">
                  <span className="detail-label">Model ID:</span>
                  <span className="detail-value">{trainingStatus.model_id}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Languages:</span>
                  <span className="detail-value">{trainingStatus.languages.join(', ')}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Training Data:</span>
                  <span className="detail-value">{trainingStatus.training_data_size} examples</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Categories:</span>
                  <span className="detail-value">{trainingStatus.categories_trained.length}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Accuracy:</span>
                  <span className="detail-value">{Math.round(trainingStatus.accuracy * 100)}%</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {bugPatterns && (
          <div className="bug-patterns-section">
            <h3>Enhanced Bug Patterns</h3>
            <div className="patterns-grid">
              {Object.entries(bugPatterns.enhanced_bug_patterns).map(([category, patterns]) => (
                <div key={category} className="pattern-category">
                  <h4>{category.replace('_', ' ').toUpperCase()}</h4>
                  {Object.entries(patterns).map(([patternName, patternData]) => (
                    <div key={patternName} className="pattern-item">
                      <h5>{patternName.replace('_', ' ').toUpperCase()}</h5>
                      <p>{patternData.description}</p>
                      <div className="pattern-examples">
                        <h6>Examples:</h6>
                        {patternData.examples.map((example, index) => (
                          <div key={index} className="example-item">
                            <code>{example}</code>
                          </div>
                        ))}
                      </div>
                      <div className="pattern-meta">
                        <span className="severity" style={{ color: getSeverityColor(patternData.severity) }}>
                          {patternData.severity}
                        </span>
                        <span className="fix-method">{patternData.fix_method}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {supportedLanguages && (
          <div className="supported-languages-section">
            <h3>Enhanced Supported Languages</h3>
            <div className="languages-grid">
              {Object.entries(supportedLanguages.languages).map(([langCode, langInfo]) => (
                <div key={langCode} className="language-item">
                  <h4>{langInfo.name}</h4>
                  <div className="language-details">
                    <div className="detail-item">
                      <span className="detail-label">Extensions:</span>
                      <span className="detail-value">{langInfo.extensions.join(', ')}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Features:</span>
                      <span className="detail-value">{langInfo.features.join(', ')}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Enhanced Capabilities:</span>
                      <span className="detail-value">{langInfo.enhanced_capabilities.join(', ')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="examples-section">
          <h3>Enhanced Test Examples</h3>
          <div className="examples-grid">
            <div className="example-card">
              <h4>Missing Symbols - C Language</h4>
              <pre className="example-code">
                <code>{`include <stdio.h>
int main() {
    printf("Hello");
    return 0;
}`}</code>
              </pre>
              <button 
                onClick={() => setCode(`include <stdio.h>\nint main() {\n    printf("Hello");\n    return 0;\n}`)}
                className="btn btn-small btn-secondary"
              >
                Test This
              </button>
            </div>
            
            <div className="example-card">
              <h4>Spelling Errors - JavaScript</h4>
              <pre className="example-code">
                <code>{`let wold = "Hello Wold";
let countr = 0;
function calcualteSum(a, b) {
    return a + b;
}
let resut = calcualteSum(5, 10);
console.log(resut);`}</code>
              </pre>
              <button 
                onClick={() => setCode(`let wold = "Hello Wold";\nlet countr = 0;\nfunction calcualteSum(a, b) {\n    return a + b;\n}\nlet resut = calcualteSum(5, 10);\nconsole.log(resut);`)}
                className="btn btn-small btn-secondary"
              >
                Test This
              </button>
            </div>
            
            <div className="example-card">
              <h4>Missing Lines - Python</h4>
              <pre className="example-code">
                <code>{`def calculate_sum(a, b):
    result = a + b

def process_list(items):
    for i in range(len(items)):
        print(items[i])
        i += 1`}</code>
              </pre>
              <button 
                onClick={() => setCode(`def calculate_sum(a, b):\n    result = a + b\n\ndef process_list(items):\n    for i in range(len(items)):\n        print(items[i])\n        i += 1`)}
                className="btn btn-small btn-secondary"
              >
                Test This
              </button>
            </div>
            
            <div className="example-card">
              <h4>Extra Lines - JavaScript</h4>
              <pre className="example-code">
                <code>{`let x = 5;



let y = 10;
console.log(x + y);
console.log(x + y);
console.log(x + y);`}</code>
              </pre>
              <button 
                onClick={() => setCode(`let x = 5;\n\n\n\nlet y = 10;\nconsole.log(x + y);\nconsole.log(x + y);\nconsole.log(x + y);`)}
                className="btn btn-small btn-secondary"
              >
                Test This
              </button>
            </div>
            
            <div className="example-card">
              <h4>Website Flow - HTML</h4>
              <pre className="example-code">
                <code>{`<button onclick="clickHandler()">Click me</button>
<div id="content"></div>
<input type="text" id="username">`}</code>
              </pre>
              <button 
                onClick={() => setCode(`<button onclick="clickHandler()">Click me</button>\n<div id="content"></div>\n<input type="text" id="username">`)}
                className="btn btn-small btn-secondary"
              >
                Test This
              </button>
            </div>
            
            <div className="example-card">
              <h4>C++ Missing Hashtags & Lines</h4>
              <pre className="example-code">
                <code>{`include <iostream>
using namespace std;

int main()
    int x
    x = 5
    cout << "Value: " << x
    return 0

void proccess_data()
    int countr = 0
    while (countr < 10)
        cout << countr
        countr++
`}</code>
              </pre>
              <button 
                onClick={() => setCode(`include <iostream>\nusing namespace std;\n\nint main()\n    int x\n    x = 5\n    cout << "Value: " << x\n    return 0\n\nvoid proccess_data()\n    int countr = 0\n    while (countr < 10)\n        cout << countr\n        countr++\n`)}
                className="btn btn-small btn-secondary"
              >
                Test This
              </button>
            </div>
            
            <div className="example-card">
              <h4>C++ Missing Include Statements</h4>
              <pre className="example-code">
                <code>{`int main() {
    cout << "Hello World!" << endl;
    vector<int> numbers = {1, 2, 3};
    string message = "Done";
    return 0;
}`}</code>
              </pre>
              <button 
                onClick={() => setCode(`int main() {\n    cout << "Hello World!" << endl;\n    vector<int> numbers = {1, 2, 3};\n    string message = "Done";\n    return 0;\n}`)}
                className="btn btn-small btn-secondary"
              >
                Test This
              </button>
            </div>
            
            <div className="example-card">
              <h4>C++ Complex Missing Elements</h4>
              <pre className="example-code">
                <code>{`include <iostream>
include <vector>

define MAX_SIZE 100

int main()
    int arr[MAX_SIZE]
    int countr = 0
    for (int i = 0; i < MAX_SIZE; i++)
        arr[i] = i
        countr++
    
    cout << "Total elements: " << countr
    return 0`}</code>
              </pre>
              <button 
                onClick={() => setCode(`include <iostream>\ninclude <vector>\n\ndefine MAX_SIZE 100\n\nint main()\n    int arr[MAX_SIZE]\n    int countr = 0\n    for (int i = 0; i < MAX_SIZE; i++)\n        arr[i] = i\n        countr++\n    \n    cout << "Total elements: " << countr\n    return 0`)}
                className="btn btn-small btn-secondary"
              >
                Test This
              </button>
            </div>
          </div>
        </div>

        <div className="features-section">
          <h3>Enhanced Comprehensive Bug Fixer Features</h3>
          <div className="features-grid">
            <div className="feature-item">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="16 18 22 12 16 6"/>
                <polyline points="8 6 2 12 8 18"/>
              </svg>
              <h4>Symbol Correction</h4>
              <p>Detects and fixes missing symbols like hashtags, brackets, operators</p>
            </div>
            <div className="feature-item">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6"/>
                <line x1="3" y1="12" x2="21" y2="12"/>
                <line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
              <h4>Line Management</h4>
              <p>Adds missing lines and removes extra/redundant lines</p>
            </div>
            <div className="feature-item">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20V10"/>
                <path d="M18 20V4"/>
                <path d="M6 20v-4"/>
              </svg>
              <h4>Spelling Correction</h4>
              <p>Corrects spelling errors in variables, functions, and keywords</p>
            </div>
            <div className="feature-item">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect width="18" height="18" x="3" y="3" rx="2"/>
                <path d="M3 9h18"/>
                <path d="M9 21V9"/>
              </svg>
              <h4>Structure Analysis</h4>
              <p>Analyzes and fixes code structure and organization</p>
            </div>
            <div className="feature-item">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
              <h4>Flow Validation</h4>
              <p>Ensures proper code flow with initialization and completeness</p>
            </div>
            <div className="feature-item">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M2 12h20"/>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
              <h4>Website Optimization</h4>
              <p>Optimizes website flow with event handlers and DOM manipulation</p>
            </div>
            <div className="feature-item">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m5 8 6 6"/>
                <path d="m4 14 1 1 7-7"/>
                <path d="m20 8-6 6"/>
                <path d="m19 14 1 1-7 7"/>
              </svg>
              <h4>Multi-Language Support</h4>
              <p>Supports JavaScript, Python, Java, C++, C, and HTML</p>
            </div>
            <div className="feature-item">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
                <path d="M21 3v5h-5"/>
                <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
                <path d="M8 16H3v5"/>
              </svg>
              <h4>Automatic Fixing</h4>
              <p>AI-powered automatic correction with high confidence scoring</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EnhancedComprehensiveBugFixer;
