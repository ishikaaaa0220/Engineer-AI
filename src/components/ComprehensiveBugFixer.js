import React, { useState, useEffect, useCallback } from 'react';
import './AICodeAssistant.css';

const ComprehensiveBugFixer = () => {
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
      const response = await fetch('http://localhost:5000/api/v1/comprehensive-bug-fixer/analyze', {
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

  const detectAndFixAllBugs = async () => {
    if (!code.trim()) return;

    setIsAnalyzing(true);
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/api/v1/comprehensive-bug-fixer/detect-and-fix-all', {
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

  const trainModel = async () => {
    setIsTraining(true);
    setTrainingStatus(null);

    try {
      const response = await fetch('http://localhost:5000/api/v1/comprehensive-bug-fixer/train', {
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
      const response = await fetch('http://localhost:5000/api/v1/comprehensive-bug-fixer/generate-training-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (data.success) {
        alert(`Training data generated:\n\nTotal examples: ${data.data.total_examples}\nLanguages: ${data.data.languages.join(', ')}\nCategories: ${Object.keys(data.data.categories).join(', ')}`);
      }
    } catch (error) {
      console.error('Training data generation failed:', error);
    }
  };

  const validateCode = async () => {
    if (!code.trim()) return;

    try {
      const response = await fetch('http://localhost:5000/api/v1/comprehensive-bug-fixer/validate', {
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
        alert(`Code Validation Results:\n\nValid: ${validation.is_valid ? 'Yes' : 'No'}\nScore: ${Math.round(validation.score * 100)}%\nErrors: ${validation.errors.length}\nWarnings: ${validation.warnings.length}`);
      }
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const getBugPatterns = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/comprehensive-bug-fixer/bug-patterns');
      const data = await response.json();

      if (data.success) {
        setBugPatterns(data.data);
      }
    } catch (error) {
      console.error('Failed to get bug patterns:', error);
    }
  };

  const getSupportedLanguages = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/comprehensive-bug-fixer/supported-languages');
      const data = await response.json();

      if (data.success) {
        setSupportedLanguages(data.data);
      }
    } catch (error) {
      console.error('Failed to get supported languages:', error);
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
      case 'function_errors': return 'function';
      case 'logic_errors': return 'psychology';
      case 'runtime_errors': return 'error_outline';
      case 'performance_errors': return 'speed';
      case 'security_errors': return 'security';
      default: return 'bug_report';
    }
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'syntax_errors': return 'Syntax Errors';
      case 'function_errors': return 'Function Errors';
      case 'logic_errors': return 'Logic Errors';
      case 'runtime_errors': return 'Runtime Errors';
      case 'performance_errors': return 'Performance Issues';
      case 'security_errors': return 'Security Issues';
      default: return 'Unknown';
    }
  };

  const getIssueStats = () => {
    if (!result) return { total: 0, syntax: 0, function: 0, logic: 0, runtime: 0, performance: 0, security: 0 };
    
    return {
      total: result.issues_detected.length,
      syntax: result.issues_detected.filter(i => i.category === 'syntax_errors').length,
      function: result.issues_detected.filter(i => i.category === 'function_errors').length,
      logic: result.issues_detected.filter(i => i.category === 'logic_errors').length,
      runtime: result.issues_detected.filter(i => i.category === 'runtime_errors').length,
      performance: result.issues_detected.filter(i => i.category === 'performance_errors').length,
      security: result.issues_detected.filter(i => i.category === 'security_errors').length
    };
  };

  const issueStats = getIssueStats();

  return (
    <div className="ai-code-assistant">
      <div className="assistant-header">
        <h1>🔧 Comprehensive Bug Fixer AI</h1>
        <p>Advanced AI model trained to detect and fix ALL types of bugs in multiple programming languages</p>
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
          </select>
        </div>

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
            onClick={detectAndFixAllBugs}
            disabled={isAnalyzing || !code.trim()}
            className="btn btn-primary"
          >
            <span className="material-icons">auto_fix_high</span>
            {isAnalyzing ? 'Fixing...' : 'Detect & Fix All'}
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
            onClick={getBugPatterns}
            className="btn btn-secondary"
          >
            <span className="material-icons">list_alt</span>
            Bug Patterns
          </button>
          <button
            onClick={getSupportedLanguages}
            className="btn btn-secondary"
          >
            <span className="material-icons">language</span>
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
              <span className="stat-item function">Function: {issueStats.function}</span>
              <span className="stat-item logic">Logic: {issueStats.logic}</span>
              <span className="stat-item runtime">Runtime: {issueStats.runtime}</span>
              <span className="stat-item performance">Performance: {issueStats.performance}</span>
              <span className="stat-item security">Security: {issueStats.security}</span>
            </div>
          )}
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your code here to detect and fix ALL types of bugs..."
          className="code-textarea"
          spellCheck={false}
        />
        {isAnalyzing && (
          <div className="analysis-indicator">
            <span className="material-icons spinning">sync</span>
            Analyzing code for all bug types...
          </div>
        )}
      </div>

      {result && (
        <div className="analysis-section">
          <h3>Comprehensive Bug Analysis Results</h3>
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
              <h4>Logic Errors</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.logic_errors.count}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Severity:</span>
                  <span className="detail-value">Medium</span>
                </div>
              </div>
            </div>

            <div className="analysis-card">
              <h4>Runtime Errors</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.runtime_errors.count}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Severity:</span>
                  <span className="detail-value">High</span>
                </div>
              </div>
            </div>

            <div className="analysis-card">
              <h4>Performance Issues</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.performance_errors.count}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Severity:</span>
                  <span className="detail-value">Medium</span>
                </div>
              </div>
            </div>

            <div className="analysis-card">
              <h4>Security Issues</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.security_errors.count}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Severity:</span>
                  <span className="detail-value">Critical</span>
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
                  <span className="material-icons" style={{ color: getSeverityColor(issue.severity) }}>
                    {getCategoryIcon(issue.category)}
                  </span>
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
                {issue.function_name && (
                  <div className="issue-function">
                    <span className="function-label">Function:</span>
                    <span className="function-value">{issue.function_name}</span>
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
        <h3>Comprehensive Bug Fixer AI Model Training</h3>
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
            {isTraining ? 'Training...' : 'Train Model'}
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
          <h3>All Bug Patterns</h3>
          <div className="patterns-grid">
            {Object.entries(bugPatterns.bug_patterns).map(([category, patterns]) => (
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
          <h3>Supported Languages</h3>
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
                    <span className="detail-label">Common Errors:</span>
                    <span className="detail-value">{langInfo.common_errors.join(', ')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="examples-section">
        <h3>Test Examples</h3>
        <div className="examples-grid">
          <div className="example-card">
            <h4>JavaScript - Multiple Syntax Errors</h4>
            <pre className="example-code">
              <code>{`function calculateSum(a, b) {
    return a + b
}
let result = calculateSum(5, 10)
console.log("Result: " + result)`}</code>
            </pre>
            <button 
              onClick={() => setCode(`function calculateSum(a, b) {\n    return a + b\n}\nlet result = calculateSum(5, 10)\nconsole.log("Result: " + result)`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>JavaScript - Function & Logic Errors</h4>
            <pre className="example-code">
              <code>{`function isEven(num) {
    if (num % 2 === 0) return true;
}
function processArray(arr) {
    while (true) {
        console.log(arr[i]);
        i++;
    }
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`function isEven(num) {\n    if (num % 2 === 0) return true;\n}\nfunction processArray(arr) {\n    while (true) {\n        console.log(arr[i]);\n        i++;\n    }\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>JavaScript - Runtime & Security Errors</h4>
            <pre className="example-code">
              <code>{`function divide(a, b) {
    return a / b;
}
function displayUserInput(input) {
    document.getElementById("output").innerHTML = input;
}
function queryDatabase(userId) {
    const query = "SELECT * FROM users WHERE id = " + userId;
    return query;
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`function divide(a, b) {\n    return a / b;\n}\nfunction displayUserInput(input) {\n    document.getElementById("output").innerHTML = input;\n}\nfunction queryDatabase(userId) {\n    const query = "SELECT * FROM users WHERE id = " + userId;\n    return query;\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Python - Syntax & Logic Errors</h4>
            <pre className="example-code">
              <code>{`def calculate_sum(a, b):
    return a + b
    
def is_even(num):
    if num % 2 == 0:
        return True
    
def process_list(items):
    while True:
        print(items[i])
        i += 1`}</code>
            </pre>
            <button 
              onClick={() => setCode(`def calculate_sum(a, b):\n    return a + b\n    \ndef is_even(num):\n    if num % 2 == 0:\n        return True\n    \ndef process_list(items):\n    while True:\n        print(items[i])\n        i += 1`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Java - Syntax & Function Errors</h4>
            <pre className="example-code">
              <code>{`public class Calculator {
    public int add(int a, int b) {
        return a + b
    }
    
    public boolean isEven(int num) {
        if (num % 2 == 0) return true;
    }
    
    public void processArray(int[] arr) {
        for (int i = 0; i <= arr.length; i++) {
            System.out.println(arr[i]);
        }
    }
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`public class Calculator {\n    public int add(int a, int b) {\n        return a + b\n    }\n    \n    public boolean isEven(int num) {\n        if (num % 2 == 0) return true;\n    }\n    \n    public void processArray(int[] arr) {\n        for (int i = 0; i <= arr.length; i++) {\n            System.out.println(arr[i]);\n        }\n    }\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>C++ - Syntax & Memory Errors</h4>
            <pre className="example-code">
              <code>{`#include <iostream>
using namespace std;

int main() {
    int* ptr
    *ptr = 5
    cout << "Value: " << *ptr
    return 0
}

void processArray() {
    int arr[10];
    for (int i = 0; i <= 10; i++) {
        cout << arr[i];
    }
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <iostream>\nusing namespace std;\n\nint main() {\n    int* ptr\n    *ptr = 5\n    cout << "Value: " << *ptr\n    return 0\n}\n\nvoid processArray() {\n    int arr[10];\n    for (int i = 0; i <= 10; i++) {\n        cout << arr[i];\n    }\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>C - Syntax & Function Errors</h4>
            <pre className="example-code">
              <code>{`#include <stdio.h>

int calculate_sum(int a, int b) {
    return a + b
}

int is_even(int num) {
    if (num % 2 == 0) return 1;
}

int main() {
    int* ptr
    *ptr = 5
    printf("Value: %d", *ptr)
    return 0
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <stdio.h>\n\nint calculate_sum(int a, int b) {\n    return a + b\n}\n\nint is_even(int num) {\n    if (num % 2 == 0) return 1;\n}\n\nint main() {\n    int* ptr\n    *ptr = 5\n    printf("Value: %d", *ptr)\n    return 0\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Complex Multi-Language Example</h4>
            <pre className="example-code">
              <code>{`function processData(data) {
    if (data == null) {
        console.log("No data")
    }
    while (true) {
        console.log(data[i])
        i++
        if (i > 10) break
    }
    return data.length
}

function displayUserContent(content) {
    document.getElementById("output").innerHTML = content
}

function riskyOperation(x) {
    return x / 0
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`function processData(data) {\n    if (data == null) {\n        console.log("No data")\n    }\n    while (true) {\n        console.log(data[i])\n        i++\n        if (i > 10) break\n    }\n    return data.length\n}\n\nfunction displayUserContent(content) {\n    document.getElementById("output").innerHTML = content\n}\n\nfunction riskyOperation(x) {\n    return x / 0\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
        </div>
      </div>

      <div className="features-section">
        <h3>Comprehensive Bug Fixer Features</h3>
        <div className="features-grid">
          <div className="feature-item">
            <span className="material-icons">code</span>
            <h4>Syntax Error Detection</h4>
            <p>Detects missing semicolons, braces, quotes, and operator errors</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">function</span>
            <h4>Function Error Analysis</h4>
            <p>Identifies undefined functions, parameter mismatches, and return issues</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">psychology</span>
            <h4>Logic Error Detection</h4>
            <p>Finds infinite loops, off-by-one errors, and condition issues</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">error_outline</span>
            <h4>Runtime Error Prevention</h4>
            <p>Prevents type errors, division by zero, and array bounds issues</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">speed</span>
            <h4>Performance Optimization</h4>
            <p>Identifies inefficient loops and redundant calculations</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">security</span>
            <h4>Security Vulnerability Detection</h4>
            <p>Detects SQL injection, XSS, and hardcoded credentials</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">language</span>
            <h4>Multi-Language Support</h4>
            <p>Supports JavaScript, Python, Java, C++, and C</p>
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

export default ComprehensiveBugFixer;
