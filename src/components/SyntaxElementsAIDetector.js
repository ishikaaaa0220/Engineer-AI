import React, { useState, useEffect, useCallback } from 'react';
import './AICodeAssistant.css';

const SyntaxElementsAIDetector = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [analysis, setAnalysis] = useState(null);
  const [issues, setIssues] = useState([]);
  const [fixes, setFixes] = useState([]);
  const [fixedCode, setFixedCode] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingStatus, setTrainingStatus] = useState(null);
  const [selectedElement, setSelectedElement] = useState('all');
  const [showFixedCode, setShowFixedCode] = useState(false);

  // Real-time analysis with debouncing
  const debouncedAnalysis = useCallback(
    debounce(async (codeToAnalyze) => {
      if (!codeToAnalyze.trim()) return;
      await analyzeSyntaxElements(codeToAnalyze);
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

  const analyzeSyntaxElements = async (codeToAnalyze = code) => {
    if (!codeToAnalyze.trim()) {
      setAnalysis(null);
      setIssues([]);
      setFixes([]);
      setFixedCode('');
      return;
    }

    setIsAnalyzing(true);

    try {
      const response = await fetch('http://localhost:5000/api/v1/syntax-elements/analyze', {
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
        setAnalysis(data.data.analysis);
        setIssues(data.data.issues_detected);
        setFixedCode('');
        setShowFixedCode(false);
      }
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const detectAndFixSyntaxElements = async () => {
    if (!code.trim()) return;

    setIsAnalyzing(true);

    try {
      const response = await fetch('http://localhost:5000/api/v1/syntax-elements/detect-and-fix', {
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
        setAnalysis(data.data.analysis);
        setIssues(data.data.issues_detected);
        setFixes(data.data.fixes_applied);
        setFixedCode(data.data.fixed_code);
        setShowFixedCode(true);
      }
    } catch (error) {
      console.error('Detection and fixing failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const trainModel = async () => {
    setIsTraining(true);
    setTrainingStatus(null);

    try {
      const response = await fetch('http://localhost:5000/api/v1/syntax-elements/train', {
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

  const generateTrainingData = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/syntax-elements/generate-training-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (data.success) {
        alert(`Training data generated:\n\nTotal examples: ${data.data.total_examples}\nLanguages: ${data.data.languages.length}\nSyntax types: ${data.data.syntax_types.join(', ')}`);
      }
    } catch (error) {
      console.error('Training data generation failed:', error);
    }
  };

  const validateSyntax = async () => {
    if (!code.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/v1/syntax-elements/validate', {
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
        alert(`Syntax Validation Results:\n\nValid: ${validation.is_valid ? 'Yes' : 'No'}\nRemaining Issues: ${validation.remaining_issues}\nQuotes Balanced: ${validation.quotes_balanced ? 'Yes' : 'No'}\nParentheses Balanced: ${validation.parentheses_balanced ? 'Yes' : 'No'}\nBraces Balanced: ${validation.braces_balanced ? 'Yes' : 'No'}`);
      }
    } catch (error) {
      console.error('Validation failed:', error);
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

  const getElementIcon = (type) => {
    switch (type) {
      case 'quote': return 'format_quote';
      case 'parentheses': return 'data_array';
      case 'curly_braces': return 'code';
      default: return 'bug_report';
    }
  };

  const getElementLabel = (type) => {
    switch (type) {
      case 'quote': return 'Quotes';
      case 'parentheses': return 'Parentheses';
      case 'curly_braces': return 'Curly Braces';
      default: return 'Unknown';
    }
  };

  const filteredIssues = selectedElement === 'all' 
    ? issues 
    : issues.filter(issue => issue.type === selectedElement);

  const getIssueStats = () => {
    const stats = {
      all: issues.length,
      quote: issues.filter(i => i.type === 'quote').length,
      parentheses: issues.filter(i => i.type === 'parentheses').length,
      curly_braces: issues.filter(i => i.type === 'curly_braces').length
    };
    return stats;
  };

  const issueStats = getIssueStats();

  return (
    <div className="ai-code-assistant">
      <div className="assistant-header">
        <h1>🎯 Syntax Elements AI Detector</h1>
        <p>Specialized AI model for detecting and fixing quotes, parentheses, and curly braces</p>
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

        <div className="control-group">
          <label htmlFor="element-filter">Filter by Element</label>
          <select
            id="element-filter"
            value={selectedElement}
            onChange={(e) => setSelectedElement(e.target.value)}
            className="language-select"
          >
            <option value="all">All Elements</option>
            <option value="quote">Quotes Only</option>
            <option value="parentheses">Parentheses Only</option>
            <option value="curly_braces">Curly Braces Only</option>
          </select>
        </div>

        <div className="action-buttons">
          <button
            onClick={analyzeSyntaxElements}
            disabled={isAnalyzing || !code.trim()}
            className="btn btn-secondary"
          >
            <span className="material-icons">search</span>
            {isAnalyzing ? 'Analyzing...' : 'Analyze'}
          </button>
          <button
            onClick={detectAndFixSyntaxElements}
            disabled={isAnalyzing || !code.trim()}
            className="btn btn-primary"
          >
            <span className="material-icons">auto_fix_high</span>
            {isAnalyzing ? 'Fixing...' : 'Fix All Issues'}
          </button>
          <button
            onClick={validateSyntax}
            disabled={!code.trim()}
            className="btn btn-success"
          >
            <span className="material-icons">check_circle</span>
            Validate
          </button>
        </div>
      </div>

      <div className="code-input-section">
        <div className="input-header">
          <h3>Code Input</h3>
          <div className="element-stats">
            <span className="stat-item">All: {issueStats.all}</span>
            <span className="stat-item quote">Quotes: {issueStats.quote}</span>
            <span className="stat-item parentheses">Parentheses: {issueStats.parentheses}</span>
            <span className="stat-item braces">Braces: {issueStats.curly_braces}</span>
          </div>
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your code here to detect and fix syntax elements issues..."
          className="code-textarea"
          spellCheck={false}
        />
        {isAnalyzing && (
          <div className="analysis-indicator">
            <span className="material-icons spinning">sync</span>
            Analyzing syntax elements...
          </div>
        )}
      </div>

      {analysis && (
        <div className="analysis-section">
          <h3>Syntax Elements Analysis</h3>
          <div className="analysis-grid">
            <div className="analysis-card">
              <h4>Quotes</h4>
              <div className="element-details">
                <div className="detail-item">
                  <span className="detail-label">Single:</span>
                  <span className="detail-value">{analysis.quotes?.single?.count || 0}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Double:</span>
                  <span className="detail-value">{analysis.quotes?.double?.count || 0}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Backtick:</span>
                  <span className="detail-value">{analysis.quotes?.backtick?.count || 0}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Issues:</span>
                  <span className="detail-value issues">{analysis.quotes?.issues || 0}</span>
                </div>
              </div>
            </div>

            <div className="analysis-card">
              <h4>Parentheses</h4>
              <div className="element-details">
                <div className="detail-item">
                  <span className="detail-label">Open:</span>
                  <span className="detail-value">{analysis.parentheses?.open_count || 0}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Close:</span>
                  <span className="detail-value">{analysis.parentheses?.close_count || 0}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Balanced:</span>
                  <span className="detail-value">{analysis.parentheses?.balanced ? 'Yes' : 'No'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Issues:</span>
                  <span className="detail-value issues">{analysis.parentheses?.issues || 0}</span>
                </div>
              </div>
            </div>

            <div className="analysis-card">
              <h4>Curly Braces</h4>
              <div className="element-details">
                <div className="detail-item">
                  <span className="detail-label">Open:</span>
                  <span className="detail-value">{analysis.curly_braces?.open_count || 0}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Close:</span>
                  <span className="detail-value">{analysis.curly_braces?.close_count || 0}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Balanced:</span>
                  <span className="detail-value">{analysis.curly_braces?.balanced ? 'Yes' : 'No'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Issues:</span>
                  <span className="detail-value issues">{analysis.curly_braces?.issues || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {filteredIssues.length > 0 && (
        <div className="issues-section">
          <h3>Detected Issues ({filteredIssues.length})</h3>
          <div className="issues-list">
            {filteredIssues.map((issue, index) => (
              <div key={issue.id} className="issue-item">
                <div className="issue-header">
                  <span className="material-icons" style={{ color: getSeverityColor(issue.severity) }}>
                    {getElementIcon(issue.type)}
                  </span>
                  <span className="issue-type">{getElementLabel(issue.type)}</span>
                  <span className="issue-subtype">{issue.subtype.replace('_', ' ')}</span>
                  <span className="issue-severity" style={{ color: getSeverityColor(issue.severity) }}>
                    {issue.severity.toUpperCase()}
                  </span>
                  <span className="issue-position">Position: {issue.position}</span>
                </div>
                <div className="issue-description">
                  {issue.description}
                </div>
                <div className="issue-context">
                  <span className="context-label">Context:</span>
                  <span className="context-value">{issue.context}</span>
                </div>
                <div className="issue-suggestion">
                  <span className="suggestion-label">Fix:</span>
                  <span className="suggestion-value">{issue.fix_suggestion}</span>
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
                    <span className="confidence">Confidence: {Math.round(fix.confidence * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="training-section">
        <h3>AI Model Training</h3>
        <div className="training-controls">
          <button
            onClick={generateTrainingData}
            className="btn btn-secondary"
          >
            <span className="material-icons">dataset</span>
            Generate Training Data
          </button>
          <button
            onClick={trainModel}
            disabled={isTraining}
            className="btn btn-primary"
          >
            <span className="material-icons">model_training</span>
            {isTraining ? 'Training...' : 'Train AI Model'}
          </button>
        </div>
        
        {trainingStatus && (
          <div className="training-status">
            <h4>Training Completed!</h4>
            <div className="training-details">
              <div className="detail-item">
                <span className="detail-label">Model ID:</span>
                <span className="detail-value">{trainingStatus.model_id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Training Data:</span>
                <span className="detail-value">{trainingStatus.training_data_size} examples</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Languages:</span>
                <span className="detail-value">{trainingStatus.languages_trained.length}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Accuracy:</span>
                <span className="detail-value">{Math.round(trainingStatus.accuracy * 100)}%</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="features-section">
        <h3>Syntax Elements AI Features</h3>
        <div className="features-grid">
          <div className="feature-item">
            <span className="material-icons">format_quote</span>
            <h4>Quote Detection</h4>
            <p>Detects missing, mismatched, and unclosed quotes (single, double, backtick)</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">data_array</span>
            <h4>Parentheses Detection</h4>
            <p>Finds unmatched opening and closing parentheses in expressions and functions</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">code</span>
            <h4>Curly Braces Detection</h4>
            <p>Identifies missing or unmatched braces in code blocks and objects</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">auto_fix_high</span>
            <h4>AI-Powered Fixes</h4>
            <p>Generates intelligent fixes using specialized AI models</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">real_time</span>
            <h4>Real-Time Analysis</h4>
            <p>Instant detection as you type with debounced analysis</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">model_training</span>
            <h4>Specialized Training</h4>
            <p>AI model trained specifically on syntax elements patterns</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SyntaxElementsAIDetector;
