import React, { useState, useEffect, useCallback } from 'react';
import './AICodeAssistant.css';

const CLanguageAIDetector = () => {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingStatus, setTrainingStatus] = useState(null);
  const [showFixedCode, setShowFixedCode] = useState(false);
  const [errorPatterns, setErrorPatterns] = useState(null);
  const [cFeatures, setCFeatures] = useState(null);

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
      const response = await fetch('http://localhost:5000/api/v1/c-language/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: codeToAnalyze,
          language: 'c'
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

  const detectAndFixErrors = async () => {
    if (!code.trim()) return;

    setIsAnalyzing(true);
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/api/v1/c-language/detect-and-fix', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          language: 'c'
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

  const trainModel = async () => {
    setIsTraining(true);
    setTrainingStatus(null);

    try {
      const response = await fetch('http://localhost:5000/api/v1/c-language/train', {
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
      const response = await fetch('http://localhost:5000/api/v1/c-language/generate-training-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (data.success) {
        alert(`Training data generated:\n\nTotal examples: ${data.data.total_examples}\nCategories: ${Object.keys(data.data.categories).join(', ')}`);
      }
    } catch (error) {
      console.error('Training data generation failed:', error);
    }
  };

  const validateCode = async () => {
    if (!code.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/v1/c-language/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          language: 'c'
        })
      });

      const data = await response.json();

      if (data.success) {
        const validation = data.data;
        alert(`C Code Validation Results:\n\nValid: ${validation.is_valid ? 'Yes' : 'No'}\nScore: ${Math.round(validation.score * 100)}%\nErrors: ${validation.errors.length}`);
      }
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const getErrorPatterns = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/c-language/error-patterns');
      const data = await response.json();

      if (data.success) {
        setErrorPatterns(data.data);
      }
    } catch (error) {
      console.error('Failed to get error patterns:', error);
    }
  };

  const getCLanguageFeatures = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/c-language/features');
      const data = await response.json();

      if (data.success) {
        setCFeatures(data.data);
      }
    } catch (error) {
      console.error('Failed to get C language features:', error);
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
      case 'syntax_errors': return 'code';
      case 'pointer_errors': return 'gps_fixed';
      case 'memory_errors': return 'memory';
      case 'function_errors': return 'function';
      case 'preprocessor_errors': return 'build';
      default: return 'bug_report';
    }
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'syntax_errors': return 'Syntax Errors';
      case 'pointer_errors': return 'Pointer Errors';
      case 'memory_errors': return 'Memory Errors';
      case 'function_errors': return 'Function Errors';
      case 'preprocessor_errors': return 'Preprocessor Errors';
      default: return 'Unknown';
    }
  };

  const getIssueStats = () => {
    if (!result) return { total: 0, syntax: 0, pointer: 0, memory: 0, function: 0, preprocessor: 0 };
    
    return {
      total: result.issues_detected.length,
      syntax: result.issues_detected.filter(i => i.category === 'syntax_errors').length,
      pointer: result.issues_detected.filter(i => i.category === 'pointer_errors').length,
      memory: result.issues_detected.filter(i => i.category === 'memory_errors').length,
      function: result.issues_detected.filter(i => i.category === 'function_errors').length,
      preprocessor: result.issues_detected.filter(i => i.category === 'preprocessor_errors').length
    };
  };

  const issueStats = getIssueStats();

  return (
    <div className="ai-code-assistant">
      <div className="assistant-header">
        <h1>🔧 C Language AI Error Detector & Fixer</h1>
        <p>Specialized AI model trained specifically for C language error detection and automatic fixing</p>
      </div>

      <div className="controls-section">
        <div className="action-buttons">
          <button
            onClick={analyzeCode}
            disabled={isAnalyzing || !code.trim()}
            className="btn btn-secondary"
          >
            <span className="material-icons">search</span>
            {isAnalyzing ? 'Analyzing...' : 'Analyze'}
          </button>
          <button
            onClick={detectAndFixErrors}
            disabled={isAnalyzing || !code.trim()}
            className="btn btn-primary"
          >
            <span className="material-icons">auto_fix_high</span>
            {isAnalyzing ? 'Fixing...' : 'Detect & Fix'}
          </button>
          <button
            onClick={validateCode}
            disabled={!code.trim()}
            className="btn btn-success"
          >
            <span className="material-icons">check_circle</span>
            Validate
          </button>
          <button
            onClick={getErrorPatterns}
            className="btn btn-secondary"
          >
            <span className="material-icons">list_alt</span>
            Error Patterns
          </button>
          <button
            onClick={getCLanguageFeatures}
            className="btn btn-secondary"
          >
            <span className="material-icons">info</span>
            C Features
          </button>
        </div>
      </div>

      <div className="code-input-section">
        <div className="input-header">
          <h3>C Code Input</h3>
          {result && (
            <div className="issue-stats">
              <span className="stat-item">Total: {issueStats.total}</span>
              <span className="stat-item syntax">Syntax: {issueStats.syntax}</span>
              <span className="stat-item pointer">Pointer: {issueStats.pointer}</span>
              <span className="stat-item memory">Memory: {issueStats.memory}</span>
              <span className="stat-item function">Function: {issueStats.function}</span>
              <span className="stat-item preprocessor">Preprocessor: {issueStats.preprocessor}</span>
            </div>
          )}
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your C code here to detect and fix errors..."
          className="code-textarea"
          spellCheck={false}
        />
        {isAnalyzing && (
          <div className="analysis-indicator">
            <span className="material-icons spinning">sync</span>
            Analyzing C code...
          </div>
        )}
      </div>

      {result && (
        <div className="analysis-section">
          <h3>C Code Analysis Results</h3>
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
              <h4>Pointer Errors</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.pointer_errors.count}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Severity:</span>
                  <span className="detail-value">Critical</span>
                </div>
              </div>
            </div>

            <div className="analysis-card">
              <h4>Memory Errors</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.memory_errors.count}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Severity:</span>
                  <span className="detail-value">High</span>
                </div>
              </div>
            </div>

            <div className="analysis-card">
              <h4>Function Errors</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.function_errors.count}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Severity:</span>
                  <span className="detail-value">High</span>
                </div>
              </div>
            </div>

            <div className="analysis-card">
              <h4>Preprocessor Errors</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.preprocessor_errors.count}</span>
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
                  <span className="detail-value">High</span>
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
                  <span className="material-icons" style={{ color: getSeverityColor(issue.severity) }}>
                    {getCategoryIcon(issue.category)}
                  </span>
                  <span className="issue-category">{getCategoryLabel(issue.category)}</span>
                  <span className="issue-type">{issue.type.replace('_', ' ')}</span>
                  <span className="issue-severity" style={{ color: getSeverityColor(issue.severity) }}>
                    {issue.severity.toUpperCase()}
                  </span>
                  <span className="issue-line">Line: {issue.line}</span>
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
                  <span className="material-icons">check_circle</span>
                  <span>{fix.description}</span>
                  <span className="confidence">Confidence: {Math.round(fix.confidence * 100)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="training-section">
        <h3>C Language AI Model Training</h3>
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
            {isTraining ? 'Training...' : 'Train C Model'}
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

      {errorPatterns && (
        <div className="error-patterns-section">
          <h3>C Language Error Patterns</h3>
          <div className="patterns-grid">
            {Object.entries(errorPatterns.error_patterns).map(([category, patterns]) => (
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

      {cFeatures && (
        <div className="c-features-section">
          <h3>C Language Features</h3>
          <div className="features-grid">
            <div className="feature-category">
              <h4>Data Types</h4>
              <div className="feature-list">
                {cFeatures.data_types.map(type => (
                  <span key={type} className="feature-tag">{type}</span>
                ))}
              </div>
            </div>
            
            <div className="feature-category">
              <h4>Qualifiers</h4>
              <div className="feature-list">
                {cFeatures.qualifiers.map(qualifier => (
                  <span key={qualifier} className="feature-tag">{qualifier}</span>
                ))}
              </div>
            </div>
            
            <div className="feature-category">
              <h4>Control Structures</h4>
              <div className="feature-list">
                {cFeatures.control_structures.map(structure => (
                  <span key={structure} className="feature-tag">{structure}</span>
                ))}
              </div>
            </div>
            
            <div className="feature-category">
              <h4>Standard Headers</h4>
              <div className="feature-list">
                {cFeatures.standard_headers.map(header => (
                  <span key={header} className="feature-tag">{header}</span>
                ))}
              </div>
            </div>
            
            <div className="feature-category">
              <h4>Memory Functions</h4>
              <div className="feature-list">
                {cFeatures.memory_functions.map(func => (
                  <span key={func} className="feature-tag">{func}</span>
                ))}
              </div>
            </div>
            
            <div className="feature-category">
              <h4>I/O Functions</h4>
              <div className="feature-list">
                {cFeatures.io_functions.map(func => (
                  <span key={func} className="feature-tag">{func}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="examples-section">
        <h3>Test Examples</h3>
        <div className="examples-grid">
          <div className="example-card">
            <h4>Syntax Error - Missing Semicolon</h4>
            <pre className="example-code">
              <code>{`#include <stdio.h>
int main() {
    int x = 5
    printf("Value: %d", x);
    return 0;
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <stdio.h>\nint main() {\n    int x = 5\n    printf("Value: %d", x);\n    return 0;\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Pointer Error - Uninitialized Pointer</h4>
            <pre className="example-code">
              <code>{`#include <stdio.h>
int main() {
    int *ptr;
    *ptr = 10;
    printf("Value: %d", *ptr);
    return 0;
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <stdio.h>\nint main() {\n    int *ptr;\n    *ptr = 10;\n    printf("Value: %d", *ptr);\n    return 0;\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Memory Error - Memory Leak</h4>
            <pre className="example-code">
              <code>{`#include <stdio.h>
#include <stdlib.h>
int main() {
    int *ptr = malloc(sizeof(int));
    *ptr = 20;
    printf("Value: %d", *ptr);
    return 0;
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <stdio.h>\n#include <stdlib.h>\nint main() {\n    int *ptr = malloc(sizeof(int));\n    *ptr = 20;\n    printf("Value: %d", *ptr);\n    return 0;\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Function Error - Missing Return Type</h4>
            <pre className="example-code">
              <code>{`#include <stdio.h>
calculateSum(int a, int b) {
    return a + b;
}
int main() {
    int result = calculateSum(5, 10);
    printf("Sum: %d", result);
    return 0;
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <stdio.h>\ncalculateSum(int a, int b) {\n    return a + b;\n}\nint main() {\n    int result = calculateSum(5, 10);\n    printf("Sum: %d", result);\n    return 0;\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Preprocessor Error - Missing #</h4>
            <pre className="example-code">
              <code>{`include <stdio.h>
define MAX 100
int main() {
    printf("Max value: %d", MAX);
    return 0;
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`include <stdio.h>\ndefine MAX 100\nint main() {\n    printf("Max value: %d", MAX);\n    return 0;\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Complex Multiple Errors</h4>
            <pre className="example-code">
              <code>{`include <stdio.h>
include <stdlib.h>
int main()
    int *ptr
    ptr = malloc(sizeof(int))
    *ptr = 5
    printf("Value: %d", *ptr)
    return 0
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`include <stdio.h>\ninclude <stdlib.h>\nint main()\n    int *ptr\n    ptr = malloc(sizeof(int))\n    *ptr = 5\n    printf("Value: %d", *ptr)\n    return 0\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
        </div>
      </div>

      <div className="features-section">
        <h3>C Language AI Features</h3>
        <div className="features-grid">
          <div className="feature-item">
            <span className="material-icons">code</span>
            <h4>Syntax Error Detection</h4>
            <p>Detects missing semicolons, braces, parentheses, and header includes</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">gps_fixed</span>
            <h4>Pointer Error Analysis</h4>
            <p>Identifies uninitialized pointers, null dereferences, and arithmetic errors</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">memory</span>
            <h4>Memory Management</h4>
            <p>Detects memory leaks, buffer overflows, and incorrect malloc usage</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">function</span>
            <h4>Function Validation</h4>
            <p>Checks return types, parameter types, and function signatures</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">build</span>
            <h4>Preprocessor Handling</h4>
            <p>Validates include directives, defines, and conditional compilation</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">auto_fix_high</span>
            <h4>Automatic Fixing</h4>
            <p>AI-powered automatic error correction with confidence scoring</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CLanguageAIDetector;
