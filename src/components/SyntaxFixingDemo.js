import React, { useState } from 'react';
import './AICodeAssistant.css';

const SyntaxFixingDemo = () => {
  const [activeDemo, setActiveDemo] = useState('brackets');
  const [demoCode, setDemoCode] = useState('');
  const [fixedCode, setFixedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [fixes, setFixes] = useState([]);

  const demoExamples = {
    brackets: {
      title: 'Missing Brackets',
      description: 'Fix missing parentheses, brackets, and braces',
      examples: [
        {
          input: 'function calculateSum(a, b {\n    return a + b;\n}',
          language: 'javascript'
        },
        {
          input: 'def calculate_sum(a, b:\n    return a + b',
          language: 'python'
        },
        {
          input: 'public class Calculator {\n    public int add(int a, int b {\n        return a + b;\n    }\n}',
          language: 'java'
        }
      ]
    },
    quotes: {
      title: 'Missing Quotes',
      description: 'Fix missing or mismatched quotes',
      examples: [
        {
          input: 'const message = "Hello, world;\nconsole.log(message);',
          language: 'javascript'
        },
        {
          input: 'name = "John\ngreeting = f"Hello, {name}"',
          language: 'python'
        },
        {
          input: 'String message = "Hello, world;\nSystem.out.println(message);',
          language: 'java'
        }
      ]
    },
    semicolons: {
      title: 'Missing Semicolons',
      description: 'Add missing semicolons in languages that require them',
      examples: [
        {
          input: 'const x = 5\nconst y = 10\nconsole.log(x + y)',
          language: 'javascript'
        },
        {
          input: 'int x = 5\nint y = 10\nSystem.out.println(x + y)',
          language: 'java'
        },
        {
          input: 'let x = 5\nlet y = 10\nprint(x + y)',
          language: 'swift'
        }
      ]
    },
    mixed: {
      title: 'Mixed Syntax Errors',
      description: 'Fix multiple types of syntax errors',
      examples: [
        {
          input: 'function calculateSum(a, b {\n    const result = a + b\n    return result\n}',
          language: 'javascript'
        },
        {
          input: 'def calculate_sum(a, b:\n    result = a + b\n    return result',
          language: 'python'
        },
        {
          input: 'public class Calculator {\n    public int add(int a, int b {\n        int result = a + b\n        return result\n    }\n}',
          language: 'java'
        }
      ]
    }
  };

  const handleDemoFix = async (inputCode, language) => {
    setLoading(true);
    setDemoCode(inputCode);
    setFixedCode('');
    setFixes([]);

    try {
      const response = await fetch('http://localhost:5000/api/v1/syntax/fix-all', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: inputCode,
          language: language
        })
      });

      const data = await response.json();

      if (data.success) {
        setFixedCode(data.data.fixed_code);
        setFixes(data.data.fixes || []);
      } else {
        setFixedCode('Failed to fix code');
        setFixes([]);
      }
    } catch (error) {
      console.error('Demo fix error:', error);
      setFixedCode('Error connecting to server');
      setFixes([]);
    } finally {
      setLoading(false);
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

  const renderDemoSection = (demoKey, demo) => (
    <div key={demoKey} className="demo-section">
      <h3>{demo.title}</h3>
      <p>{demo.description}</p>
      
      <div className="demo-examples">
        {demo.examples.map((example, index) => (
          <div key={index} className="demo-example">
            <div className="demo-header">
              <span className="language-badge">{example.language}</span>
              <button 
                onClick={() => handleDemoFix(example.input, example.language)}
                className="demo-fix-btn"
                disabled={loading}
              >
                {loading ? 'Fixing...' : 'Fix This Code'}
              </button>
            </div>
            
            <div className="demo-code">
              <div className="code-section">
                <h4>Original Code</h4>
                <pre className="code-output">
                  <code>{example.input}</code>
                </pre>
              </div>
              
              {fixedCode && demoCode === example.input && (
                <div className="code-section">
                  <h4>Fixed Code</h4>
                  <pre className="code-output fixed">
                    <code>{fixedCode}</code>
                  </pre>
                </div>
              )}
            </div>
            
            {fixedCode && demoCode === example.input && fixes.length > 0 && (
              <div className="fixes-applied">
                <h4>Fixes Applied ({fixes.length})</h4>
                <div className="fixes-list">
                  {fixes.map((fix, fixIndex) => (
                    <div key={fixIndex} className="fix-item">
                      <span 
                        className="fix-severity" 
                        style={{ color: getSeverityColor(fix.severity) }}
                      >
                        {fix.severity.toUpperCase()}
                      </span>
                      <span className="fix-type">{fix.type}</span>
                      <span className="fix-description">{fix.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="syntax-fixing-demo">
      <div className="demo-header">
        <h1>Comprehensive Syntax Fixing Demo</h1>
        <p>See how the AI fixes all types of syntax errors in code</p>
      </div>

      <div className="demo-tabs">
        {Object.keys(demoExamples).map(key => (
          <button
            key={key}
            className={`demo-tab ${activeDemo === key ? 'active' : ''}`}
            onClick={() => setActiveDemo(key)}
          >
            {demoExamples[key].title}
          </button>
        ))}
      </div>

      <div className="demo-content">
        {renderDemoSection(activeDemo, demoExamples[activeDemo])}
      </div>

      <div className="demo-info">
        <h3>What the AI Can Fix:</h3>
        <div className="capabilities-grid">
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Missing parentheses ( )</span>
          </div>
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Missing brackets [ ]</span>
          </div>
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Missing braces { }</span>
          </div>
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Missing quotes " ' `</span>
          </div>
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Missing semicolons ;</span>
          </div>
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Missing colons :</span>
          </div>
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Missing commas ,</span>
          </div>
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Incomplete functions</span>
          </div>
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Incomplete conditionals</span>
          </div>
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Incomplete loops</span>
          </div>
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Language-specific fixes</span>
          </div>
          <div className="capability-item">
            <span className="material-icons">check_circle</span>
            <span>Code formatting</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SyntaxFixingDemo;
