import React, { useState, useEffect, useCallback } from 'react';
import './AICodeAssistant.css';

const EnhancedBugFixer = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [result, setResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showFixedCode, setShowFixedCode] = useState(false);
  const [failureAnalysis, setFailureAnalysis] = useState(null);
  const [qualityMetrics, setQualityMetrics] = useState(null);

  // Real-time analysis with debouncing
  const debouncedAnalysis = useCallback(
    debounce(async (codeToAnalyze) => {
      if (!codeToAnalyze.trim()) {
        setFailureAnalysis(null);
        return;
      }
      await analyzeFailureScenarios(codeToAnalyze);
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

  const analyzeFailureScenarios = async (codeToAnalyze = code) => {
    if (!codeToAnalyze.trim()) {
      setFailureAnalysis(null);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-fixer/analyze-scenarios', {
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
        setFailureAnalysis(data.data);
      }
    } catch (error) {
      console.error('Failure scenario analysis failed:', error);
    }
  };

  const fixAndPurifyCode = async () => {
    if (!code.trim()) return;

    setIsAnalyzing(true);
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-fixer/fix-and-purify', {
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
      console.error('Enhanced bug fixing failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const purifyCode = async () => {
    if (!code.trim()) return;

    setIsAnalyzing(true);

    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-fixer/purify', {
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
        setResult({
          original_code: code,
          fixed_code: data.data.purified_code,
          language: language,
          unwanted_lines_removed: 0,
          fixes_applied: [],
          validation: data.data.validation,
          quality_score: data.data.quality_score
        });
        setShowFixedCode(true);
      }
    } catch (error) {
      console.error('Code purification failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getQualityMetrics = async () => {
    if (!code.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-fixer/quality-metrics', {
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
        setQualityMetrics(data.data);
      }
    } catch (error) {
      console.error('Quality metrics calculation failed:', error);
    }
  };

  const applyEmergencyFix = async () => {
    if (!code.trim()) return;

    setIsAnalyzing(true);

    try {
      const response = await fetch('http://localhost:5000/api/v1/enhanced-fixer/emergency-fix', {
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
        setResult({
          original_code: code,
          fixed_code: data.data.fixed_code,
          language: language,
          unwanted_lines_removed: 0,
          fixes_applied: data.data.fixes_applied,
          validation: data.data.new_validation,
          quality_score: 0.7
        });
        setShowFixedCode(true);
      }
    } catch (error) {
      console.error('Emergency fix failed:', error);
    } finally {
      setIsAnalyzing(false);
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

  const getRiskLevelColor = (level) => {
    switch (level) {
      case 'high': return '#dc2626';
      case 'medium': return '#ca8a04';
      case 'low': return '#16a34a';
      default: return '#6b7280';
    }
  };

  const getQualityColor = (score) => {
    if (score >= 0.8) return '#16a34a';
    if (score >= 0.6) return '#ca8a04';
    if (score >= 0.4) return '#ea580c';
    return '#dc2626';
  };

  return (
    <div className="ai-code-assistant">
      <div className="assistant-header">
        <h1>🚀 Enhanced Bug Fixer with Code Purification</h1>
        <p>Advanced AI system that fixes bugs AND removes unwanted/wrong lines from your code</p>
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
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="csharp">C#</option>
            <option value="php">PHP</option>
            <option value="ruby">Ruby</option>
            <option value="go">Go</option>
            <option value="rust">Rust</option>
            <option value="swift">Swift</option>
            <option value="kotlin">Kotlin</option>
          </select>
        </div>

        <div className="action-buttons">
          <button
            onClick={getQualityMetrics}
            disabled={isAnalyzing || !code.trim()}
            className="btn btn-secondary"
          >
            <span className="material-icons">analytics</span>
            {isAnalyzing ? 'Analyzing...' : 'Quality Metrics'}
          </button>
          <button
            onClick={purifyCode}
            disabled={isAnalyzing || !code.trim()}
            className="btn btn-secondary"
          >
            <span className="material-icons">cleaning_services</span>
            {isAnalyzing ? 'Purifying...' : 'Purify Only'}
          </button>
          <button
            onClick={fixAndPurifyCode}
            disabled={isAnalyzing || !code.trim()}
            className="btn btn-primary"
          >
            <span className="material-icons">auto_fix_high</span>
            {isAnalyzing ? 'Fixing...' : 'Fix & Purify'}
          </button>
          <button
            onClick={applyEmergencyFix}
            disabled={isAnalyzing || !code.trim()}
            className="btn btn-danger"
          >
            <span className="material-icons">emergency</span>
            Emergency Fix
          </button>
        </div>
      </div>

      <div className="code-input-section">
        <div className="input-header">
          <h3>Code Input</h3>
          {failureAnalysis && (
            <div className="failure-indicator">
              <span className="risk-badge" style={{ color: getRiskLevelColor(failureAnalysis.risk_level) }}>
                {failureAnalysis.risk_level.toUpperCase()} RISK
              </span>
              <span className="scenarios-count">
                {failureAnalysis.detected_scenarios.length} Issues
              </span>
            </div>
          )}
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your code here to detect and fix bugs, including removing unwanted lines..."
          className="code-textarea"
          spellCheck={false}
        />
        {isAnalyzing && (
          <div className="analysis-indicator">
            <span className="material-icons spinning">sync</span>
            Analyzing and fixing code...
          </div>
        )}
      </div>

      {failureAnalysis && (
        <div className="failure-analysis-section">
          <h3>Failure Scenario Analysis</h3>
          <div className="risk-indicator">
            <span className="risk-level" style={{ color: getRiskLevelColor(failureAnalysis.risk_level) }}>
              Risk Level: {failureAnalysis.risk_level.toUpperCase()}
            </span>
            <span className="detected-scenarios">
              Detected: {failureAnalysis.detected_scenarios.join(', ')}
            </span>
          </div>
          
          <div className="scenarios-grid">
            {failureAnalysis.detected_scenarios.map(scenario => {
              const scenarioData = failureAnalysis.details[scenario];
              return (
                <div key={scenario} className="scenario-card">
                  <h4>{scenario.replace('_', ' ').toUpperCase()}</h4>
                  <p>{scenarioData.description}</p>
                  <div className="scenario-issues">
                    {scenarioData.issues.map((issue, index) => (
                      <div key={index} className="issue-item">
                        <span className="issue-line">Line {issue.line}</span>
                        <span className="issue-description">{issue.issue}</span>
                        <span className="issue-severity" style={{ color: getSeverityColor(issue.severity) }}>
                          {issue.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {qualityMetrics && (
        <div className="quality-metrics-section">
          <h3>Quality Metrics</h3>
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-header">
                <span className="material-icons">grade</span>
                <h4>Quality Score</h4>
              </div>
              <div className="metric-value" style={{ color: getQualityColor(qualityMetrics.quality_score) }}>
                {Math.round(qualityMetrics.quality_score * 100)}%
              </div>
            </div>
            
            <div className="metric-card">
              <div className="metric-header">
                <span className="material-icons">check_circle</span>
                <h4>Validation</h4>
              </div>
              <div className="metric-value">
                {qualityMetrics.validation.is_valid ? 'Valid' : 'Invalid'}
              </div>
            </div>
            
            <div className="metric-card">
              <div className="metric-header">
                <span className="material-icons">bug_report</span>
                <h4>Syntax Errors</h4>
              </div>
              <div className="metric-value">
                {qualityMetrics.metrics.syntax_errors}
              </div>
            </div>
            
            <div className="metric-card">
              <div className="metric-header">
                <span className="material-icons">code</span>
                <h4>Lines of Code</h4>
              </div>
              <div className="metric-value">
                {qualityMetrics.metrics.lines_of_code}
              </div>
            </div>
          </div>
          
          <div className="recommendations">
            <h4>Recommendations</h4>
            <ul>
              {qualityMetrics.recommendations.map((rec, index) => (
                <li key={index}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {result && (
        <div className="results-section">
          <div className="results-header">
            <h3>Enhanced Fixing Results</h3>
            <div className="results-summary">
              <span className="fixes-count">
                {result.fixes_applied.length} Fixes Applied
              </span>
              <span className="lines-removed">
                {result.unwanted_lines_removed} Unwanted Lines Removed
              </span>
              <span className="quality-score" style={{ color: getQualityColor(result.quality_score || 0.8) }}>
                Quality: {Math.round((result.quality_score || 0.8) * 100)}%
              </span>
            </div>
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
                Fixed & Purified
              </button>
            </div>
          </div>
          
          <div className="code-display">
            <pre className="code-output">
              <code>{showFixedCode ? result.fixed_code : result.original_code}</code>
            </pre>
          </div>

          {result.fixes_applied.length > 0 && (
            <div className="fixes-applied">
              <h4>Fixes Applied ({result.fixes_applied.length})</h4>
              <div className="fixes-list">
                {result.fixes_applied.map((fix, index) => (
                  <div key={index} className="fix-item">
                    <span className="material-icons">check_circle</span>
                    <span className="fix-type">{fix.type}</span>
                    <span className="fix-description">{fix.description}</span>
                    <span className="fix-line">Line {fix.line}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.unwanted_lines_removed > 0 && (
            <div className="purification-results">
              <h4>Code Purification</h4>
              <div className="purification-stats">
                <div className="stat-item">
                  <span className="material-icons">delete</span>
                  <span>Removed {result.unwanted_lines_removed} unwanted lines</span>
                </div>
                <div className="stat-item">
                  <span className="material-icons">cleaning_services</span>
                  <span>Applied {result.purification_applied.length} purification methods</span>
                </div>
              </div>
            </div>
          )}

          {result.validation && (
            <div className="validation-results">
              <h4>Validation Results</h4>
              <div className={`validation-status ${result.validation.is_valid ? 'valid' : 'invalid'}`}>
                <span className="material-icons">
                  {result.validation.is_valid ? 'check_circle' : 'error'}
                </span>
                <span>{result.validation.is_valid ? 'Code is Valid' : 'Code has Issues'}</span>
              </div>
              
              {result.validation.errors.length > 0 && (
                <div className="validation-errors">
                  <h5>Remaining Errors:</h5>
                  <ul>
                    {result.validation.errors.map((error, index) => (
                      <li key={index}>{error.description}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="features-section">
        <h3>Enhanced Bug Fixer Features</h3>
        <div className="features-grid">
          <div className="feature-item">
            <span className="material-icons">auto_fix_high</span>
            <h4>Advanced Bug Fixing</h4>
            <p>Detects and fixes complex syntax errors including nested structures</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">cleaning_services</span>
            <h4>Code Purification</h4>
            <p>Removes unwanted lines, debug statements, and unfixable code</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">analytics</span>
            <h4>Failure Scenario Analysis</h4>
            <p>Identifies potential issues before they cause problems</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">grade</span>
            <h4>Quality Scoring</h4>
            <p>Evaluates code quality and provides improvement suggestions</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">emergency</span>
            <h4>Emergency Fixes</h4>
            <p>Applies emergency fixes for critical syntax issues</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">check_circle</span>
            <h4>Validation System</h4>
            <p>Comprehensive validation to ensure code correctness</p>
          </div>
        </div>
      </div>

      <div className="examples-section">
        <h3>Test Examples</h3>
        <div className="examples-grid">
          <div className="example-card">
            <h4>Nested Structures Issue</h4>
            <pre className="example-code">
              <code>{`function test() { if (condition) { return "hello; }`}</code>
            </pre>
            <button 
              onClick={() => setCode('function test() { if (condition) { return "hello; }')}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Mixed Quotes Issue</h4>
            <pre className="example-code">
              <code>{`const message = "Hello 'world'; console.log(message;`}</code>
            </pre>
            <button 
              onClick={() => setCode('const message = "Hello \'world\'; console.log(message;')}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Incomplete Blocks Issue</h4>
            <pre className="example-code">
              <code>{`if (x > 0)\n  console.log("positive")\n// Missing brace`}</code>
            </pre>
            <button 
              onClick={() => setCode('if (x > 0)\n  console.log("positive")\n// Missing brace')}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Unwanted Lines Issue</h4>
            <pre className="example-code">
              <code>{`// Debug code\nconsole.log("debug");\nconst x = 5;\n;\n// Empty line\nreturn x;`}</code>
            </pre>
            <button 
              onClick={() => setCode('// Debug code\nconsole.log("debug");\nconst x = 5;\n;\n// Empty line\nreturn x;')}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedBugFixer;
