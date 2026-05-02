import React, { useState, useEffect, useCallback } from 'react';
import './AICodeAssistant.css';

const CplusplusLanguageAIDetector = () => {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingStatus, setTrainingStatus] = useState(null);
  const [showFixedCode, setShowFixedCode] = useState(false);
  const [errorPatterns, setErrorPatterns] = useState(null);
  const [cppFeatures, setCppFeatures] = useState(null);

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
      const response = await fetch('http://localhost:5000/api/v1/cpp-language/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: codeToAnalyze,
          language: 'cpp'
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
      const response = await fetch('http://localhost:5000/api/v1/cpp-language/detect-and-fix', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          language: 'cpp'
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
      const response = await fetch('http://localhost:5000/api/v1/cpp-language/train', {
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
      const response = await fetch('http://localhost:5000/api/v1/cpp-language/generate-training-data', {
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
      const response = await fetch('http://localhost:5000/api/v1/cpp-language/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          language: 'cpp'
        })
      });

      const data = await response.json();

      if (data.success) {
        const validation = data.data;
        alert(`C++ Code Validation Results:\n\nValid: ${validation.is_valid ? 'Yes' : 'No'}\nScore: ${Math.round(validation.score * 100)}%\nErrors: ${validation.errors.length}`);
      }
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const getErrorPatterns = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/cpp-language/error-patterns');
      const data = await response.json();

      if (data.success) {
        setErrorPatterns(data.data);
      }
    } catch (error) {
      console.error('Failed to get error patterns:', error);
    }
  };

  const getCppLanguageFeatures = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/cpp-language/features');
      const data = await response.json();

      if (data.success) {
        setCppFeatures(data.data);
      }
    } catch (error) {
      console.error('Failed to get C++ language features:', error);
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
      case 'oop_errors': return 'class';
      case 'template_errors': return 'functions';
      case 'stl_errors': return 'data_object';
      case 'memory_errors': return 'memory';
      case 'exception_errors': return 'error_outline';
      default: return 'bug_report';
    }
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'syntax_errors': return 'Syntax Errors';
      case 'oop_errors': return 'OOP Errors';
      case 'template_errors': return 'Template Errors';
      case 'stl_errors': return 'STL Errors';
      case 'memory_errors': return 'Memory Errors';
      case 'exception_errors': return 'Exception Errors';
      default: return 'Unknown';
    }
  };

  const getIssueStats = () => {
    if (!result) return { total: 0, syntax: 0, oop: 0, template: 0, stl: 0, memory: 0, exception: 0 };
    
    return {
      total: result.issues_detected.length,
      syntax: result.issues_detected.filter(i => i.category === 'syntax_errors').length,
      oop: result.issues_detected.filter(i => i.category === 'oop_errors').length,
      template: result.issues_detected.filter(i => i.category === 'template_errors').length,
      stl: result.issues_detected.filter(i => i.category === 'stl_errors').length,
      memory: result.issues_detected.filter(i => i.category === 'memory_errors').length,
      exception: result.issues_detected.filter(i => i.category === 'exception_errors').length
    };
  };

  const issueStats = getIssueStats();

  return (
    <div className="ai-code-assistant">
      <div className="assistant-header">
        <h1>🔧 C++ Language AI Error Detector & Fixer</h1>
        <p>Specialized AI model trained specifically for C++ language error detection and automatic fixing</p>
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
            onClick={getCppLanguageFeatures}
            className="btn btn-secondary"
          >
            <span className="material-icons">info</span>
            C++ Features
          </button>
        </div>
      </div>

      <div className="code-input-section">
        <div className="input-header">
          <h3>C++ Code Input</h3>
          {result && (
            <div className="issue-stats">
              <span className="stat-item">Total: {issueStats.total}</span>
              <span className="stat-item syntax">Syntax: {issueStats.syntax}</span>
              <span className="stat-item oop">OOP: {issueStats.oop}</span>
              <span className="stat-item template">Template: {issueStats.template}</span>
              <span className="stat-item stl">STL: {issueStats.stl}</span>
              <span className="stat-item memory">Memory: {issueStats.memory}</span>
              <span className="stat-item exception">Exception: {issueStats.exception}</span>
            </div>
          )}
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your C++ code here to detect and fix errors..."
          className="code-textarea"
          spellCheck={false}
        />
        {isAnalyzing && (
          <div className="analysis-indicator">
            <span className="material-icons spinning">sync</span>
            Analyzing C++ code...
          </div>
        )}
      </div>

      {result && (
        <div className="analysis-section">
          <h3>C++ Code Analysis Results</h3>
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
              <h4>OOP Errors</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.oop_errors.count}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Severity:</span>
                  <span className="detail-value">High</span>
                </div>
              </div>
            </div>

            <div className="analysis-card">
              <h4>Template Errors</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.template_errors.count}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Severity:</span>
                  <span className="detail-value">High</span>
                </div>
              </div>
            </div>

            <div className="analysis-card">
              <h4>STL Errors</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.stl_errors.count}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Severity:</span>
                  <span className="detail-value">Medium</span>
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
                  <span className="detail-value">Critical</span>
                </div>
              </div>
            </div>

            <div className="analysis-card">
              <h4>Exception Errors</h4>
              <div className="analysis-details">
                <div className="detail-item">
                  <span className="detail-label">Count:</span>
                  <span className="detail-value">{result.analysis.exception_errors.count}</span>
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
        <h3>C++ Language AI Model Training</h3>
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
            {isTraining ? 'Training...' : 'Train C++ Model'}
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
          <h3>C++ Language Error Patterns</h3>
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

      {cppFeatures && (
        <div className="cpp-features-section">
          <h3>C++ Language Features</h3>
          <div className="features-grid">
            <div className="feature-category">
              <h4>Data Types</h4>
              <div className="feature-list">
                {cppFeatures.data_types.map(type => (
                  <span key={type} className="feature-tag">{type}</span>
                ))}
              </div>
            </div>
            
            <div className="feature-category">
              <h4>OOP Keywords</h4>
              <div className="feature-list">
                {cppFeatures.oop_keywords.map(keyword => (
                  <span key={keyword} className="feature-tag">{keyword}</span>
                ))}
              </div>
            </div>
            
            <div className="feature-category">
              <h4>Template Keywords</h4>
              <div className="feature-list">
                {cppFeatures.template_keywords.map(keyword => (
                  <span key={keyword} className="feature-tag">{keyword}</span>
                ))}
              </div>
            </div>
            
            <div className="feature-category">
              <h4>STL Containers</h4>
              <div className="feature-list">
                {cppFeatures.stl_containers.map(container => (
                  <span key={container} className="feature-tag">{container}</span>
                ))}
              </div>
            </div>
            
            <div className="feature-category">
              <h4>Smart Pointers</h4>
              <div className="feature-list">
                {cppFeatures.smart_pointers.map(pointer => (
                  <span key={pointer} className="feature-tag">{pointer}</span>
                ))}
              </div>
            </div>
            
            <div className="feature-category">
              <h4>Standard Headers</h4>
              <div className="feature-list">
                {cppFeatures.standard_headers.slice(0, 10).map(header => (
                  <span key={header} className="feature-tag">{header}</span>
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
              <code>{`#include <iostream>
int main() {
    int x = 5
    std::cout << "Value: " << x
    return 0
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <iostream>\nint main() {\n    int x = 5\n    std::cout << "Value: " << x\n    return 0\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>OOP Error - Missing Class Braces</h4>
            <pre className="example-code">
              <code>{`#include <iostream>
class TestClass
    int value
public:
    void display() {
        std::cout << "Value: " << value
    }
}
int main() {
    TestClass obj
    obj.display()
    return 0
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <iostream>\nclass TestClass\n    int value\npublic:\n    void display() {\n        std::cout << "Value: " << value\n    }\n}\nint main() {\n    TestClass obj\n    obj.display()\n    return 0\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Template Error - Missing typename</h4>
            <pre className="example-code">
              <code>{`#include <iostream>
template T
class Calculator {
    T value
public:
    T add(T a, T b) {
        return a + b
    }
}
int main() {
    Calculator<int> calc
    int result = calc.add(5, 10)
    std::cout << "Result: " << result
    return 0
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <iostream>\ntemplate T\nclass Calculator {\n    T value\npublic:\n    T add(T a, T b) {\n        return a + b\n    }\n}\nint main() {\n    Calculator<int> calc\n    int result = calc.add(5, 10)\n    std::cout << "Result: " << result\n    return 0\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>STL Error - Missing Header</h4>
            <pre className="example-code">
              <code>{`int main() {
    std::vector<int> numbers
    numbers.push_back(1)
    numbers.push_back(2)
    for (int num : numbers) {
        std::cout << num << " "
    }
    return 0
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`int main() {\n    std::vector<int> numbers\n    numbers.push_back(1)\n    numbers.push_back(2)\n    for (int num : numbers) {\n        std::cout << num << " "\n    }\n    return 0\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Memory Error - Wrong Smart Pointer</h4>
            <pre className="example-code">
              <code>{`#include <iostream>
#include <memory>
int main() {
    std::unique_ptr<int> ptr = new int(5)
    std::cout << "Value: " << *ptr
    return 0
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <iostream>\n#include <memory>\nint main() {\n    std::unique_ptr<int> ptr = new int(5)\n    std::cout << "Value: " << *ptr\n    return 0\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Exception Error - Wrong Catch Syntax</h4>
            <pre className="example-code">
              <code>{`#include <iostream>
int main() {
    try {
        throw std::runtime_error("Error")
    } catch (std::exception e) {
        std::cout << e.what()
    }
    return 0
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <iostream>\nint main() {\n    try {\n        throw std::runtime_error("Error")\n    } catch (std::exception e) {\n        std::cout << e.what()\n    }\n    return 0\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
          
          <div className="example-card">
            <h4>Complex Multiple Errors</h4>
            <pre className="example-code">
              <code>{`#include <iostream>
class TestClass
    int value
public:
    TestClass(int v) : value(v) {}
}
template T
void print(T value) {
    std::cout << value
}
int main()
    TestClass obj(5)
    print(obj)
    std::vector<int> vec
    vec.push_back(1)
    return 0
}`}</code>
            </pre>
            <button 
              onClick={() => setCode(`#include <iostream>\nclass TestClass\n    int value\npublic:\n    TestClass(int v) : value(v) {}\n}\ntemplate T\nvoid print(T value) {\n    std::cout << value\n}\nint main()\n    TestClass obj(5)\n    print(obj)\n    std::vector<int> vec\n    vec.push_back(1)\n    return 0\n}`)}
              className="btn btn-small btn-secondary"
            >
              Test This
            </button>
          </div>
        </div>
      </div>

      <div className="features-section">
        <h3>C++ Language AI Features</h3>
        <div className="features-grid">
          <div className="feature-item">
            <span className="material-icons">code</span>
            <h4>Syntax Error Detection</h4>
            <p>Detects missing semicolons, braces, headers, and namespace issues</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">class</span>
            <h4>OOP Structure Validation</h4>
            <p>Analyzes class declarations, constructors, inheritance, and polymorphism</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">functions</span>
            <h4>Template Error Fixing</h4>
            <p>Detects template syntax errors and instantiation issues</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">data_object</span>
            <h4>STL Container Support</h4>
            <p>Validates STL container usage, iterators, and algorithms</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">memory</span>
            <h4>Memory Management</h4>
            <p>Detects memory leaks and smart pointer initialization errors</p>
          </div>
          <div className="feature-item">
            <span className="material-icons">error_outline</span>
            <h4>Exception Handling</h4>
            <p>Validates try-catch blocks and exception syntax</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CplusplusLanguageAIDetector;
