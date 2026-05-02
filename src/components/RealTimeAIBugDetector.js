import React, { useState, useEffect, useCallback } from 'react';
import './AICodeAssistant.css';

const RealTimeAIBugDetector = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('auto');
  const [detectedLanguage, setDetectedLanguage] = useState(null);
  const [bugs, setBugs] = useState([]);
  const [fixes, setFixes] = useState([]);
  const [fixedCode, setFixedCode] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [realTimeMode, setRealTimeMode] = useState(true);
  const [selectedBug, setSelectedBug] = useState(null);
  const [showFixedCode, setShowFixedCode] = useState(false);
  const [analysisStats, setAnalysisStats] = useState(null);

  // Real-time analysis with debouncing
  const debouncedAnalysis = useCallback(
    debounce(async (codeToAnalyze) => {
      if (!codeToAnalyze.trim() || !realTimeMode) return;
      
      await detectBugs(codeToAnalyze);
    }, 1000),
    [realTimeMode]
  );

  useEffect(() => {
    if (realTimeMode && code) {
      debouncedAnalysis(code);
    }
  }, [code, realTimeMode, debouncedAnalysis]);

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

  const detectBugs = async (codeToAnalyze = code) => {
    if (!codeToAnalyze.trim()) {
      setBugs([]);
      setFixes([]);
      setFixedCode('');
      return;
    }

    setIsAnalyzing(true);
    setSelectedBug(null);

    try {
      const response = await fetch('http://localhost:5000/api/v1/ai-bug/detect-and-fix', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: codeToAnalyze,
          language: language === 'auto' ? null : language
        })
      });

      const data = await response.json();

      if (data.success) {
        setBugs(data.data.bugs_detected);
        setFixes(data.data.fixes_applied);
        setFixedCode(data.data.fixed_code);
        setDetectedLanguage(data.data.language);
        setAnalysisStats(data.data.summary);
      }
    } catch (error) {
      console.error('Bug detection failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fixAllBugs = async () => {
    if (!code.trim()) return;

    setIsAnalyzing(true);

    try {
      const response = await fetch('http://localhost:5000/api/v1/ai-bug/detect-and-fix', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          language: language === 'auto' ? null : language
        })
      });

      const data = await response.json();

      if (data.success) {
        setBugs(data.data.bugs_detected);
        setFixes(data.data.fixes_applied);
        setFixedCode(data.data.fixed_code);
        setShowFixedCode(true);
        setDetectedLanguage(data.data.language);
        setAnalysisStats(data.data.summary);
      }
    } catch (error) {
      console.error('Bug fixing failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fixSpecificBug = async (bugId) => {
    if (!code.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/v1/ai-bug/fix-specific', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          bugId: bugId
        })
      });

      const data = await response.json();

      if (data.success) {
        setCode(data.data.fixed_code);
        setFixedCode(data.data.fixed_code);
        // Re-analyze to update bugs list
        await detectBugs(data.data.fixed_code);
      }
    } catch (error) {
      console.error('Specific bug fixing failed:', error);
    }
  };

  const validateFix = async () => {
    if (!code.trim() || !fixedCode.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/v1/ai-bug/validate-fix', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          originalCode: code,
          fixedCode: fixedCode,
          language: detectedLanguage
        })
      });

      const data = await response.json();

      if (data.success) {
        alert(`Fix Validation:\n\nBugs Fixed: ${data.data.bug_reduction}\nImprovement: ${data.data.improvement_percentage.toFixed(1)}%\n\nRecommendations:\n${data.data.recommendations.join('\n')}`);
      }
    } catch (error) {
      console.error('Fix validation failed:', error);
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

  const getBugIcon = (type) => {
    switch (type) {
      case 'syntax': return 'code';
      case 'security': return 'security';
      case 'performance': return 'speed';
      case 'logic': return 'psychology';
      case 'quality': return 'grade';
      default: return 'bug_report';
    }
  };

  const getBugTypeLabel = (type) => {
    switch (type) {
      case 'syntax': return 'Syntax Error';
      case 'security': return 'Security Issue';
      case 'performance': return 'Performance Issue';
      case 'logic': return 'Logic Error';
      case 'quality': return 'Code Quality';
      default: return 'Unknown';
    }
  };

  return (
    <div className="ai-code-assistant">
      <div className="assistant-header">
        <h1>🤖 Real-Time AI Bug Detection</h1>
        <p>Automatically detect and fix bugs in your code with AI-powered analysis</p>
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

        <div className="control-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={realTimeMode}
              onChange={(e) => setRealTimeMode(e.target.checked)}
            />
            Real-time Analysis
          </label>
        </div>

        <div className="action-buttons">
          <button
            onClick={detectBugs}
            disabled={isAnalyzing || !code.trim()}
            className="btn btn-secondary"
          >
            <span className="material-icons">search</span>
            {isAnalyzing ? 'Analyzing...' : 'Detect Bugs'}
          </button>
          <button
            onClick={fixAllBugs}
            disabled={isAnalyzing || !code.trim()}
            className="btn btn-primary"
          >
            <span className="material-icons">auto_fix_high</span>
            Fix All Bugs
          </button>
          {fixedCode && (
            <button
              onClick={validateFix}
              className="btn btn-success"
            >
              <span className="material-icons">check_circle</span>
              Validate Fix
            </button>
          )}
        </div>
      </div>

      <div className="code-input-section">
        <div className="input-header">
          <h3>Code Input</h3>
          {detectedLanguage && (
            <span className="detected-language">
              Detected: {detectedLanguage}
            </span>
          )}
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your code here to detect and fix bugs..."
          className="code-textarea"
          spellCheck={false}
        />
        {isAnalyzing && (
          <div className="analysis-indicator">
            <span className="material-icons spinning">sync</span>
            Analyzing code for bugs...
          </div>
        )}
      </div>

      {analysisStats && (
        <div className="analysis-stats">
          <h3>Analysis Summary</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-value">{analysisStats.total_bugs}</span>
              <span className="stat-label">Total Bugs</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{analysisStats.total_fixes}</span>
              <span className="stat-label">Fixes Applied</span>
            </div>
            <div className="stat-item">
              <span className="stat-value critical">{analysisStats.severity_levels?.critical || 0}</span>
              <span className="stat-label">Critical</span>
            </div>
            <div className="stat-item">
              <span className="stat-value high">{analysisStats.severity_levels?.high || 0}</span>
              <span className="stat-label">High</span>
            </div>
          </div>
        </div>
      )}

      {bugs.length > 0 && (
        <div className="bugs-section">
          <h3>Detected Bugs ({bugs.length})</h3>
          <div className="bugs-list">
            {bugs.map((bug, index) => (
              <div
                key={bug.id || index}
                className={`bug-item ${selectedBug?.id === bug.id ? 'selected' : ''}`}
                onClick={() => setSelectedBug(bug)}
              >
                <div className="bug-header">
                  <span className="material-icons" style={{ color: getSeverityColor(bug.severity) }}>
                    {getBugIcon(bug.type)}
                  </span>
                  <span className="bug-type">{getBugTypeLabel(bug.type)}</span>
                  <span className="bug-severity" style={{ color: getSeverityColor(bug.severity) }}>
                    {bug.severity.toUpperCase()}
                  </span>
                  <span className="bug-line">Line {bug.line}</span>
                </div>
                <div className="bug-description">
                  {bug.description}
                </div>
                <div className="bug-code">
                  <code>{bug.code_snippet}</code>
                </div>
                <div className="bug-actions">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      fixSpecificBug(bug.id);
                    }}
                    className="btn btn-small btn-primary"
                  >
                    <span className="material-icons">auto_fix_high</span>
                    Fix This
                  </button>
                  <span className="confidence">Confidence: {Math.round((bug.confidence || 0.8) * 100)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {fixedCode && (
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
              <code>{showFixedCode ? fixedCode : code}</code>
            </pre>
          </div>

          {fixes.length > 0 && (
            <div className="fixes-applied">
              <h4>Fixes Applied ({fixes.length})</h4>
              <div className="fixes-list">
                {fixes.map((fix, index) => (
                  <div key={index} className="fix-item">
                    <span className="material-icons">check_circle</span>
                    <span>{fix.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="features-section">
        <h3>AI Bug Detection Features</h3>
        <div className="features-grid">
          <div className="feature-item">
            <span className="material-icons">code</span>
            <h4>Syntax Error Detection</h4>
            <p>Finds missing brackets, quotes, semicolons, and other syntax issues</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">security</span>
            <h4>Security Vulnerability Detection</h4>
            <p>Identifies XSS, SQL injection, and other security risks</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">speed</span>
            <h4>Performance Issues</h4>
            <p>Detects inefficient algorithms and performance bottlenecks</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">psychology</span>
            <h4>Logic Error Detection</h4>
            <p>Finds null pointers, infinite loops, and logic flaws</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">auto_fix_high</span>
            <h4>Automatic Fixing</h4>
            <p>AI-generated fixes for common and complex issues</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">real_time</span>
            <h4>Real-time Analysis</h4>
            <p>Continuous bug detection as you type</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealTimeAIBugDetector;
