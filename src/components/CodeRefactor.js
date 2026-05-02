import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CodeRefactor.css';
import ProfileDropdown from './ProfileDropdown';
import apiService from '../services/apiService';

const CodeRefactor = () => {
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // State variables
  const [inputCode, setInputCode] = useState(`function calculateTotal(items) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total = total + items[i].price;
  }
  return total;
}

function findUser(users, id) {
  for (let i = 0; i < users.length; i++) {
    if (users[i].id === id) {
      return users[i];
    }
  }
  return null;
}`);
  
  const [refactoredCode, setRefactoredCode] = useState('');
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('refactored'); // 'refactored' | 'diff'
  const [detectedLanguage, setDetectedLanguage] = useState('javascript');
  const [copySuccess, setCopySuccess] = useState(false);
  
  // Language detection function
  const detectLanguage = (code) => {
    if (!code) return 'javascript';
    
    const patterns = {
      python: /\b(def |import |from |print |elif |#|"""|''')/,
      java: /\b(public|private|protected|class|interface|import|package|@Override)\b/,
      javascript: /\b(function|const|let|var|=>|console\.|require\(|import\s+.*\s+from)/,
      typescript: /\b(interface|type|as\s+|declare|namespace|enum)\b/,
      cpp: /\b(#include|using namespace|std::|cout|cin|->\*|::)/,
      csharp: /\b(using|namespace|public class|partial class|@|\.Equals|\.ToString)/,
      php: /<\?php|\$\w+|->|::/,
      ruby: /\b(def |class |require |include |@|end|puts|print)/,
      go: /\b(func |package |import |fmt\.|:=|chan|goroutine)/,
      rust: /\b(fn |let |mut |use |mod |pub |impl |struct)/
    };

    for (const [lang, pattern] of Object.entries(patterns)) {
      if (pattern.test(code)) {
        return lang;
      }
    }
    
    return 'javascript';
  };

  // Code formatting function (basic Prettier-style)
  const formatCode = (code, language) => {
    if (!code) return '';
    
    try {
      // Basic formatting rules
      let formatted = code;
      
      // Remove extra whitespace
      formatted = formatted.replace(/\s+$/gm, '');
      
      // Add proper indentation
      const lines = formatted.split('\n');
      let indentLevel = 0;
      const formattedLines = [];
      
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
          formattedLines.push('');
          continue;
        }
        
        // Decrease indent for closing braces
        if (trimmed.startsWith('}') || trimmed.startsWith(']') || trimmed.startsWith(')')) {
          indentLevel = Math.max(0, indentLevel - 1);
        }
        
        // Add current indentation
        const indent = '  '.repeat(indentLevel);
        formattedLines.push(indent + trimmed);
        
        // Increase indent for opening braces
        if (trimmed.endsWith('{') || trimmed.endsWith('[') || trimmed.endsWith('(')) {
          indentLevel++;
        }
        
        // Special cases for different languages
        if (language === 'python') {
          // Python indentation logic
          if (trimmed.endsWith(':')) {
            indentLevel++;
          }
        }
      }
      
      return formattedLines.join('\n');
    } catch (error) {
      console.error('Formatting error:', error);
      return code;
    }
  };

  // Generate diff view
  const generateDiff = (original, refactored) => {
    if (!original || !refactored) return [];
    
    const originalLines = original.split('\n');
    const refactoredLines = refactored.split('\n');
    const diff = [];
    
    let i = 0, j = 0;
    
    while (i < originalLines.length || j < refactoredLines.length) {
      const originalLine = originalLines[i];
      const refactoredLine = refactoredLines[j];
      
      if (i < originalLines.length && j < refactoredLines.length && originalLine === refactoredLine) {
        diff.push({ type: 'unchanged', content: originalLine });
        i++;
        j++;
      } else if (j < refactoredLines.length && (i >= originalLines.length || originalLine !== refactoredLine)) {
        diff.push({ type: 'added', content: refactoredLine });
        j++;
      } else if (i < originalLines.length) {
        diff.push({ type: 'removed', content: originalLine });
        i++;
      }
    }
    
    return diff;
  };

  // Copy to clipboard function
  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  // Handle refactoring function
  const handleRefactor = async () => {
    if (!inputCode.trim()) return;

    setLoading(true);
    setCopySuccess(false);

    try {
      // Detect language
      const detected = detectLanguage(inputCode);
      setDetectedLanguage(detected);

      // Use API service for refactoring
      const response = await apiService.refactorCode(inputCode, {
        language: detected,
        optimizations: ['performance', 'readability', 'maintainability']
      });

      if (response.success) {
        const { refactoredCode, improvements, explanation: apiExplanation } = response.data;
        
        // Format the refactored code
        const formattedCode = formatCode(refactoredCode || inputCode, detected);
        setRefactoredCode(formattedCode);
        setExplanation(apiExplanation || "Code has been refactored successfully.");
        setLoading(false);
        
      } else {
        throw new Error('Refactoring API returned failure');
      }

    } catch (error) {
      console.error('Refactoring error:', error);
      // FALLBACK to local transformation if API fails
      const detected = detectLanguage(inputCode);
      setDetectedLanguage(detected);
      
      const { refactoredCode: improvedCode, changes } = transformCode(inputCode);
      const formattedCode = formatCode(improvedCode, detected);
      
      setRefactoredCode(formattedCode);
      setExplanation(`Local refactoring applied: ${changes.join(', ')}`);
      setLoading(false);
      
      setTimeout(() => {
        setRefactoredCode(formattedCode);
        setExplanation("Improved variable declarations and equality checks. (Fallback mode)");
        setLoading(false);
      }, 500);
    }
  };
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', path: '/dashboard' },
    { id: 'enhanced-comprehensive-bug-fixer', label: 'Enhanced Comprehensive Bug Fixer', icon: 'auto_fix_high', path: '/enhanced-comprehensive-bug-fixer' },
    { id: 'comprehensive-bug-fixer', label: 'Comprehensive Bug Fixer', icon: 'auto_fix_high', path: '/comprehensive-bug-fixer' },
    { id: 'cpp-language-ai', label: 'C++ Language AI', icon: 'functions', path: '/cpp-language-ai' },
    { id: 'c-language-ai', label: 'C Language AI', icon: 'code', path: '/c-language-ai' },
    { id: 'enhanced-bug-fixer', label: 'Enhanced Bug Fixer', icon: 'auto_fix_high', path: '/enhanced-bug-fixer' },
    { id: 'syntax-elements-ai', label: 'Syntax Elements AI', icon: 'format_quote', path: '/syntax-elements-ai' },
    { id: 'ai-bug-detector', label: 'AI Bug Detector', icon: 'bug_report', path: '/ai-bug-detector' },
    { id: 'ai-assistant', label: 'Enhanced AI', icon: 'smart_toy', path: '/ai-assistant' },
    { id: 'syntax-demo', label: 'Syntax Demo', icon: 'code', path: '/syntax-demo' },
    { id: 'ai-training', label: 'AI Training', icon: 'model_training', path: '/ai-training' },
    { id: 'bug-fix', label: 'Bug Fixing', icon: 'bug_report', path: '/bug-fix' },
    { id: 'refactor', label: 'Refactoring', icon: 'autorenew', path: '/refactor' },
    { id: 'deploy', label: 'Deployment', icon: 'rocket_launch', path: '/deploy' },
    { id: 'home', label: 'Home', icon: 'home', path: '/home' },
    { id: 'settings', label: 'Settings', icon: 'settings', path: '/settings' }
  ];

  // Calculate code complexity (simple heuristic)
  const calculateComplexity = (code) => {
    const lines = code.split('\n');
    let complexity = 0;
    
    lines.forEach(line => {
      const trimmed = line.trim();
      // Count control structures
      if (/\b(if|else|for|while|switch|case)\b/.test(trimmed)) complexity += 1;
      // Count nested braces
      const openBraces = (trimmed.match(/\{/g) || []).length;
      complexity += openBraces * 0.5;
    });
    
    return Math.round(complexity);
  };

  // Calculate lines of code
  const calculateLines = (code) => {
    return code.split('\n').filter(line => line.trim()).length;
  };

  
  const transformCode = (inputCode) => {
    let refactored = inputCode;
    const refactorChanges = [];
    const improvementDetails = {
      performance: [],
      readability: [],
      maintainability: []
    };
    
    const originalComplexity = calculateComplexity(inputCode);
    const originalLines = calculateLines(inputCode);
    
    // 1. Convert traditional for loops to modern array methods
    if (/for\s*\(\s*let\s+i\s*=\s*0\s*;\s*i\s*<\s*(\w+)\.length\s*;\s*i\+\+\s*\)/.test(refactored)) {
      // Transform summation loops to reduce
      refactored = refactored.replace(
        /function\s+(\w+)\s*\(\s*(\w+)\s*\)\s*\{\s*let\s+(\w+)\s*=\s*0\s*;\s*for\s*\(\s*let\s+i\s*=\s*0\s*;\s*i\s*<\s*\2\.length\s*;\s*i\+\+\s*\)\s*\{\s*\3\s*=\s*\3\s*\+\s*\2\[i\]\.price\s*;\s*\}\s*return\s+\3\s*;\s*\}/g,
        (match, funcName, param, totalVar) => {
          refactorChanges.push(`Converted ${funcName} to use reduce() for better readability`);
          improvementDetails.readability.push(`Replaced imperative loop with functional reduce()`);
          improvementDetails.performance.push(`Eliminates manual index management`);
          return `const ${funcName} = (${param}) => {\n  return ${param}.reduce((sum, item) => sum + item.price, 0);\n};`;
        }
      );
      
      // Transform find loops to find method
      refactored = refactored.replace(
        /function\s+(\w+)\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)\s*\{\s*for\s*\(\s*let\s+i\s*=\s*0\s*;\s*i\s*<\s*\2\.length\s*;\s*i\+\+\s*\)\s*\{\s*if\s*\(\s*\2\[i\]\.id\s*===\s*\3\s*\)\s*\{\s*return\s+\2\[i\];\s*\}\s*\}\s*return\s+null\s*;\s*\}/g,
        (match, funcName, arrParam, idParam) => {
          refactorChanges.push(`Converted ${funcName} to use find() method`);
          improvementDetails.readability.push(`Replaced search loop with declarative find()`);
          improvementDetails.maintainability.push(`Intent is clearer, less code to maintain`);
          return `const ${funcName} = (${arrParam}, ${idParam}) => {\n  return ${arrParam}.find(item => item.id === ${idParam});\n};`;
        }
      );
    }
    
    // 2. Convert function declarations to arrow functions
    refactored = refactored.replace(/\bfunction\s+(\w+)\s*\(/g, (match, funcName) => {
      if (!refactored.includes(`const ${funcName} =`)) {
        refactorChanges.push(`Converted ${funcName} to arrow function`);
        improvementDetails.modernization = improvementDetails.modernization || [];
        improvementDetails.modernization.push(`Using ES6 arrow function syntax`);
        return `const ${funcName} = (`;
      }
      return match;
    });
    
    // 3. Replace var with const/let
    if (/\bvar\s+/.test(refactored)) {
      const varCount = (refactored.match(/\bvar\s+/g) || []).length;
      refactored = refactored.replace(/\bvar\s+/g, 'const ');
      refactorChanges.push(`Replaced ${varCount} var declarations with const`);
      improvementDetails.maintainability.push(`Using block-scoped const for immutability`);
    }
    
    // 4. Add destructuring for cleaner parameter handling
    refactored = refactored.replace(/\.(\w+)\s*=>/g, (match, prop) => {
      return match; // Keep as is for now
    });
    
    // 5. Clean up multiple blank lines
    refactored = refactored.replace(/\n{3,}/g, '\n\n');
    
    const newComplexity = calculateComplexity(refactored);
    const newLines = calculateLines(refactored);
    
    const complexityReduction = Math.max(0, originalComplexity - newComplexity);
    const linesOptimized = Math.max(0, originalLines - newLines);
    
    setMetrics({
      originalComplexity,
      newComplexity,
      complexityReduction,
      originalLines,
      newLines,
      linesOptimized,
      improvementsCount: refactorChanges.length
    });
    
    setExplanation({
      summary: `Successfully applied ${refactorChanges.length} refactoring improvements`,
      improvements: refactorChanges,
      details: improvementDetails,
      complexityImprovement: complexityReduction > 0 ? `${Math.round((complexityReduction / originalComplexity) * 100)}%` : '0%',
      linesImprovement: linesOptimized > 0 ? `${linesOptimized} lines` : '0 lines'
    });
    
    const diff = generateDiff(inputCode, refactored);
    setDiffLines(diff);
    
    return { refactoredCode: refactored, changes: refactorChanges };
  };

  
  
  return (
    <div className="refactor-container">
      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="material-icons">code</span>
            <span className="logo-text">Engineer AI</span>
          </div>
          <button 
            className="sidebar-toggle" 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            <span className="material-icons">menu</span>
          </button>
        </div>
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar-nav-item ${item.id === 'refactor' ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-icon material-icons">{item.icon}</span>
              {!sidebarCollapsed && <span className="nav-label">{item.label}</span>}
              {sidebarCollapsed && <div className="nav-tooltip">{item.label}</div>}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="refactor-main">
        {/* Top Navbar */}
        <header className="dashboard-navbar">
          <div className="navbar-left">
            <div className="navbar-logo">
              <span className="logo-icon material-icons">code</span>
              <span className="logo-text">Engineer AI</span>
            </div>
          </div>
          
          <div className="navbar-center">
            <div className="search-container">
              <span className="search-icon material-icons">search</span>
              <input 
                type="text" 
                placeholder="Search code, documentation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
          </div>
          
          <div className="navbar-right">
            <button className="notification-btn">
              <span className="material-icons">notifications</span>
              <span className="notification-badge">3</span>
            </button>
            <ProfileDropdown />
          </div>
        </header>

        {/* Page Header */}
        <div className="page-header">
          <div className="page-header-content">
            <h1 className="page-title">Code Refactoring</h1>
            <p className="page-subtitle">Improve your code without changing its functionality</p>
          </div>
        </div>

        {/* Two-Column Layout */}
        <div className="refactor-workspace">
          {/* Left Column - Original Code */}
          <div className="code-column">
            <div className="code-card">
              <div className="card-header">
                <h3 className="card-title">Original Code</h3>
              </div>
              <div className="card-content">
                <textarea
                  className="code-editor"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="Enter your code here..."
                  spellCheck="false"
                />
              </div>
            </div>
          </div>

          {/* Right Column - Refactored Code */}
          <div className="code-column">
            <div className="code-card">
              <div className="card-header">
                <h3 className="card-title">Refactored Code</h3>
                <div className="card-actions">
                  <div className="language-badge">
                    <span className="material-icons">code</span>
                    <span>{detectedLanguage}</span>
                  </div>
                  <button 
                    className="view-toggle-btn"
                    onClick={() => setViewMode(viewMode === 'refactored' ? 'diff' : 'refactored')}
                  >
                    <span className="material-icons">
                      {viewMode === 'refactored' ? 'compare_arrows' : 'code'}
                    </span>
                    <span>{viewMode === 'refactored' ? 'Show Diff' : 'Show Code'}</span>
                  </button>
                  <button 
                    className="copy-btn"
                    onClick={() => copyToClipboard(refactoredCode)}
                    disabled={!refactoredCode}
                  >
                    <span className="material-icons">
                      {copySuccess ? 'check' : 'content_copy'}
                    </span>
                    <span>{copySuccess ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>
              <div className="card-content">
                {viewMode === 'refactored' ? (
                  <textarea
                    className="code-editor readonly"
                    value={refactoredCode}
                    readOnly
                    placeholder="Refactored code will appear here..."
                  />
                ) : (
                  <div className="diff-view">
                    {generateDiff(inputCode, refactoredCode).map((line, index) => (
                      <div key={index} className={`diff-line ${line.type}`}>
                        <span className="line-number">{index + 1}</span>
                        <span className="line-content">{line.content}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            {/* Explanation Box */}
            {explanation && (
              <div className="explanation-card">
                <div className="card-header">
                  <h3 className="card-title">Explanation</h3>
                </div>
                <div className="card-content">
                  <p className="explanation-text">{explanation}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Refactor Button */}
        <div className="action-section">
          <button 
            className="refactor-button"
            onClick={handleRefactor}
            disabled={loading || !inputCode.trim()}
          >
            {loading ? (
              <>
                <div className="spinner"></div>
                <span>Refactoring...</span>
              </>
            ) : (
              <>
                <span className="material-icons">autorenew</span>
                <span>Refactor Code</span>
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
};

export default CodeRefactor;
