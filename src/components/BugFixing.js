import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './BugFixing.css';
import { useActivity } from '../contexts/ActivityContext';
import ProfileDropdown from './ProfileDropdown';
import apiService from '../services/apiService';

const BugFixing = () => {
  const navigate = useNavigate();
  const { addActivity } = useActivity();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [inputCode, setInputCode] = useState(`function calculateSum(a, b) {
  // Bug: Missing parameter validation
  return a + b;
}

// Test case that will fail
calculateSum("5", "3");`);
  const [outputCode, setOutputCode] = useState('');
  const [isFixing, setIsFixing] = useState(false);
  const [logs, setLogs] = useState([]);
  const [currentLog, setCurrentLog] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [detectedLanguage, setDetectedLanguage] = useState('JavaScript');
  const [selectedLanguage, setSelectedLanguage] = useState('auto');
  const [errorSummary, setErrorSummary] = useState(null);
  const [showDiff, setShowDiff] = useState(false);
  
  const outputRef = useRef(null);
  
  const languages = [
    { id: 'auto', label: 'Auto Detect', icon: 'auto_awesome' },
    { id: 'javascript', label: 'JavaScript', icon: 'javascript', ext: ['.js', '.mjs'] },
    { id: 'python', label: 'Python', icon: 'code', ext: ['.py', '.pyw'] },
    { id: 'java', label: 'Java', icon: 'coffee', ext: ['.java'] },
    { id: 'cpp', label: 'C++', icon: 'memory', ext: ['.cpp', '.cc', '.cxx', '.hpp'] },
    { id: 'c', label: 'C', icon: 'memory', ext: ['.c', '.h'] },
    { id: 'typescript', label: 'TypeScript', icon: 'description', ext: ['.ts', '.tsx'] }
  ];
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', path: '/dashboard' },
    { id: 'bug-fix', label: 'Bug Fixing', icon: 'bug_report', path: '/bug-fix' },
    { id: 'refactor', label: 'Refactoring', icon: 'autorenew', path: '/refactor' },
    { id: 'deploy', label: 'Deployment', icon: 'rocket_launch', path: '/deploy' },
    { id: 'home', label: 'Home', icon: 'home', path: '/home' },
    { id: 'settings', label: 'Settings', icon: 'settings', path: '/settings' }
  ];

  // Advanced language detection with pattern recognition
  const detectLanguage = (code, filename = null) => {
    // If manual selection is set, use that
    if (selectedLanguage !== 'auto') {
      return languages.find(l => l.id === selectedLanguage)?.label || 'Unknown';
    }

    // 1. Detect by file extension if filename provided
    if (filename) {
      const ext = '.' + filename.split('.').pop().toLowerCase();
      for (const lang of languages) {
        if (lang.ext && lang.ext.includes(ext)) {
          return lang.label;
        }
      }
    }

    const codeLower = code.toLowerCase();
    let scores = {};
    languages.forEach(l => { if (l.id !== 'auto') scores[l.label] = 0; });

    // Python patterns
    if (/\bdef\s+\w+\s*\([^)]*\)\s*:/.test(code)) scores['Python'] += 3;
    if (/\bimport\s+\w+/.test(code) && !/\bimport\s+{/.test(code)) scores['Python'] += 2;
    if (/\bfrom\s+\w+\s+import\b/.test(code)) scores['Python'] += 3;
    if (/\bprint\s*\([^)]*\)/.test(code) && !/\bconsole\.log/.test(code)) scores['Python'] += 2;
    if (/\bif\s+__name__\s*==\s*['"]__main__['"]/.test(code)) scores['Python'] += 5;
    if (/\bclass\s+\w+\s*:/.test(code)) scores['Python'] += 2;
    if (/\bNone\b|\bTrue\b|\bFalse\b/.test(code)) scores['Python'] += 1;
    if (/:\s*$|^\s+/.test(code) && /\b(def|class|if|for|while)\b/.test(code)) scores['Python'] += 1;

    // Java patterns
    if (/\bpublic\s+class\s+\w+/.test(code)) scores['Java'] += 5;
    if (/\bSystem\.out\.print(ln)?\b/.test(code)) scores['Java'] += 3;
    if (/\bprivate\s+(static\s+)?\w+\s+\w+/.test(code)) scores['Java'] += 2;
    if (/\bString\[\]\s+args/.test(code)) scores['Java'] += 3;
    if (/\bvoid\s+\w+\s*\([^)]*\)\s*{/.test(code)) scores['Java'] += 2;
    if (/\bextends\s+\w+|\bimplements\s+\w+/.test(code)) scores['Java'] += 2;
    if (/\bnew\s+\w+\s*\([^)]*\)\s*;/.test(code)) scores['Java'] += 1;

    // C++ patterns
    if (/#include\s+<[^>]+>/.test(code)) scores['C++'] += 3;
    if (/\bstd::\w+/.test(code)) scores['C++'] += 3;
    if (/\bcout\s*<<\s*['"]/.test(code)) scores['C++'] += 3;
    if (/\bint\s+main\s*\(\s*(int\s+argc|,\s*char\*\s+argv\[\])?\s*\)/.test(code)) scores['C++'] += 3;
    if (/\bclass\s+\w+\s*\{[^}]*\b(public|private|protected):/.test(code)) scores['C++'] += 2;
    if (/\bnamespace\s+\w+/.test(code)) scores['C++'] += 2;
    if (/\b(virtual|override|final)\b/.test(code)) scores['C++'] += 2;
    if (/\bvector<|map<|set<|array</.test(code)) scores['C++'] += 2;

    // C patterns (distinguish from C++)
    if (/#include\s+<stdio\.h>/.test(code)) scores['C'] += 5;
    if (/\bprintf\s*\([^)]*\)/.test(code) && !/\bstd::/.test(code)) scores['C'] += 3;
    if (/\bscanf\s*\([^)]*\)/.test(code) && !/\bstd::/.test(code)) scores['C'] += 3;
    if (/\bstruct\s+\w+\s*\{[^}]*\}\s*;/.test(code) && !/\bclass\b/.test(code)) scores['C'] += 2;
    if (/\bint\s+main\s*\(\s*\)\s*\{/.test(code) && !/\bstd::/.test(code)) scores['C'] += 2;
    if (/\b(malloc|calloc|realloc|free)\s*\(/.test(code)) scores['C'] += 3;

    // TypeScript patterns
    if (/:\s*(string|number|boolean|any|void|interface|type)\b/.test(code)) scores['TypeScript'] += 3;
    if (/\binterface\s+\w+\s*\{/.test(code)) scores['TypeScript'] += 4;
    if (/\btype\s+\w+\s*=/.test(code)) scores['TypeScript'] += 3;
    if (/\b(as|satisfies)\s+\w+/.test(code)) scores['TypeScript'] += 2;
    if (/\breadonly\s+/.test(code)) scores['TypeScript'] += 1;
    if (/\benum\s+\w+\s*\{/.test(code)) scores['TypeScript'] += 2;
    if (/\b(public|private|protected)\s+\w+\s*:/.test(code)) scores['TypeScript'] += 2;

    // JavaScript patterns (fallback)
    if (/\bfunction\s+\w+\s*\([^)]*\)\s*\{/.test(code)) scores['JavaScript'] += 2;
    if (/\b(const|let|var)\s+\w+\s*=/.test(code)) scores['JavaScript'] += 1;
    if (/\bconsole\.log\(/.test(code)) scores['JavaScript'] += 2;
    if (/\bdocument\.|window\.|navigator\./.test(code)) scores['JavaScript'] += 2;
    if (/\baddEventListener\(|querySelector\(/.test(code)) scores['JavaScript'] += 2;
    if (/\basync\s+function|\bawait\s+/.test(code)) scores['JavaScript'] += 1;
    if (/\b=>\s*\{/.test(code)) scores['JavaScript'] += 1;

    // Find highest score
    let detected = null;
    let maxScore = 0;
    for (const [lang, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        detected = lang;
      }
    }

    // If no clear match, check for generic programming patterns
    if (!detected || maxScore < 2) {
      // Check if it looks like code at all
      if (/\b(if|for|while|return|function|class|def)\b/.test(code)) {
        // Default to JavaScript for ambiguous code with function keywords
        if (/\bfunction\b/.test(code) || /\bconst\b/.test(code)) {
          detected = 'JavaScript';
        } else {
          detected = 'Unknown';
        }
      } else {
        detected = 'Unknown';
      }
    }

    return detected;
  };

  // Convert language label to ID for backend
  const getLanguageId = (label) => {
    const lang = languages.find(l => l.label === label);
    return lang ? lang.id : 'javascript';
  };

  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, { 
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, 
      message, 
      timestamp: new Date(), 
      type 
    }]);
  };

  const typeOutput = (text) => {
    setIsTyping(true);
    setCurrentLog('');
    let index = 0;
    
    const typeInterval = setInterval(() => {
      if (index < text.length) {
        setCurrentLog(prev => prev + text[index]);
        index++;
      } else {
        clearInterval(typeInterval);
        setIsTyping(false);
        setCurrentLog('');
      }
    }, 30);
  };

  const analyzeAndFixCode = (code, language = 'JavaScript') => {
    let fixedCode = code;
    const fixes = [];

    // Language-specific fixing logic
    switch(language) {
      case 'JavaScript':
      case 'TypeScript':
        return fixJavaScriptCode(code, fixes);
      case 'Python':
        return fixPythonCode(code, fixes);
      case 'Java':
        return fixJavaCode(code, fixes);
      case 'C++':
        return fixCppCode(code, fixes);
      case 'C':
        return fixCCode(code, fixes);
      default:
        // Generic fixes for unknown languages
        return fixGenericCode(code, fixes);
    }
  };

  // JavaScript/TypeScript specific fixes - COMPREHENSIVE
  const fixJavaScriptCode = (code, fixes) => {
    let fixedCode = code;

    // === SPELLING & KEYWORD FIXES ===
    const keywordTypos = {
      'fucntion': 'function', 'functoin': 'function', 'funciton': 'function',
      'cons t': 'const ', 'cosnt': 'const', 'conts': 'const',
      'le t': 'let ', 'lt': 'let', 'etl': 'let',
      'vra': 'var', 'avr': 'var', 'rav': 'var',
      'retunr': 'return', 'reutrn': 'return', 'retrun': 'return',
      'ifn': 'if', 'whi le': 'while', 'fr': 'for',
      'el se': 'else', 'swicth': 'switch', 'caes': 'case',
      'breka': 'break', 'conitnue': 'continue',
      'tryy': 'try', 'catc h': 'catch', 'thro w': 'throw',
      'ture': 'true', 'flase': 'false', 'nul l': 'null', 'undefiend': 'undefined'
    };

    Object.entries(keywordTypos).forEach(([typo, correct]) => {
      const regex = new RegExp(`\\b${typo}\\b`, 'gi');
      if (regex.test(fixedCode)) {
        fixedCode = fixedCode.replace(regex, correct);
        fixes.push(`Fixed spelling: '${typo}' → '${correct}'`);
      }
    });

    // === BRACKET/BRACE/PARENTHESIS BALANCE ===
    const openParens = (fixedCode.match(/\(/g) || []).length;
    const closeParens = (fixedCode.match(/\)/g) || []).length;
    const openBraces = (fixedCode.match(/\{/g) || []).length;
    const closeBraces = (fixedCode.match(/\}/g) || []).length;
    const openBrackets = (fixedCode.match(/\[/g) || []).length;
    const closeBrackets = (fixedCode.match(/\]/g) || []).length;

    // Fix unbalanced parentheses
    if (openParens > closeParens) {
      const diff = openParens - closeParens;
      fixedCode += ')'.repeat(diff);
      fixes.push(`Added ${diff} missing closing parenthesis${diff > 1 ? 'es' : ''}`);
    } else if (closeParens > openParens) {
      const diff = closeParens - openParens;
      // Remove extra closing parens
      for (let i = 0; i < diff; i++) {
        fixedCode = fixedCode.replace(/\)([^;{}\]\)]*?)$/, '$1');
      }
      fixes.push(`Removed ${diff} extra closing parenthesis${diff > 1 ? 'es' : ''}`);
    }

    // Fix unbalanced braces
    if (openBraces > closeBraces) {
      const diff = openBraces - closeBraces;
      fixedCode += '\n}'.repeat(diff);
      fixes.push(`Added ${diff} missing closing brace${diff > 1 ? 's' : ''}`);
    } else if (closeBraces > openBraces) {
      const diff = closeBraces - openBraces;
      fixes.push(`Warning: ${diff} extra closing brace${diff > 1 ? 's' : ''} detected`);
    }

    // Fix unbalanced brackets
    if (openBrackets > closeBrackets) {
      const diff = openBrackets - closeBrackets;
      fixedCode += ']'.repeat(diff);
      fixes.push(`Added ${diff} missing closing bracket${diff > 1 ? 's' : ''}`);
    }

    // === MISSING SEMICOLONS ===
    const lines = fixedCode.split('\n');
    const processedLines = lines.map(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
        return line;
      }
      // Check if line needs semicolon
      const needsSemicolon = trimmed &&
        !trimmed.endsWith(';') &&
        !trimmed.endsWith('{') &&
        !trimmed.endsWith('}') &&
        !trimmed.endsWith(',') &&
        !trimmed.endsWith('\\') &&
        !/\b(if|else if|for|while|switch|function|class|try|catch|finally)\b.*\{?$/.test(trimmed) &&
        !/\b(return|break|continue)\b.*;?$/.test(trimmed) &&
        !trimmed.startsWith('//');

      if (needsSemicolon) {
        fixes.push('Added missing semicolon');
        return line + ';';
      }
      return line;
    });
    fixedCode = processedLines.join('\n');

    // === STRING QUOTE FIXES ===
    // Fix unclosed strings
    const singleQuotes = (fixedCode.match(/'/g) || []).length;
    const doubleQuotes = (fixedCode.match(/"/g) || []).length;

    // Simple heuristic: if odd number of quotes, add one at end of line
    lines.forEach((line, idx) => {
      const lineSingle = (line.match(/(?<!\\)'/g) || []).length;
      const lineDouble = (line.match(/(?<!\\)"/g) || []).length;

      if (lineSingle % 2 === 1 && !line.includes('//')) {
        fixes.push(`Fixed unclosed single quote at line ${idx + 1}`);
        fixedCode = fixedCode.replace(line, line + "'");
      }
      if (lineDouble % 2 === 1 && !line.includes('//')) {
        fixes.push(`Fixed unclosed double quote at line ${idx + 1}`);
        fixedCode = fixedCode.replace(line, line + '"');
      }
    });

    // === RUNTIME ERROR PREVENTION ===
    // Add null checks for object property access
    fixedCode = fixedCode.replace(/(\w+)\.(\w+)/g, (match, obj, prop) => {
      if (!fixedCode.includes(`${obj}?.${prop}`) && !fixedCode.includes(`if (${obj})`)) {
        fixes.push(`Added null-safety check for ${obj}.${prop}`);
        return `${obj}?.${prop}`;
      }
      return match;
    });

    // Add typeof checks before using potentially undefined variables
    const varUsagePattern = /\b([a-zA-Z_$][a-zA-Z0-9_$]*)\b(?!\s*[=:])/g;
    const declaredVars = new Set();
    fixedCode.replace(/\b(var|let|const|function|class)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g, (match, decl, name) => {
      declaredVars.add(name);
      return match;
    });

    // Fix undefined variable usage
    fixedCode.replace(varUsagePattern, (match, varName) => {
      if (!declaredVars.has(varName) &&
          !['console', 'document', 'window', 'navigator', 'Math', 'Array', 'Object', 'String', 'Number', 'Boolean', 'Date', 'JSON', 'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'undefined', 'null', 'true', 'false', 'this', 'arguments', 'require', 'module', 'exports', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'Promise', 'Error', 'Array', 'Object', 'RegExp'].includes(varName)) {
        fixes.push(`Added declaration for undefined variable '${varName}'`);
        fixedCode = `var ${varName} = ${varName} || undefined;\n` + fixedCode;
      }
      return match;
    });

    // === TYPE ERROR PREVENTION ===
    // Fix strict equality when needed
    fixedCode = fixedCode.replace(/\s==\s(?!\s*null\s*&&\s*typeof)/g, ' === ');
    fixedCode = fixedCode.replace(/\s!=\s/g, ' !== ');

    // === REMOVE TRAILING COMMAS ===
    if (fixedCode.includes(',}') || fixedCode.includes(',]') || fixedCode.includes(',\n}')) {
      fixedCode = fixedCode.replace(/,(\s*[}\]])/g, '$1');
      fixes.push('Removed trailing commas');
    }

    // === ADD PARAMETER VALIDATION ===
    // Add parameter validation for functions that use arithmetic operations
    const functionPattern = /function\s+(\w+)\s*\([^)]*\)\s*\{[\s\S]*?return\s+[^;]+[\s\S]*?\}/g;
    const arrowFunctionPattern = /(?:const|let|var)\s+(\w+)\s*=\s*\([^)]*\)\s*=>[\s\S]*?return\s+[^;]+[\s\S]*?}/g;
    
    const addParameterValidation = (code, pattern) => {
      return code.replace(pattern, (match) => {
        // Check if function already has validation
        if (match.includes('typeof') || match.includes('isNaN') || match.includes('Number.is')) {
          return match;
        }
        
        // Extract function parameters
        const paramMatch = match.match(/\(([^)]*)\)/);
        if (!paramMatch) return match;
        
        const params = paramMatch[1].split(',').map(p => p.trim()).filter(p => p);
        if (params.length === 0) return match;
        
        // Find the function body start
        const bodyStart = match.indexOf('{') + 1;
        const bodyEnd = match.lastIndexOf('}');
        const functionBody = match.substring(bodyStart, bodyEnd);
        
        // Create validation code for arithmetic operations
        const needsValidation = /\+|\-|\*|\/|Math\.|Number\(/.test(functionBody);
        if (!needsValidation) return match;
        
        let validationCode = '';
        params.forEach(param => {
          if (param && !param.includes('=') && !param.includes('...')) {
            validationCode += `  if (typeof ${param} !== "number" || isNaN(${param})) {\n`;
            validationCode += `    throw new Error("Parameter '${param}' must be a valid number");\n`;
            validationCode += `  }\n`;
          }
        });
        
        if (validationCode) {
          fixes.push(`Added parameter validation for function`);
          const newBody = validationCode + '\n' + functionBody;
          return match.substring(0, bodyStart) + newBody + match.substring(bodyEnd);
        }
        
        return match;
      });
    };
    
    fixedCode = addParameterValidation(fixedCode, functionPattern);
    fixedCode = addParameterValidation(fixedCode, arrowFunctionPattern);

    // === FIX ARRAY/STRING BOUNDS CHECKING ===
    // Add bounds checking for array access
    fixedCode = fixedCode.replace(/(\w+)\[(\w+)\](?!\s*\.)/g, (match, arrayName, index) => {
      if (arrayName === 'console' || arrayName === 'window' || arrayName === 'document') return match;
      
      // Check if bounds checking already exists
      const contextBefore = fixedCode.substring(0, fixedCode.indexOf(match));
      if (contextBefore.includes(`if (${arrayName}.length`) || contextBefore.includes(`${arrayName}[${index}] >=`)) {
        return match;
      }
      
      fixes.push(`Added bounds checking for array access`);
      return `(${index} >= 0 && ${index} < ${arrayName}.length ? ${arrayName}[${index}] : undefined)`;
    });

    // === FIX DIVISION BY ZERO ===
    fixedCode = fixedCode.replace(/(\w+)\s*\/\s*(\w+)/g, (match, numerator, denominator) => {
      if (denominator === '0' || denominator === '0.0') {
        fixes.push('Fixed potential division by zero');
        return `${numerator} / (${denominator} !== 0 ? ${denominator} : 1)`;
      }
      
      // Add division by zero check if not already present
      const contextBefore = fixedCode.substring(0, fixedCode.indexOf(match));
      if (!contextBefore.includes(`${denominator} === 0`) && !contextBefore.includes(`${denominator} !== 0`)) {
        fixes.push('Added division by zero protection');
        return `(${denominator} !== 0 ? ${numerator} / ${denominator} : 0)`;
      }
      
      return match;
    });

    // === FIX NULL/UNDEFINED PROPERTY ACCESS ===
    fixedCode = fixedCode.replace(/(\w+)\.(\w+)/g, (match, obj, prop) => {
      if (['console', 'document', 'window', 'navigator', 'Math', 'Array', 'Object', 'String', 'Number', 'Boolean', 'Date', 'JSON'].includes(obj)) {
        return match;
      }
      
      if (!match.includes('?.')) {
        fixes.push(`Added null-safety for ${obj}.${prop}`);
        return `${obj}?.${prop}`;
      }
      return match;
    });

    // === ADD ERROR HANDLING ===
    if (fixedCode.includes('throw') && !fixedCode.includes('try')) {
      fixedCode = `try {\n${fixedCode}\n} catch (error) {\n  console.error('Runtime Error:', error.message);\n}`;
      fixes.push('Added runtime error handling');
    }

    // === FIX ARROW FUNCTION SYNTAX ===
    fixedCode = fixedCode.replace(/\(\s*\)\s*=>\s*(\{[^}]*\})/g, (match, body) => {
      if (!body.includes('return') && !body.includes(';')) {
        fixes.push('Fixed implicit arrow function return');
      }
      return match;
    });

    // === AUTO-ADD MISSING IMPORTS/LIBRARIES ===
    const requiredImports = [];

    // Check for required imports based on function usage
    if (/\bdocument\.|\bwindow\.|\bnavigator\.|\blocation\.|\blocalStorage\.|\bsessionStorage\./.test(fixedCode) && !fixedCode.includes('// DOM')) {
      // DOM is built-in, no import needed
    }

    if (/\bconsole\./.test(fixedCode)) {
      // console is built-in
    }

    if (/\bMath\./.test(fixedCode) && !fixedCode.includes('import.*Math')) {
      // Math is built-in
    }

    if (/\bfetch\s*\(/.test(fixedCode) && !fixedCode.includes('fetch')) {
      // fetch is built-in in modern environments
    }

    if (/\bsetTimeout\(|\bsetInterval\(/.test(fixedCode)) {
      // Built-in timers
    }

    if (/\bPromise\b/.test(fixedCode) && !fixedCode.includes('Promise')) {
      // Promise is built-in
    }

    // Node.js specific modules
    if (/\brequire\s*\(\s*['"]fs['"]/.test(fixedCode) && !fixedCode.includes("const fs")) {
      if (!fixedCode.includes("const fs = require('fs')")) {
        requiredImports.unshift("const fs = require('fs');");
        fixes.push("Added missing import: fs module");
      }
    }

    if (/\brequire\s*\(\s*['"]path['"]/.test(fixedCode) && !fixedCode.includes("const path")) {
      if (!fixedCode.includes("const path = require('path')")) {
        requiredImports.unshift("const path = require('path');");
        fixes.push("Added missing import: path module");
      }
    }

    if (/\brequire\s*\(\s*['"]http['"]/.test(fixedCode) && !fixedCode.includes("const http")) {
      if (!fixedCode.includes("const http = require('http')")) {
        requiredImports.unshift("const http = require('http');");
        fixes.push("Added missing import: http module");
      }
    }

    if (/\brequire\s*\(\s*['"]crypto['"]/.test(fixedCode) && !fixedCode.includes("const crypto")) {
      if (!fixedCode.includes("const crypto = require('crypto')")) {
        requiredImports.unshift("const crypto = require('crypto');");
        fixes.push("Added missing import: crypto module");
      }
    }

    // ES6 modules detection
    if (fixedCode.includes('import ') && !fixedCode.includes('require(')) {
      // Already using ES6 modules, check for specific imports
      if (/\buseState\(|\buseEffect\(|\buseContext\(/.test(fixedCode) && !fixedCode.includes('react')) {
        requiredImports.unshift("import React, { useState, useEffect, useContext } from 'react';");
        fixes.push("Added missing import: React hooks");
      }
    }

    // Add all required imports at the top
    if (requiredImports.length > 0) {
      // Check if there's already an import section
      if (fixedCode.includes('require(') || fixedCode.includes('import ')) {
        // Add after last import
        const lastImportIndex = Math.max(
          fixedCode.lastIndexOf('require('),
          fixedCode.lastIndexOf('import ')
        );
        if (lastImportIndex !== -1) {
          const beforeImport = fixedCode.substring(0, lastImportIndex);
          const afterImport = fixedCode.substring(lastImportIndex);
          // Find end of that line
          const lineEnd = afterImport.indexOf('\n');
          if (lineEnd !== -1) {
            fixedCode = beforeImport + afterImport.substring(0, lineEnd + 1) +
                       requiredImports.join('\n') +
                       afterImport.substring(lineEnd);
          }
        }
      } else {
        // Add at the very top
        fixedCode = requiredImports.join('\n') + '\n' + fixedCode;
      }
    }

    return categorizeFixes(fixedCode, fixes);
  };

  // Python specific fixes - COMPREHENSIVE
  const fixPythonCode = (code, fixes) => {
    let fixedCode = code;

    // === SPELLING & KEYWORD FIXES ===
    const keywordTypos = {
      'df': 'def', 'dfe': 'def', 'de f': 'def',
      'impot': 'import', 'improt': 'import', 'imprt': 'import',
      'frm': 'from', 'form': 'from', 'rom': 'from',
      'reutrn': 'return', 'retrun': 'return', 'retunr': 'return',
      'calss': 'class', 'cass': 'class', 'clas': 'class',
      'fales': 'False', 'Flase': 'False', 'fasle': 'False',
      'Treu': 'True', 'tRue': 'True', 'tru e': 'True',
      'Nane': 'None', 'Non e': 'None', 'nOne': 'None',
      'elifff': 'elif', 'el if': 'elif',
      'whlie': 'while', 'whiel': 'while',
      'fror': 'for', 'fo r': 'for',
      'excpet': 'except', 'excetp': 'except',
      'finnaly': 'finally', 'finaly': 'finally',
      'lamdba': 'lambda', 'lamda': 'lambda',
      'yeild': 'yield', 'yiled': 'yield',
      'golbal': 'global', 'globla': 'global',
      'nonlocla': 'nonlocal', 'nonlcocal': 'nonlocal'
    };

    Object.entries(keywordTypos).forEach(([typo, correct]) => {
      const regex = new RegExp(`\\b${typo}\\b`, 'gi');
      if (regex.test(fixedCode)) {
        fixedCode = fixedCode.replace(regex, correct);
        fixes.push(`Fixed spelling: '${typo}' → '${correct}'`);
      }
    });

    // === PARENTHESIS/BACKET/BRACE BALANCE ===
    const lines = fixedCode.split('\n');
    const fixedLines = lines.map((line, idx) => {
      let fixed = line;

      // Count parentheses
      const openParens = (line.match(/\(/g) || []).length;
      const closeParens = (line.match(/\)/g) || []).length;
      if (openParens > closeParens) {
        fixed += ')'.repeat(openParens - closeParens);
        fixes.push(`Fixed unclosed parenthesis at line ${idx + 1}`);
      }

      // Count brackets
      const openBrackets = (line.match(/\[/g) || []).length;
      const closeBrackets = (line.match(/\]/g) || []).length;
      if (openBrackets > closeBrackets) {
        fixed += ']'.repeat(openBrackets - closeBrackets);
        fixes.push(`Fixed unclosed bracket at line ${idx + 1}`);
      }

      // Count braces (dictionaries/sets)
      const openBraces = (line.match(/\{/g) || []).length;
      const closeBraces = (line.match(/\}/g) || []).length;
      if (openBraces > closeBraces) {
        fixed += '}'.repeat(openBraces - closeBraces);
        fixes.push(`Fixed unclosed brace at line ${idx + 1}`);
      }

      return fixed;
    });
    fixedCode = fixedLines.join('\n');

    // === INDENTATION FIXES ===
    let prevIndent = 0;
    let inContinuation = false;
    const indentFixedLines = fixedCode.split('\n').map((line, idx) => {
      if (!line.trim() || line.trim().startsWith('#')) return line;

      const currentIndent = line.length - line.trimLeft().length;
      const trimmed = line.trim();

      // Check for line continuation (backslash or open brackets)
      if (line.trim().endsWith('\\') || (line.match(/[\(\[\{]/g) || []).length > (line.match(/[\)\]\}]/g) || []).length) {
        inContinuation = true;
      } else {
        inContinuation = false;
      }

      // Check for proper indentation after control structures
      if (idx > 0) {
        const prevLine = lines[idx - 1]?.trim() || '';
        if (/\b(def|class|if|else|elif|for|while|try|except|finally|with)\b.*:$/.test(prevLine)) {
          if (currentIndent <= prevIndent && trimmed && !trimmed.startsWith('#')) {
            fixes.push(`Fixed indentation after control structure at line ${idx + 1}`);
            return '    ' + line.trimLeft();
          }
        }
      }
      prevIndent = currentIndent;
      return line;
    });
    fixedCode = indentFixedLines.join('\n');

    // === COLON FIXES ===
    const colonLines = fixedCode.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      // Lines that need colons
      const needsColonPattern = /\b(def|class|if|elif|else|for|while|try|except|finally|with)\b.*[^:#\\]$/;
      if (needsColonPattern.test(trimmed) && !trimmed.startsWith('#')) {
        // Check if next line is indented (has body)
        const nextLine = lines[idx + 1];
        if (nextLine && (nextLine.length - nextLine.trimLeft().length) > (line.length - line.trimLeft().length)) {
          fixes.push(`Added missing colon for '${trimmed.split(' ')[0]}' at line ${idx + 1}`);
          return line + ':';
        }
      }
      return line;
    });
    fixedCode = colonLines.join('\n');

    // === STRING QUOTE FIXES ===
    const quoteLines = fixedCode.split('\n').map((line, idx) => {
      const singleQuotes = (line.match(/(?<!\\)'/g) || []).length;
      const doubleQuotes = (line.match(/(?<!\\)"/g) || []).length;

      if (singleQuotes % 2 === 1 && !line.includes('#')) {
        fixes.push(`Fixed unclosed single quote at line ${idx + 1}`);
        return line + "'";
      }
      if (doubleQuotes % 2 === 1 && !line.includes('#')) {
        fixes.push(`Fixed unclosed double quote at line ${idx + 1}`);
        return line + '"';
      }
      return line;
    });
    fixedCode = quoteLines.join('\n');

    // === PYTHON 2 TO 3 FIXES ===
    // Fix print statements
    fixedCode = fixedCode.replace(/\bprint\s+(['"][^'"]*['"]|\w+)\s*$/gm, (match, content) => {
      fixes.push('Converted Python 2 print to Python 3 print()');
      return `print(${content})`;
    });

    // Fix xrange to range
    fixedCode = fixedCode.replace(/\bxrange\b/g, (match) => {
      fixes.push('Fixed: xrange → range (Python 3)');
      return 'range';
    });

    // Fix raw_input to input
    fixedCode = fixedCode.replace(/\braw_input\b/g, (match) => {
      fixes.push('Fixed: raw_input → input (Python 3)');
      return 'input';
    });

    // === RUNTIME ERROR PREVENTION ===
    // Add try-except for potentially failing operations
    if (fixedCode.includes('open(') && !fixedCode.includes('try:')) {
      const hasFileOps = /\bopen\s*\([^)]+\)/.test(fixedCode);
      if (hasFileOps) {
        fixes.push('Added file operation error handling');
        fixedCode = `try:\n    ${fixedCode.replace(/\n/g, '\n    ')}\nexcept FileNotFoundError as e:\n    print(f"File error: {e}")\nexcept PermissionError as e:\n    print(f"Permission error: {e}")\nexcept Exception as e:\n    print(f"Unexpected error: {e}")`;
      }
    }

    // === COMPREHENSION SYNTAX FIXES ===
    // Fix list comprehension brackets
    fixedCode = fixedCode.replace(/\[\s*(\w+)\s+for\s+/, (match) => {
      if (!match.includes(' in ')) {
        fixes.push('Fixed list comprehension syntax');
      }
      return match;
    });

    // === NONE CHECK FIXES ===
    // Add null checks for dangerous operations
    fixedCode = fixedCode.replace(/(\w+)\.(\w+)\s*\(/g, (match, obj, method) => {
      if (!fixedCode.includes(`if ${obj} is not None`) && !fixedCode.includes(`if ${obj}:`)) {
        fixes.push(`Added None check recommendation for ${obj}.${method}()`);
      }
      return match;
    });

    // === AUTO-ADD MISSING IMPORTS/LIBRARIES ===
    const requiredImports = [];

    // Check for os module usage
    if (/\bos\.(getenv|system|path|mkdir|remove|rename|listdir)/.test(fixedCode)) {
      if (!fixedCode.includes('import os') && !fixedCode.includes('from os')) {
        requiredImports.push('import os');
        fixes.push('Added missing import: os module');
      }
    }

    // Check for sys module usage
    if (/\bsys\.(argv|exit|path|stdout|stderr|stdin)/.test(fixedCode)) {
      if (!fixedCode.includes('import sys') && !fixedCode.includes('from sys')) {
        requiredImports.push('import sys');
        fixes.push('Added missing import: sys module');
      }
    }

    // Check for math module usage
    if (/\bmath\.(sqrt|sin|cos|tan|log|exp|pi|e|ceil|floor|abs|pow|max|min)/.test(fixedCode)) {
      if (!fixedCode.includes('import math') && !fixedCode.includes('from math')) {
        requiredImports.push('import math');
        fixes.push('Added missing import: math module');
      }
    }

    // Check for random module usage
    if (/\brandom\.(random|randint|choice|shuffle|sample|seed)/.test(fixedCode)) {
      if (!fixedCode.includes('import random') && !fixedCode.includes('from random')) {
        requiredImports.push('import random');
        fixes.push('Added missing import: random module');
      }
    }

    // Check for datetime module usage
    if (/\bdatetime\.(datetime|date|time|timedelta|now|today)/.test(fixedCode)) {
      if (!fixedCode.includes('import datetime') && !fixedCode.includes('from datetime')) {
        requiredImports.push('import datetime');
        fixes.push('Added missing import: datetime module');
      }
    }

    // Check for json module usage
    if (/\bjson\.(loads|dumps|load|dump)/.test(fixedCode)) {
      if (!fixedCode.includes('import json') && !fixedCode.includes('from json')) {
        requiredImports.push('import json');
        fixes.push('Added missing import: json module');
      }
    }

    // Check for re (regex) module usage
    if (/\bre\.(search|match|findall|sub|split|compile)/.test(fixedCode)) {
      if (!fixedCode.includes('import re') && !fixedCode.includes('from re')) {
        requiredImports.push('import re');
        fixes.push('Added missing import: re module');
      }
    }

    // Check for collections module usage
    if (/\bcollections\.(Counter|deque|defaultdict|OrderedDict|namedtuple)/.test(fixedCode)) {
      if (!fixedCode.includes('import collections') && !fixedCode.includes('from collections')) {
        requiredImports.push('import collections');
        fixes.push('Added missing import: collections module');
      }
    }

    // Check for itertools usage
    if (/\bitertools\.(count|cycle|repeat|chain|compress|dropwhile|filterfalse|groupby|islice|starmap|tee|zip_longest)/.test(fixedCode)) {
      if (!fixedCode.includes('import itertools')) {
        requiredImports.push('import itertools');
        fixes.push('Added missing import: itertools module');
      }
    }

    // Check for functools usage
    if (/\bfunctools\.(reduce|partial|wraps|lru_cache|total_ordering)/.test(fixedCode)) {
      if (!fixedCode.includes('import functools')) {
        requiredImports.push('import functools');
        fixes.push('Added missing import: functools module');
      }
    }

    // Check for typing module usage (for type hints)
    if (/\btyping\.(List|Dict|Tuple|Set|Optional|Union|Any|Callable|TypeVar|Generic)/.test(fixedCode)) {
      if (!fixedCode.includes('import typing') && !fixedCode.includes('from typing')) {
        requiredImports.push('from typing import List, Dict, Tuple, Set, Optional, Union, Any, Callable');
        fixes.push('Added missing import: typing module');
      }
    }

    // Check for pathlib usage
    if (/\bPath\(|\bPath\./.test(fixedCode) && !fixedCode.includes('pathlib')) {
      requiredImports.push('from pathlib import Path');
      fixes.push('Added missing import: pathlib.Path');
    }

    // Check for requests library
    if (/\brequests\.(get|post|put|delete|head|patch|request)/.test(fixedCode)) {
      if (!fixedCode.includes('import requests')) {
        requiredImports.push('import requests');
        fixes.push('Added missing import: requests module');
      }
    }

    // Check for numpy usage
    if (/\bnp\.|\bnumpy\./.test(fixedCode)) {
      if (!fixedCode.includes('import numpy') && !fixedCode.includes('import np')) {
        requiredImports.push('import numpy as np');
        fixes.push('Added missing import: numpy module');
      }
    }

    // Check for pandas usage
    if (/\bpd\.|\bpandas\./.test(fixedCode) || /\bDataFrame\(/.test(fixedCode)) {
      if (!fixedCode.includes('import pandas')) {
        requiredImports.push('import pandas as pd');
        fixes.push('Added missing import: pandas module');
      }
    }

    // Check for sqlite3 usage
    if (/\bsqlite3\./.test(fixedCode) || /\bconnect\(.*\.db\)/.test(fixedCode)) {
      if (!fixedCode.includes('import sqlite3')) {
        requiredImports.push('import sqlite3');
        fixes.push('Added missing import: sqlite3 module');
      }
    }

    // Check for urllib usage
    if (/\burllib\./.test(fixedCode)) {
      if (!fixedCode.includes('import urllib')) {
        requiredImports.push('import urllib.request');
        fixes.push('Added missing import: urllib module');
      }
    }

    // Check for subprocess usage
    if (/\bsubprocess\./.test(fixedCode) || /\bPopen\(/.test(fixedCode)) {
      if (!fixedCode.includes('import subprocess')) {
        requiredImports.push('import subprocess');
        fixes.push('Added missing import: subprocess module');
      }
    }

    // Check for threading/multiprocessing
    if (/\bthreading\./.test(fixedCode) || /\bThread\(/.test(fixedCode)) {
      if (!fixedCode.includes('import threading')) {
        requiredImports.push('import threading');
        fixes.push('Added missing import: threading module');
      }
    }

    if (/\bmultiprocessing\./.test(fixedCode) || /\bProcess\(/.test(fixedCode)) {
      if (!fixedCode.includes('import multiprocessing')) {
        requiredImports.push('import multiprocessing');
        fixes.push('Added missing import: multiprocessing module');
      }
    }

    // Check for logging
    if (/\blogging\./.test(fixedCode) || /\blogger\./.test(fixedCode)) {
      if (!fixedCode.includes('import logging')) {
        requiredImports.push('import logging');
        fixes.push('Added missing import: logging module');
      }
    }

    // Check for hashlib
    if (/\bhashlib\./.test(fixedCode) || /\bmd5\(|\bsha1\(|\bsha256\(/.test(fixedCode)) {
      if (!fixedCode.includes('import hashlib')) {
        requiredImports.push('import hashlib');
        fixes.push('Added missing import: hashlib module');
      }
    }

    // Check for base64
    if (/\bbase64\./.test(fixedCode) || /\bb64encode\(|\bb64decode\(/.test(fixedCode)) {
      if (!fixedCode.includes('import base64')) {
        requiredImports.push('import base64');
        fixes.push('Added missing import: base64 module');
      }
    }

    // Check for pickle
    if (/\bpickle\./.test(fixedCode) || /\bdumps\(|\bloads\(/.test(fixedCode)) {
      if (!fixedCode.includes('import pickle') && fixedCode.includes('pickle')) {
        requiredImports.push('import pickle');
        fixes.push('Added missing import: pickle module');
      }
    }

    // Check for csv
    if (/\bcsv\./.test(fixedCode) || /\breader\(|\bwriter\(/.test(fixedCode)) {
      if (!fixedCode.includes('import csv')) {
        requiredImports.push('import csv');
        fixes.push('Added missing import: csv module');
      }
    }

    // Add all required imports at the top (after any existing imports or at the very top)
    if (requiredImports.length > 0) {
      const lines = fixedCode.split('\n');
      let importIndex = 0;

      // Find the last import statement
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].match(/^\s*(import|from)\s+\w+/)) {
          importIndex = i + 1;
        }
      }

      // Insert new imports
      lines.splice(importIndex, 0, ...requiredImports);
      fixedCode = lines.join('\n');
    }

    return categorizeFixes(fixedCode, fixes);
  };

  // Java specific fixes - COMPREHENSIVE
  const fixJavaCode = (code, fixes) => {
    let fixedCode = code;

    // === SPELLING & KEYWORD FIXES ===
    const keywordTypos = {
      'publci': 'public', 'pubic': 'public', 'pbulic': 'public',
      'privtae': 'private', 'prviate': 'private', 'priavte': 'private',
      'proetcted': 'protected', 'prtoected': 'protected',
      'clsss': 'class', 'calss': 'class', 'clss': 'class',
      'itn': 'int', 'nti': 'int', 'in t': 'int',
      'Sting': 'String', 'Srting': 'String', 'Strign': 'String',
      'reutrn': 'return', 'retrun': 'return', 'retunr': 'return',
      'sttaic': 'static', 'statci': 'static', 'staitc': 'static',
      'voidd': 'void', 'vodi': 'void',
      'improt': 'import', 'imoprt': 'import', 'imprto': 'import',
      'extedns': 'extends', 'extendss': 'extends',
      'implemnts': 'implements', 'implenets': 'implements',
      'synchronzied': 'synchronized', 'synchornized': 'synchronized',
      'finnal': 'final', 'fianl': 'final',
      'absract': 'abstract', 'abtract': 'abstract',
      'interfce': 'interface', 'iterface': 'interface'
    };

    Object.entries(keywordTypos).forEach(([typo, correct]) => {
      const regex = new RegExp(`\\b${typo}\\b`, 'gi');
      if (regex.test(fixedCode)) {
        fixedCode = fixedCode.replace(regex, correct);
        fixes.push(`Fixed spelling: '${typo}' → '${correct}'`);
      }
    });

    // === BRACKET/BRACE/PARENTHESIS BALANCE ===
    const openParens = (fixedCode.match(/\(/g) || []).length;
    const closeParens = (fixedCode.match(/\)/g) || []).length;
    const openBraces = (fixedCode.match(/\{/g) || []).length;
    const closeBraces = (fixedCode.match(/\}/g) || []).length;
    const openAngles = (fixedCode.match(/</g) || []).length;
    const closeAngles = (fixedCode.match(/>/g) || []).length;

    if (openParens > closeParens) {
      const diff = openParens - closeParens;
      fixedCode += ')'.repeat(diff);
      fixes.push(`Added ${diff} missing closing parenthesis${diff > 1 ? 'es' : ''}`);
    }

    if (openBraces > closeBraces) {
      const diff = openBraces - closeBraces;
      fixedCode += '\n}'.repeat(diff);
      fixes.push(`Added ${diff} missing closing brace${diff > 1 ? 's' : ''}`);
    }

    // Fix generic type angle brackets (rough estimate)
    const genericLines = fixedCode.split('\n');
    const fixedGenericLines = genericLines.map((line, idx) => {
      // Count angle brackets in generics
      const generics = line.match(/<[A-Z][a-zA-Z0-9,\s<>?]*>/g) || [];
      generics.forEach(gen => {
        const opens = (gen.match(/</g) || []).length;
        const closes = (gen.match(/>/g) || []).length;
        if (opens > closes) {
          fixes.push(`Fixed unclosed generic type at line ${idx + 1}`);
          line = line.replace(gen, gen + '>'.repeat(opens - closes));
        }
      });
      return line;
    });
    fixedCode = fixedGenericLines.join('\n');

    // === SEMICOLON FIXES ===
    const lines = fixedCode.split('\n');
    const processedLines = lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*') ||
          trimmed.startsWith('package') || trimmed.startsWith('import')) {
        return line;
      }

      // Statements that need semicolons
      const needsSemicolon = trimmed &&
        !trimmed.endsWith(';') &&
        !trimmed.endsWith('{') &&
        !trimmed.endsWith('}') &&
        !trimmed.endsWith('\\') &&
        !/\b(if|else|for|while|switch|do|try|catch|finally|class|interface|enum)\b.*\{?$/.test(trimmed) &&
        !/\b(public|private|protected|static|final|abstract|synchronized|native|strictfp|transient|volatile)\b.*[^;{]$/.test(trimmed);

      if (needsSemicolon) {
        fixes.push(`Added missing semicolon at line ${idx + 1}`);
        return line + ';';
      }
      return line;
    });
    fixedCode = processedLines.join('\n');

    // === STRING QUOTE FIXES ===
    const quoteLines = fixedCode.split('\n').map((line, idx) => {
      const doubleQuotes = (line.match(/"/g) || []).length;
      if (doubleQuotes % 2 === 1 && !line.trim().startsWith('//')) {
        fixes.push(`Fixed unclosed string at line ${idx + 1}`);
        return line + '"';
      }
      return line;
    });
    fixedCode = quoteLines.join('\n');

    // === ACCESS MODIFIER FIXES ===
    // Add public to class methods if missing
    const classBodyPattern = /\bclass\s+\w+\s*\{([\s\S]*?)\n\}/;
    fixedCode = fixedCode.replace(classBodyPattern, (match, body) => {
      const fixedBody = body.replace(/\n(\s+)(?!\s*\/\/)(?!.*\b(public|private|protected|static|final|abstract)\b)(\w+\s+\w+\s*[\(\;])/g, (lineMatch, indent, _, method) => {
        if (/\b(int|void|String|boolean|double|float|long|char|byte|short|Object|List|Map|Set)\b/.test(method)) {
          fixes.push('Added public access modifier to method');
          return '\n' + indent + 'public ' + method;
        }
        return lineMatch;
      });
      return match.replace(body, fixedBody);
    });

    // === RUNTIME ERROR PREVENTION ===
    // Add null checks for String operations
    fixedCode = fixedCode.replace(/(\w+)\.equals\s*\(\s*([^)]+)\s*\)/g, (match, obj, arg) => {
      if (!fixedCode.includes(`${obj} != null`)) {
        fixes.push(`Added null safety for ${obj}.equals()`);
        return `(${obj} != null && ${obj}.equals(${arg}))`;
      }
      return match;
    });

    // Fix potential NullPointerException
    fixedCode = fixedCode.replace(/(\w+)\.(\w+)\s*\(/g, (match, obj, method) => {
      if (!fixedCode.includes(`${obj} != null`) && obj !== 'this' && obj !== 'super') {
        fixes.push(`Added null check recommendation for ${obj}.${method}()`);
      }
      return match;
    });

    // === ARRAY INDEX BOUNDS CHECK ===
    fixedCode = fixedCode.replace(/(\w+)\[(\w+)\]/g, (match, array, index) => {
      if (!fixedCode.includes(`${array}.length`) || !fixedCode.includes(`if.*${index}`)) {
        fixes.push(`Added bounds check recommendation for ${array}[${index}]`);
      }
      return match;
    });

    // === MAIN METHOD FIX ===
    if (fixedCode.includes('public static void main') && !fixedCode.includes('String[] args')) {
      fixedCode = fixedCode.replace(/public\s+static\s+void\s+main\s*\(\s*\)/, 'public static void main(String[] args)');
      fixes.push('Fixed main method signature (added String[] args)');
    }

    // === AUTO-ADD MISSING IMPORTS/LIBRARIES ===
    const requiredImports = [];

    // Check for java.util classes
    if (/\bArrayList\b/.test(fixedCode) && !fixedCode.includes('java.util.ArrayList')) {
      requiredImports.push('import java.util.ArrayList;');
      fixes.push('Added missing import: java.util.ArrayList');
    }
    if (/\bList\b/.test(fixedCode) && !fixedCode.includes('java.util.List')) {
      requiredImports.push('import java.util.List;');
      fixes.push('Added missing import: java.util.List');
    }
    if (/\bMap\b/.test(fixedCode) && !fixedCode.includes('java.util.Map')) {
      requiredImports.push('import java.util.Map;');
      fixes.push('Added missing import: java.util.Map');
    }
    if (/\bHashMap\b/.test(fixedCode) && !fixedCode.includes('java.util.HashMap')) {
      requiredImports.push('import java.util.HashMap;');
      fixes.push('Added missing import: java.util.HashMap');
    }
    if (/\bSet\b/.test(fixedCode) && !fixedCode.includes('java.util.Set')) {
      requiredImports.push('import java.util.Set;');
      fixes.push('Added missing import: java.util.Set');
    }
    if (/\bHashSet\b/.test(fixedCode) && !fixedCode.includes('java.util.HashSet')) {
      requiredImports.push('import java.util.HashSet;');
      fixes.push('Added missing import: java.util.HashSet');
    }
    if (/\bArrays\b/.test(fixedCode) && !fixedCode.includes('java.util.Arrays')) {
      requiredImports.push('import java.util.Arrays;');
      fixes.push('Added missing import: java.util.Arrays');
    }
    if (/\bCollections\b/.test(fixedCode) && !fixedCode.includes('java.util.Collections')) {
      requiredImports.push('import java.util.Collections;');
      fixes.push('Added missing import: java.util.Collections');
    }
    if (/\bScanner\b/.test(fixedCode) && !fixedCode.includes('java.util.Scanner')) {
      requiredImports.push('import java.util.Scanner;');
      fixes.push('Added missing import: java.util.Scanner');
    }
    if (/\bDate\b/.test(fixedCode) && !fixedCode.includes('java.util.Date')) {
      requiredImports.push('import java.util.Date;');
      fixes.push('Added missing import: java.util.Date');
    }
    if (/\bCalendar\b/.test(fixedCode) && !fixedCode.includes('java.util.Calendar')) {
      requiredImports.push('import java.util.Calendar;');
      fixes.push('Added missing import: java.util.Calendar');
    }
    if (/\bRandom\b/.test(fixedCode) && !fixedCode.includes('java.util.Random')) {
      requiredImports.push('import java.util.Random;');
      fixes.push('Added missing import: java.util.Random');
    }

    // Check for java.io classes
    if (/\bFile\b/.test(fixedCode) && !fixedCode.includes('java.io.File')) {
      requiredImports.push('import java.io.File;');
      fixes.push('Added missing import: java.io.File');
    }
    if (/\bFileInputStream\b/.test(fixedCode) && !fixedCode.includes('java.io.FileInputStream')) {
      requiredImports.push('import java.io.FileInputStream;');
      fixes.push('Added missing import: java.io.FileInputStream');
    }
    if (/\bFileOutputStream\b/.test(fixedCode) && !fixedCode.includes('java.io.FileOutputStream')) {
      requiredImports.push('import java.io.FileOutputStream;');
      fixes.push('Added missing import: java.io.FileOutputStream');
    }
    if (/\bBufferedReader\b/.test(fixedCode) && !fixedCode.includes('java.io.BufferedReader')) {
      requiredImports.push('import java.io.BufferedReader;');
      fixes.push('Added missing import: java.io.BufferedReader');
    }
    if (/\bBufferedWriter\b/.test(fixedCode) && !fixedCode.includes('java.io.BufferedWriter')) {
      requiredImports.push('import java.io.BufferedWriter;');
      fixes.push('Added missing import: java.io.BufferedWriter');
    }
    if (/\bInputStreamReader\b/.test(fixedCode) && !fixedCode.includes('java.io.InputStreamReader')) {
      requiredImports.push('import java.io.InputStreamReader;');
      fixes.push('Added missing import: java.io.InputStreamReader');
    }
    if (/\bOutputStreamWriter\b/.test(fixedCode) && !fixedCode.includes('java.io.OutputStreamWriter')) {
      requiredImports.push('import java.io.OutputStreamWriter;');
      fixes.push('Added missing import: java.io.OutputStreamWriter');
    }
    if (/\bIOException\b/.test(fixedCode) && !fixedCode.includes('java.io.IOException')) {
      requiredImports.push('import java.io.IOException;');
      fixes.push('Added missing import: java.io.IOException');
    }
    if (/\bPrintWriter\b/.test(fixedCode) && !fixedCode.includes('java.io.PrintWriter')) {
      requiredImports.push('import java.io.PrintWriter;');
      fixes.push('Added missing import: java.io.PrintWriter');
    }

    // Check for java.math classes
    if (/\bBigInteger\b/.test(fixedCode) && !fixedCode.includes('java.math.BigInteger')) {
      requiredImports.push('import java.math.BigInteger;');
      fixes.push('Added missing import: java.math.BigInteger');
    }
    if (/\bBigDecimal\b/.test(fixedCode) && !fixedCode.includes('java.math.BigDecimal')) {
      requiredImports.push('import java.math.BigDecimal;');
      fixes.push('Added missing import: java.math.BigDecimal');
    }

    // Check for java.text classes
    if (/\bSimpleDateFormat\b/.test(fixedCode) && !fixedCode.includes('java.text.SimpleDateFormat')) {
      requiredImports.push('import java.text.SimpleDateFormat;');
      fixes.push('Added missing import: java.text.SimpleDateFormat');
    }
    if (/\bDecimalFormat\b/.test(fixedCode) && !fixedCode.includes('java.text.DecimalFormat')) {
      requiredImports.push('import java.text.DecimalFormat;');
      fixes.push('Added missing import: java.text.DecimalFormat');
    }

    // Check for java.sql classes
    if (/\bConnection\b/.test(fixedCode) && !fixedCode.includes('java.sql.Connection')) {
      requiredImports.push('import java.sql.Connection;');
      fixes.push('Added missing import: java.sql.Connection');
    }
    if (/\bDriverManager\b/.test(fixedCode) && !fixedCode.includes('java.sql.DriverManager')) {
      requiredImports.push('import java.sql.DriverManager;');
      fixes.push('Added missing import: java.sql.DriverManager');
    }
    if (/\bPreparedStatement\b/.test(fixedCode) && !fixedCode.includes('java.sql.PreparedStatement')) {
      requiredImports.push('import java.sql.PreparedStatement;');
      fixes.push('Added missing import: java.sql.PreparedStatement');
    }
    if (/\bResultSet\b/.test(fixedCode) && !fixedCode.includes('java.sql.ResultSet')) {
      requiredImports.push('import java.sql.ResultSet;');
      fixes.push('Added missing import: java.sql.ResultSet');
    }
    if (/\bSQLException\b/.test(fixedCode) && !fixedCode.includes('java.sql.SQLException')) {
      requiredImports.push('import java.sql.SQLException;');
      fixes.push('Added missing import: java.sql.SQLException');
    }

    // Check for java.net classes
    if (/\bURL\b/.test(fixedCode) && !fixedCode.includes('java.net.URL')) {
      requiredImports.push('import java.net.URL;');
      fixes.push('Added missing import: java.net.URL');
    }
    if (/\bURLConnection\b/.test(fixedCode) && !fixedCode.includes('java.net.URLConnection')) {
      requiredImports.push('import java.net.URLConnection;');
      fixes.push('Added missing import: java.net.URLConnection');
    }
    if (/\bHttpURLConnection\b/.test(fixedCode) && !fixedCode.includes('java.net.HttpURLConnection')) {
      requiredImports.push('import java.net.HttpURLConnection;');
      fixes.push('Added missing import: java.net.HttpURLConnection');
    }
    if (/\bSocket\b/.test(fixedCode) && !fixedCode.includes('java.net.Socket')) {
      requiredImports.push('import java.net.Socket;');
      fixes.push('Added missing import: java.net.Socket');
    }
    if (/\bServerSocket\b/.test(fixedCode) && !fixedCode.includes('java.net.ServerSocket')) {
      requiredImports.push('import java.net.ServerSocket;');
      fixes.push('Added missing import: java.net.ServerSocket');
    }

    // Check for java.nio classes
    if (/\bPaths\b/.test(fixedCode) && !fixedCode.includes('java.nio.file.Paths')) {
      requiredImports.push('import java.nio.file.Paths;');
      fixes.push('Added missing import: java.nio.file.Paths');
    }
    if (/\bFiles\b/.test(fixedCode) && !fixedCode.includes('java.nio.file.Files')) {
      requiredImports.push('import java.nio.file.Files;');
      fixes.push('Added missing import: java.nio.file.Files');
    }
    if (/\bPath\b/.test(fixedCode) && !fixedCode.includes('java.nio.file.Path')) {
      requiredImports.push('import java.nio.file.Path;');
      fixes.push('Added missing import: java.nio.file.Path');
    }

    // Check for javax.swing classes (GUI)
    if (/\bJFrame\b/.test(fixedCode) && !fixedCode.includes('javax.swing.JFrame')) {
      requiredImports.push('import javax.swing.JFrame;');
      fixes.push('Added missing import: javax.swing.JFrame');
    }
    if (/\bJPanel\b/.test(fixedCode) && !fixedCode.includes('javax.swing.JPanel')) {
      requiredImports.push('import javax.swing.JPanel;');
      fixes.push('Added missing import: javax.swing.JPanel');
    }
    if (/\bJButton\b/.test(fixedCode) && !fixedCode.includes('javax.swing.JButton')) {
      requiredImports.push('import javax.swing.JButton;');
      fixes.push('Added missing import: javax.swing.JButton');
    }
    if (/\bJLabel\b/.test(fixedCode) && !fixedCode.includes('javax.swing.JLabel')) {
      requiredImports.push('import javax.swing.JLabel;');
      fixes.push('Added missing import: javax.swing.JLabel');
    }
    if (/\bJTextField\b/.test(fixedCode) && !fixedCode.includes('javax.swing.JTextField')) {
      requiredImports.push('import javax.swing.JTextField;');
      fixes.push('Added missing import: javax.swing.JTextField');
    }
    if (/\bJTextArea\b/.test(fixedCode) && !fixedCode.includes('javax.swing.JTextArea')) {
      requiredImports.push('import javax.swing.JTextArea;');
      fixes.push('Added missing import: javax.swing.JTextArea');
    }

    // Add all required imports at the top (after package declaration if exists, before existing imports)
    if (requiredImports.length > 0) {
      const lines = fixedCode.split('\n');
      let insertIndex = 0;

      // Find package declaration
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith('package ')) {
          insertIndex = i + 1;
        }
      }

      // Find existing imports and insert before them
      for (let i = insertIndex; i < lines.length; i++) {
        if (lines[i].startsWith('import ')) {
          insertIndex = i;
          break;
        }
      }

      // Insert new imports
      lines.splice(insertIndex, 0, ...requiredImports);
      fixedCode = lines.join('\n');
    }

    return categorizeFixes(fixedCode, fixes);
  };

  // C++ specific fixes - COMPREHENSIVE
  const fixCppCode = (code, fixes) => {
    let fixedCode = code;

    // === SPELLING & KEYWORD FIXES ===
    const keywordTypos = {
      'iclude': 'include', 'incldue': 'include', 'inlcude': 'include',
      'dfine': 'define', 'deifne': 'define', 'defien': 'define',
      'itn': 'int', 'nti': 'int', 'it ': 'int ',
      'chr': 'char', 'charr': 'char',
      'duble': 'double', 'doubel': 'double',
      'flaot': 'float', 'folat': 'float',
      'reutrn': 'return', 'retrun': 'return', 'retunr': 'return',
      'calss': 'class', 'cass': 'class', 'calss': 'class',
      'sturct': 'struct', 'strcut': 'struct',
      'puclic': 'public', 'publi c': 'public',
      'privtae': 'private', 'prviate': 'private',
      'protetced': 'protected', 'proetcted': 'protected',
      'virtaul': 'virtual', 'virtula': 'virtual',
      'statci': 'static', 'sttaic': 'static',
      'cons t': 'const', 'cosnt': 'const',
      'uinsgned': 'unsigned', 'unsinged': 'unsigned',
      'sinzeof': 'sizeof', 'siezof': 'sizeof',
      'tempalte': 'template', 'tmeplate': 'template',
      'nmaespace': 'namespace', 'namesapce': 'namespace',
      'usnig': 'using', 'uisng': 'using',
      'typdedef': 'typedef', 'typdefe': 'typedef',
      'enumrator': 'enum', 'enu m': 'enum',
      'breka': 'break', 'breka;': 'break;',
      'conitnue': 'continue', 'cntinue': 'continue',
      'swtich': 'switch', 'swicth': 'switch',
      'csae': 'case', 'caes': 'case',
      'defautl': 'default', 'defualt': 'default'
    };

    Object.entries(keywordTypos).forEach(([typo, correct]) => {
      const regex = new RegExp(`\\b${typo}\\b`, 'gi');
      if (regex.test(fixedCode)) {
        fixedCode = fixedCode.replace(regex, correct);
        fixes.push(`Fixed spelling: '${typo}' → '${correct}'`);
      }
    });

    // === BRACKET/BRACE/PARENTHESIS/ANGLE BRACKET BALANCE ===
    const openParens = (fixedCode.match(/\(/g) || []).length;
    const closeParens = (fixedCode.match(/\)/g) || []).length;
    const openBraces = (fixedCode.match(/\{/g) || []).length;
    const closeBraces = (fixedCode.match(/\}/g) || []).length;
    const openAngles = (fixedCode.match(/</g) || []).length;
    const closeAngles = (fixedCode.match(/>/g) || []).length;

    if (openParens > closeParens) {
      const diff = openParens - closeParens;
      fixedCode += ')'.repeat(diff);
      fixes.push(`Added ${diff} missing closing parenthesis${diff > 1 ? 'es' : ''}`);
    }

    if (openBraces > closeBraces) {
      const diff = openBraces - closeBraces;
      fixedCode += '\n}'.repeat(diff);
      fixes.push(`Added ${diff} missing closing brace${diff > 1 ? 's' : ''}`);
    }

    // Fix template angle brackets
    const templateLines = fixedCode.split('\n').map((line, idx) => {
      const templates = line.match(/template\s*<[^>]*>/g) || [];
      templates.forEach(t => {
        const opens = (t.match(/</g) || []).length;
        const closes = (t.match(/>/g) || []).length;
        if (opens > closes) {
          fixes.push(`Fixed unclosed template bracket at line ${idx + 1}`);
          line = line.replace(t, t + '>'.repeat(opens - closes));
        }
      });
      return line;
    });
    fixedCode = templateLines.join('\n');

    // === SEMICOLON FIXES ===
    const lines = fixedCode.split('\n');
    const processedLines = lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*') ||
          trimmed.startsWith('#')) {
        return line;
      }

      const needsSemicolon = trimmed &&
        !trimmed.endsWith(';') &&
        !trimmed.endsWith('{') &&
        !trimmed.endsWith('}') &&
        !trimmed.endsWith(',') &&
        !trimmed.endsWith('\\') &&
        !/\b(if|else|for|while|switch|do|try|catch|class|struct|union|enum|namespace)\b.*\{?$/.test(trimmed) &&
        !/\b(public|private|protected|static|const|virtual|override|final|explicit|inline)\b.*[^;{]$/.test(trimmed);

      if (needsSemicolon) {
        fixes.push(`Added missing semicolon at line ${idx + 1}`);
        return line + ';';
      }
      return line;
    });
    fixedCode = processedLines.join('\n');

    // === STRING QUOTE FIXES ===
    const quoteLines = fixedCode.split('\n').map((line, idx) => {
      const doubleQuotes = (line.match(/"/g) || []).length;
      if (doubleQuotes % 2 === 1 && !line.trim().startsWith('//')) {
        fixes.push(`Fixed unclosed string at line ${idx + 1}`);
        return line + '"';
      }
      return line;
    });
    fixedCode = quoteLines.join('\n');

    // === STD:: NAMESPACE FIXES ===
    // Add std:: to common functions if missing
    const stdFunctions = ['cout', 'cin', 'endl', 'string', 'vector', 'map', 'set', 'array', 'queue', 'stack', 'priority_queue'];
    stdFunctions.forEach(func => {
      const regex = new RegExp(`\\b(?<!std::)${func}\\b(?!::)`, 'g');
      if (regex.test(fixedCode) && !fixedCode.includes(`using namespace std`)) {
        fixedCode = fixedCode.replace(regex, `std::${func}`);
        fixes.push(`Added std:: namespace to ${func}`);
      }
    });

    // === MEMORY MANAGEMENT FIXES ===
    // Add delete for every new
    const newCount = (fixedCode.match(/\bnew\s+/g) || []).length;
    const deleteCount = (fixedCode.match(/\bdelete\b/g) || []).length;
    if (newCount > deleteCount) {
      fixes.push(`Warning: ${newCount - deleteCount} new operator(s) without matching delete`);
    }

    // === NULL POINTER FIXES ===
    // Add nullptr checks
    fixedCode = fixedCode.replace(/(\w+)\->\w+/g, (match, ptr) => {
      if (!fixedCode.includes(`${ptr} != nullptr`)) {
        fixes.push(`Added nullptr check recommendation for ${ptr}->`);
      }
      return match;
    });

    // === MAIN FUNCTION FIX ===
    if (fixedCode.includes('int main') && !/int\s+main\s*\([^)]*\)/.test(fixedCode)) {
      fixedCode = fixedCode.replace(/int\s+main\s*\(\s*\)/, 'int main(int argc, char* argv[])');
      fixes.push('Fixed main function signature');
    }

    // === AUTO-ADD MISSING HEADERS/LIBRARIES ===
    const requiredHeaders = [];

    // Essential headers for basic operations
    if (/\bstd::(cout|cin|cerr|clog|endl|ends|flush)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<iostream>`)) {
        requiredHeaders.push('#include <iostream>');
        fixes.push('Added missing header: <iostream>');
      }
    }

    if (/\bstd::(string|wstring|basic_string|u16string|u32string)/.test(fixedCode) ||
        /std::string\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<string>`)) {
        requiredHeaders.push('#include <string>');
        fixes.push('Added missing header: <string>');
      }
    }

    // Container headers
    if (/\bstd::(vector|array)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<vector>`)) {
        requiredHeaders.push('#include <vector>');
        fixes.push('Added missing header: <vector>');
      }
    }

    if (/\bstd::(map|multimap)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<map>`)) {
        requiredHeaders.push('#include <map>');
        fixes.push('Added missing header: <map>');
      }
    }

    if (/\bstd::(set|multiset)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<set>`)) {
        requiredHeaders.push('#include <set>');
        fixes.push('Added missing header: <set>');
      }
    }

    if (/\bstd::(unordered_map|unordered_multimap)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<unordered_map>`)) {
        requiredHeaders.push('#include <unordered_map>');
        fixes.push('Added missing header: <unordered_map>');
      }
    }

    if (/\bstd::(unordered_set|unordered_multiset)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<unordered_set>`)) {
        requiredHeaders.push('#include <unordered_set>');
        fixes.push('Added missing header: <unordered_set>');
      }
    }

    if (/\bstd::(list|forward_list)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<list>`)) {
        requiredHeaders.push('#include <list>');
        fixes.push('Added missing header: <list>');
      }
    }

    if (/\bstd::(deque)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<deque>`)) {
        requiredHeaders.push('#include <deque>');
        fixes.push('Added missing header: <deque>');
      }
    }

    if (/\bstd::(queue|priority_queue)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<queue>`)) {
        requiredHeaders.push('#include <queue>');
        fixes.push('Added missing header: <queue>');
      }
    }

    if (/\bstd::(stack)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<stack>`)) {
        requiredHeaders.push('#include <stack>');
        fixes.push('Added missing header: <stack>');
      }
    }

    // Algorithm and utility headers
    if (/\bstd::(sort|find|binary_search|lower_bound|upper_bound|min|max|min_element|max_element|swap|reverse|rotate|fill|generate|count|count_if)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<algorithm>`)) {
        requiredHeaders.push('#include <algorithm>');
        fixes.push('Added missing header: <algorithm>');
      }
    }

    if (/\bstd::(memset|memcpy|memmove|memcmp|strcpy|strncpy|strcat|strlen|strcmp|strchr|strstr)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<cstring>`)) {
        requiredHeaders.push('#include <cstring>');
        fixes.push('Added missing header: <cstring>');
      }
    }

    if (/\bstd::(malloc|calloc|realloc|free|exit|abort|atexit|system|getenv|qsort|bsearch)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<cstdlib>`)) {
        requiredHeaders.push('#include <cstdlib>');
        fixes.push('Added missing header: <cstdlib>');
      }
    }

    if (/\bstd::(time|clock|difftime|mktime|time_t|clock_t|tm|asctime|ctime|strftime)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<ctime>`)) {
        requiredHeaders.push('#include <ctime>');
        fixes.push('Added missing header: <ctime>');
      }
    }

    if (/\bstd::(sqrt|pow|sin|cos|tan|log|exp|abs|fabs|ceil|floor|round|fmod|atan|atan2|asin|acos|sinh|cosh|tanh|log10|exp2|expm1|log1p|log2|logb|cbrt|hypot|erf|erfc|tgamma|lgamma|trunc|nearbyint|remainder|remquo|copysign|nan|nextafter|nexttoward|fdim|fmax|fmin|fma)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<cmath>`)) {
        requiredHeaders.push('#include <cmath>');
        fixes.push('Added missing header: <cmath>');
      }
    }

    if (/\bstd::(rand|srand)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<cstdlib>`)) {
        requiredHeaders.push('#include <cstdlib>');
        fixes.push('Added missing header: <cstdlib> (for rand/srand)');
      }
    }

    // File I/O headers
    if (/\bstd::(ifstream|ofstream|fstream|filebuf)/.test(fixedCode) ||
        /\b(ifstream|ofstream|fstream)\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<fstream>`)) {
        requiredHeaders.push('#include <fstream>');
        fixes.push('Added missing header: <fstream>');
      }
    }

    if (/\bstd::(istringstream|ostringstream|stringstream|stringstream)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<sstream>`)) {
        requiredHeaders.push('#include <sstream>');
        fixes.push('Added missing header: <sstream>');
      }
    }

    // Exception handling
    if (/\b(std::)?(exception|runtime_error|logic_error|invalid_argument|out_of_range|length_error|bad_alloc|bad_cast|bad_typeid|bad_exception)\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<exception>`) && !fixedCode.includes(String.raw`<stdexcept>`)) {
        requiredHeaders.push('#include <exception>');
        fixes.push('Added missing header: <exception>');
      }
    }

    // Threading (C++11 and later)
    if (/\bstd::(thread|mutex|lock_guard|unique_lock|condition_variable|async|future|promise|packaged_task)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<thread>`)) {
        requiredHeaders.push('#include <thread>');
        fixes.push('Added missing header: <thread>');
      }
      if (/\bstd::mutex\b/.test(fixedCode) && !fixedCode.includes(String.raw`<mutex>`)) {
        requiredHeaders.push('#include <mutex>');
        fixes.push('Added missing header: <mutex>');
      }
    }

    // Regular expressions (C++11)
    if (/\bstd::(regex|smatch|cmatch|regex_search|regex_match|regex_replace|regex_iterator)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<regex>`)) {
        requiredHeaders.push('#include <regex>');
        fixes.push('Added missing header: <regex>');
      }
    }

    // Smart pointers (C++11)
    if (/\bstd::(unique_ptr|shared_ptr|weak_ptr|make_unique|make_shared)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<memory>`)) {
        requiredHeaders.push('#include <memory>');
        fixes.push('Added missing header: <memory>');
      }
    }

    // Functional and lambdas
    if (/\bstd::(function|bind|placeholder|ref|cref|mem_fn|invoke)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<functional>`)) {
        requiredHeaders.push('#include <functional>');
        fixes.push('Added missing header: <functional>');
      }
    }

    // Type traits and utilities
    if (/\bstd::(move|forward|swap|exchange|declval|decltype|enable_if|is_same|is_base_of|is_convertible|remove_reference|add_lvalue_reference|add_rvalue_reference|remove_const|remove_volatile|remove_cv|add_const|add_volatile|integral_constant|true_type|false_type|conditional|common_type|underlying_type|result_of)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<utility>`)) {
        requiredHeaders.push('#include <utility>');
        fixes.push('Added missing header: <utility>');
      }
      if (!fixedCode.includes(String.raw`<type_traits>`)) {
        requiredHeaders.push('#include <type_traits>');
        fixes.push('Added missing header: <type_traits>');
      }
    }

    // Numeric limits
    if (/\bstd::numeric_limits\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<limits>`)) {
        requiredHeaders.push('#include <limits>');
        fixes.push('Added missing header: <limits>');
      }
    }

    // Iterator utilities
    if (/\bstd::(iterator|iterator_traits|reverse_iterator|back_insert_iterator|front_insert_iterator|insert_iterator|istream_iterator|ostream_iterator|istreambuf_iterator|ostreambuf_iterator|advance|distance|next|prev|begin|end|cbegin|cend|rbegin|rend|crbegin|crend)/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<iterator>`)) {
        requiredHeaders.push('#include <iterator>');
        fixes.push('Added missing header: <iterator>');
      }
    }

    // Add all required headers at the top (after existing includes or at the very top)
    if (requiredHeaders.length > 0) {
      const lines = fixedCode.split('\n');
      let insertIndex = 0;

      // Find last #include
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].match(/^\s*#include\s+[<"]/)) {
          insertIndex = i + 1;
        }
      }

      // Insert new headers
      lines.splice(insertIndex, 0, ...requiredHeaders);
      fixedCode = lines.join('\n');
    }

    return categorizeFixes(fixedCode, fixes);
  };

  // C specific fixes - COMPREHENSIVE
  const fixCCode = (code, fixes) => {
    let fixedCode = code;

    // === SPELLING & KEYWORD FIXES ===
    const keywordTypos = {
      'iclude': 'include', 'incldue': 'include', 'inlcude': 'include',
      'dfine': 'define', 'deifne': 'define', 'defien': 'define',
      'itn': 'int', 'nti': 'int', 'it ': 'int ',
      'chr': 'char', 'charr': 'char',
      'flaot': 'float', 'folat': 'float',
      'duble': 'double', 'doubel': 'double',
      'reutrn': 'return', 'retrun': 'return', 'retunr': 'return',
      'sturct': 'struct', 'strcut': 'struct',
      'tyepdef': 'typedef', 'typdefe': 'typedef', 'tyedef': 'typedef',
      'si zeof': 'sizeof', 'siezof': 'sizeof', 'sinzeof': 'sizeof',
      'mualloc': 'malloc', 'maloc': 'malloc', 'mallco': 'malloc',
      'caalloc': 'calloc', 'caloc': 'calloc',
      'ralloc': 'realloc', 'realoc': 'realloc',
      'feee': 'free', 'fre': 'free',
      'pritnf': 'printf', 'prinft': 'printf', 'pirntf': 'printf',
      'scnaf': 'scanf', 'scafn': 'scanf', 'scanff': 'scanf',
      'fprinft': 'fprintf', 'fprntif': 'fprintf',
      'fscnaf': 'fscanf', 'fscafn': 'fscanf',
      'spritnf': 'sprintf', 'sprinft': 'sprintf',
      'sscnaf': 'sscanf', 'sscfnaf': 'sscanf',
      'getcahr': 'getchar', 'getchr': 'getchar',
      'putcahr': 'putchar', 'putchr': 'putchar',
      'strcpy_': 'strcpy', 'strcp': 'strcpy', 'strcyp': 'strcpy',
      'strcat_': 'strcat', 'strct': 'strcat', 'strcatt': 'strcat',
      'strlen_': 'strlen', 'strln': 'strlen', 'strle': 'strlen',
      'strcmp_': 'strcmp', 'strcm': 'strcmp', 'strcpm': 'strcmp',
      'memset_': 'memset', 'memste': 'memset',
      'memcpy_': 'memcpy', 'memcp': 'memcpy', 'mempcy': 'memcpy',
      'memmove_': 'memmove', 'memmov': 'memmove',
      'fopne': 'fopen', 'fopne': 'fopen',
      'fcloase': 'fclose', 'fcloes': 'fclose',
      'freade': 'fread', 'ferad': 'fread',
      'fwitre': 'fwrite', 'fwrtei': 'fwrite',
      'fgetc_': 'fgetc', 'fget': 'fgetc',
      'fputc_': 'fputc', 'fput': 'fputc',
      'fgets_': 'fgets', 'fget': 'fgets',
      'fputs_': 'fputs', 'fput': 'fputs',
      'swtich': 'switch', 'swicth': 'switch',
      'csae': 'case', 'caes': 'case',
      'defautl': 'default', 'defualt': 'default',
      'breka': 'break', 'breka;': 'break;',
      'conitnue': 'continue', 'cntinue': 'continue',
      'vodi': 'void', 'voidd': 'void'
    };

    Object.entries(keywordTypos).forEach(([typo, correct]) => {
      const regex = new RegExp(`\\b${typo}\\b`, 'gi');
      if (regex.test(fixedCode)) {
        fixedCode = fixedCode.replace(regex, correct);
        fixes.push(`Fixed spelling: '${typo}' → '${correct}'`);
      }
    });

    // === BRACKET/BRACE/PARENTHESIS BALANCE ===
    const openParens = (fixedCode.match(/\(/g) || []).length;
    const closeParens = (fixedCode.match(/\)/g) || []).length;
    const openBraces = (fixedCode.match(/\{/g) || []).length;
    const closeBraces = (fixedCode.match(/\}/g) || []).length;

    if (openParens > closeParens) {
      const diff = openParens - closeParens;
      fixedCode += ')'.repeat(diff);
      fixes.push(`Added ${diff} missing closing parenthesis${diff > 1 ? 'es' : ''}`);
    }

    if (openBraces > closeBraces) {
      const diff = openBraces - closeBraces;
      fixedCode += '\n}'.repeat(diff);
      fixes.push(`Added ${diff} missing closing brace${diff > 1 ? 's' : ''}`);
    }

    // === SEMICOLON FIXES ===
    const lines = fixedCode.split('\n');
    const processedLines = lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*') ||
          trimmed.startsWith('#')) {
        return line;
      }

      const needsSemicolon = trimmed &&
        !trimmed.endsWith(';') &&
        !trimmed.endsWith('{') &&
        !trimmed.endsWith('}') &&
        !trimmed.endsWith(',') &&
        !trimmed.endsWith('\\') &&
        !/\b(if|else|for|while|switch|do)\b.*\{?$/.test(trimmed) &&
        !/\b(typedef|struct|union|enum)\b.*[^;{]$/.test(trimmed);

      if (needsSemicolon) {
        fixes.push(`Added missing semicolon at line ${idx + 1}`);
        return line + ';';
      }
      return line;
    });
    fixedCode = processedLines.join('\n');

    // === STRING QUOTE FIXES ===
    const quoteLines = fixedCode.split('\n').map((line, idx) => {
      const doubleQuotes = (line.match(/"/g) || []).length;
      if (doubleQuotes % 2 === 1 && !line.trim().startsWith('//')) {
        fixes.push(`Fixed unclosed string at line ${idx + 1}`);
        return line + '"';
      }
      return line;
    });
    fixedCode = quoteLines.join('\n');

    // === MEMORY MANAGEMENT FIXES ===
    // Check malloc/free pairing
    const mallocCount = (fixedCode.match(/\bmalloc\s*\(/g) || []).length;
    const callocCount = (fixedCode.match(/\bcalloc\s*\(/g) || []).length;
    const reallocCount = (fixedCode.match(/\brealloc\s*\(/g) || []).length;
    const freeCount = (fixedCode.match(/\bfree\s*\(/g) || []).length;
    const totalAlloc = mallocCount + callocCount + reallocCount;

    if (totalAlloc > freeCount) {
      fixes.push(`Warning: ${totalAlloc - freeCount} allocation(s) without matching free()`);
    }

    // === NULL POINTER FIXES ===
    // Add NULL checks after malloc
    fixedCode = fixedCode.replace(/(\w+)\s*=\s*malloc\s*\(/g, (match, varName) => {
      if (!fixedCode.includes(`${varName} == NULL`)) {
        fixes.push(`Added NULL check recommendation for ${varName} after malloc`);
      }
      return match;
    });

    // === BUFFER OVERFLOW PREVENTION ===
    // Warn about unsafe string functions
    if (fixedCode.includes('strcpy(') && !fixedCode.includes('strncpy(')) {
      fixes.push('Warning: Using strcpy() - consider strncpy() for safety');
    }
    if (fixedCode.includes('strcat(') && !fixedCode.includes('strncat(')) {
      fixes.push('Warning: Using strcat() - consider strncat() for safety');
    }
    if (fixedCode.includes('gets(')) {
      fixedCode = fixedCode.replace(/\bgets\s*\(/g, 'fgets(');
      fixes.push('Fixed: gets() → fgets() (security)');
    }

    // === RETURN STATEMENT FIXES ===
    if (fixedCode.includes('int main') && !/int\s+main.*return\s+0/.test(fixedCode)) {
      // Find main function and add return
      const mainPattern = /(int\s+main\s*\([^)]*\)\s*\{[^}]*)(\n\})/;
      if (mainPattern.test(fixedCode) && !fixedCode.includes('return 0') && !fixedCode.includes('return 1')) {
        fixedCode = fixedCode.replace(mainPattern, '$1\n    return 0;\n}');
        fixes.push('Added return 0 to main function');
      }
    }

    // === FORMAT STRING FIXES ===
    // Check printf format strings
    const printfMatches = fixedCode.match(/printf\s*\(\s*"([^"]*)"/g) || [];
    printfMatches.forEach((match, idx) => {
      const formatStr = match.match(/"([^"]*)"/)[1];
      const formatSpecifiers = (formatStr.match(/%[dfsucxpg]/g) || []).length;
      // This is a basic check - real format string validation is complex
      if (formatSpecifiers > 0 && !fixedCode.includes('// Check format string')) {
        // Just log recommendation
      }
    });

    // === AUTO-ADD MISSING HEADERS/LIBRARIES ===
    const requiredHeaders = [];

    // Essential standard library headers
    if (/\bprintf\(|\bscanf\(|\bfprintf\(|\bfscanf\(|\bsprintf\(|\bsscanf\(|\bputs\(|\bgets\(|\bputchar\(|\bgetchar\(|\bperror\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<stdio.h>`) && !fixedCode.includes('"stdio.h"')) {
        requiredHeaders.push('#include <stdio.h>');
        fixes.push('Added missing header: <stdio.h>');
      }
    }

    if (/\bmalloc\(|\bcalloc\(|\brealloc\(|\bfree\(|\bexit\(|\babs\(|\blabs\(|\brand\(|\bsrand\(|\batof\(|\batoi\(|\batol\(|\bstrtod\(|\bstrtol\(|\bstrtoul\(|\bbsearch\(|\bqsort\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<stdlib.h>`) && !fixedCode.includes('"stdlib.h"')) {
        requiredHeaders.push('#include <stdlib.h>');
        fixes.push('Added missing header: <stdlib.h>');
      }
    }

    if (/\bstrlen\(|\bstrcpy\(|\bstrncpy\(|\bstrcat\(|\bstrncat\(|\bstrcmp\(|\bstrncmp\(|\bstrchr\(|\bstrrchr\(|\bstrstr\(|\bstrtok\(|\bstrerror\(|\bmemset\(|\bmemcpy\(|\bmemmove\(|\bmemcmp\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<string.h>`) && !fixedCode.includes('"string.h"')) {
        requiredHeaders.push('#include <string.h>');
        fixes.push('Added missing header: <string.h>');
      }
    }

    if (/\bsqrt\(|\bpow\(|\bsin\(|\bcos\(|\btan\(|\blog\(|\bexp\(|\babs\(|\bfabs\(|\bceil\(|\bfloor\(|\bround\(|\bfmod\(|\batan\(|\batan2\(|\basin\(|\bacos\(|\bsinh\(|\bcosh\(|\btanh\(|\blog10\(|\bexp2\(|\bexpm1\(|\blog1p\(|\blog2\(|\blogb\(|\bcbrt\(|\bhypot\(|\berf\(|\berfc\(|\btgamma\(|\blgamma\(|\btrunc\(|\bnearbyint\(|\bremainder\(|\bremquo\(|\bcopysign\(|\bnan\(|\bnextafter\(|\bnexttoward\(|\bfdim\(|\bfmax\(|\bfmin\(|\bfma\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<math.h>`) && !fixedCode.includes('"math.h"')) {
        requiredHeaders.push('#include <math.h>');
        fixes.push('Added missing header: <math.h>');
      }
    }

    if (/\btime\(|\bclock\(|\bdifftime\(|\bmktime\(|\btime_t\b|\bclock_t\b|\btm\b|\basctime\(|\bctime\(|\bstrftime\(|\bgmtime\(|\blocaltime\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<time.h>`) && !fixedCode.includes('"time.h"')) {
        requiredHeaders.push('#include <time.h>');
        fixes.push('Added missing header: <time.h>');
      }
    }

    if (/\bFILE\b|\bfopen\(|\bfreopen\(|\bfflush\(|\bfclose\(|\bremove\(|\brename\(|\btmpfile\(|\btmpnam\(|\bsetvbuf\(|\bsetbuf\(|\bfprintf\(|\bfscanf\(|\bsnprintf\(|\bfgets\(|\bfputs\(|\bgetc\(|\bputc\(|\bgetchar\(|\bputchar\(|\bungetc\(|\bfread\(|\bfwrite\(|\bfgetpos\(|\bfseek\(|\bfsetpos\(|\bftell\(|\brewind\(|\bclearerr\(|\bfeof\(|\bferror\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<stdio.h>`) && !fixedCode.includes('"stdio.h"')) {
        requiredHeaders.push('#include <stdio.h>');
        fixes.push('Added missing header: <stdio.h> (for file I/O)');
      }
    }

    if (/\bassert\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<assert.h>`) && !fixedCode.includes('"assert.h"')) {
        requiredHeaders.push('#include <assert.h>');
        fixes.push('Added missing header: <assert.h>');
      }
    }

    if (/\bctype.h\b|\bisalpha\(|\bisdigit\(|\bisalnum\(|\bisspace\(|\bisupper\(|\bislower\(|\bisprint\(|\bisgraph\(|\biscntrl\(|\bispunct\(|\bisxdigit\(|\btoupper\(|\btolower\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<ctype.h>`) && !fixedCode.includes('"ctype.h"')) {
        requiredHeaders.push('#include <ctype.h>');
        fixes.push('Added missing header: <ctype.h>');
      }
    }

    if (/\berrno\b|\berrno.h\b|\bEDOM\b|\bEILSEQ\b|\bERANGE\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<errno.h>`) && !fixedCode.includes('"errno.h"')) {
        requiredHeaders.push('#include <errno.h>');
        fixes.push('Added missing header: <errno.h>');
      }
    }

    if (/\bfloat.h\b|\bFLT_MIN\b|\bFLT_MAX\b|\bDBL_MIN\b|\bDBL_MAX\b|\bFLT_EPSILON\b|\bDBL_EPSILON\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<float.h>`) && !fixedCode.includes('"float.h"')) {
        requiredHeaders.push('#include <float.h>');
        fixes.push('Added missing header: <float.h>');
      }
    }

    if (/\blimits.h\b|\bCHAR_MIN\b|\bCHAR_MAX\b|\bINT_MIN\b|\bINT_MAX\b|\bUINT_MAX\b|\bLONG_MIN\b|\bLONG_MAX\b|\bSHRT_MIN\b|\bSHRT_MAX\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<limits.h>`) && !fixedCode.includes('"limits.h"')) {
        requiredHeaders.push('#include <limits.h>');
        fixes.push('Added missing header: <limits.h>');
      }
    }

    if (/\bstdbool.h\b|\bbool\b|\btrue\b|\bfalse\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<stdbool.h>`) && !fixedCode.includes('"stdbool.h"')) {
        requiredHeaders.push('#include <stdbool.h>');
        fixes.push('Added missing header: <stdbool.h>');
      }
    }

    if (/\bstddef.h\b|\bsize_t\b|\bptrdiff_t\b|\bNULL\b|\boffsetof\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<stddef.h>`) && !fixedCode.includes('"stddef.h"')) {
        requiredHeaders.push('#include <stddef.h>');
        fixes.push('Added missing header: <stddef.h>');
      }
    }

    if (/\bstdint.h\b|\bint8_t\b|\bint16_t\b|\bint32_t\b|\bint64_t\b|\buint8_t\b|\buint16_t\b|\buint32_t\b|\buint64_t\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<stdint.h>`) && !fixedCode.includes('"stdint.h"')) {
        requiredHeaders.push('#include <stdint.h>');
        fixes.push('Added missing header: <stdint.h>');
      }
    }

    if (/\bstdarg.h\b|\bva_list\b|\bva_start\(|\bva_arg\(|\bva_end\(|\bvsprintf\(|\bvsnprintf\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<stdarg.h>`) && !fixedCode.includes('"stdarg.h"')) {
        requiredHeaders.push('#include <stdarg.h>');
        fixes.push('Added missing header: <stdarg.h>');
      }
    }

    if (/\blocale.h\b|\bsetlocale\(|\blocaleconv\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<locale.h>`) && !fixedCode.includes('"locale.h"')) {
        requiredHeaders.push('#include <locale.h>');
        fixes.push('Added missing header: <locale.h>');
      }
    }

    if (/\bsetjmp.h\b|\bjmp_buf\b|\bsetjmp\(|\blongjmp\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<setjmp.h>`) && !fixedCode.includes('"setjmp.h"')) {
        requiredHeaders.push('#include <setjmp.h>');
        fixes.push('Added missing header: <setjmp.h>');
      }
    }

    if (/\bsignal.h\b|\bsignal\(|\braise\(|\bSIGINT\b|\bSIGTERM\b|\bSIGSEGV\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<signal.h>`) && !fixedCode.includes('"signal.h"')) {
        requiredHeaders.push('#include <signal.h>');
        fixes.push('Added missing header: <signal.h>');
      }
    }

    if (/\bwchar.h\b|\bwchar_t\b|\bwprintf\(|\bwscanf\(|\bfgetwc\(|\bfputwc\(|\bfgetws\(|\bfputws\(|\bgetwchar\(|\bputwchar\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<wchar.h>`) && !fixedCode.includes('"wchar.h"')) {
        requiredHeaders.push('#include <wchar.h>');
        fixes.push('Added missing header: <wchar.h>');
      }
    }

    if (/\bwctype.h\b|\biswalpha\(|\biswdigit\(|\btowupper\(|\btowlower\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<wctype.h>`) && !fixedCode.includes('"wctype.h"')) {
        requiredHeaders.push('#include <wctype.h>');
        fixes.push('Added missing header: <wctype.h>');
      }
    }

    // POSIX headers (for Unix/Linux systems)
    if (/\bunistd.h\b|\bfork\(|\bexec\(|\bwait\(|\bgetpid\(|\bsleep\(|\busleep\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<unistd.h>`) && !fixedCode.includes('"unistd.h"')) {
        requiredHeaders.push('#include <unistd.h>');
        fixes.push('Added missing header: <unistd.h>');
      }
    }

    if (/\bpthread.h\b|\bpthread_create\(|\bpthread_join\(|\bpthread_mutex_init\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<pthread.h>`) && !fixedCode.includes('"pthread.h"')) {
        requiredHeaders.push('#include <pthread.h>');
        fixes.push('Added missing header: <pthread.h>');
      }
    }

    if (/\bsys\/types.h\b|\bsys\/stat.h\b|\bstat\(|\bfstat\(|\blstat\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<sys/types.h>`)) {
        requiredHeaders.push('#include <sys/types.h>');
        fixes.push('Added missing header: <sys/types.h>');
      }
      if (!fixedCode.includes(String.raw`<sys/stat.h>`)) {
        requiredHeaders.push('#include <sys/stat.h>');
        fixes.push('Added missing header: <sys/stat.h>');
      }
    }

    if (/\bfcntl.h\b|\bopen\(|\bfcntl\(|\bcreat\(|\bO_RDONLY\b|\bO_WRONLY\b|\bO_RDWR\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<fcntl.h>`) && !fixedCode.includes('"fcntl.h"')) {
        requiredHeaders.push('#include <fcntl.h>');
        fixes.push('Added missing header: <fcntl.h>');
      }
    }

    if (/\bdirent.h\b|\bDIR\b|\bdirent\b|\bopendir\(|\breaddir\(|\bclosedir\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<dirent.h>`) && !fixedCode.includes('"dirent.h"')) {
        requiredHeaders.push('#include <dirent.h>');
        fixes.push('Added missing header: <dirent.h>');
      }
    }

    // Network headers
    if (/\bsocket.h\b|\bsys\/socket.h\b|\bsocket\(|\bbind\(|\blisten\(|\baccept\(|\bconnect\(|\bsend\(|\brecv\(|\bsetsockopt\(|\bgetsockopt\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<sys/socket.h>`)) {
        requiredHeaders.push('#include <sys/socket.h>');
        fixes.push('Added missing header: <sys/socket.h>');
      }
    }

    if (/\bnetinet\/in.h\b|\bsockaddr_in\b|\bin_addr\b|\bhtons\(|\bhtonl\(|\bntohs\(|\bntohl\(|\binet_addr\(|\binet_ntoa\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<netinet/in.h>`)) {
        requiredHeaders.push('#include <netinet/in.h>');
        fixes.push('Added missing header: <netinet/in.h>');
      }
    }

    if (/\barpa\/inet.h\b|\binet_pton\(|\binet_ntop\(|\binet_aton\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<arpa/inet.h>`)) {
        requiredHeaders.push('#include <arpa/inet.h>');
        fixes.push('Added missing header: <arpa/inet.h>');
      }
    }

    if (/\bnetdb.h\b|\bgethostbyname\(|\bgethostbyaddr\(|\bgetaddrinfo\(|\bfreeaddrinfo\(|\bgetnameinfo\(/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<netdb.h>`)) {
        requiredHeaders.push('#include <netdb.h>');
        fixes.push('Added missing header: <netdb.h>');
      }
    }

    if (/\bselect\(|\bFD_SET\(|\bFD_ISSET\(|\bFD_ZERO\(|\bfd_set\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<sys/select.h>`)) {
        requiredHeaders.push('#include <sys/select.h>');
        fixes.push('Added missing header: <sys/select.h>');
      }
    }

    if (/\bpoll\(|\bpollfd\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<poll.h>`)) {
        requiredHeaders.push('#include <poll.h>');
        fixes.push('Added missing header: <poll.h>');
      }
    }

    if (/\bepoll_create\(|\bepoll_ctl\(|\bepoll_wait\(|\bepoll_event\b/.test(fixedCode)) {
      if (!fixedCode.includes(String.raw`<sys/epoll.h>`)) {
        requiredHeaders.push('#include <sys/epoll.h>');
        fixes.push('Added missing header: <sys/epoll.h>');
      }
    }

    // Add all required headers at the top (after existing includes or at the very top)
    if (requiredHeaders.length > 0) {
      const lines = fixedCode.split('\n');
      let insertIndex = 0;

      // Find last #include
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].match(/^\s*#include\s+[<"]/)) {
          insertIndex = i + 1;
        }
      }

      // Insert new headers
      lines.splice(insertIndex, 0, ...requiredHeaders);
      fixedCode = lines.join('\n');
    }

    return categorizeFixes(fixedCode, fixes);
  };

  // Generic code fixes
  const fixGenericCode = (code, fixes) => {
    let fixedCode = code;

    // Basic formatting fixes
    fixedCode = fixedCode.replace(/\t/g, '    '); // Convert tabs to spaces
    fixedCode = fixedCode.replace(/[ \t]+$/gm, ''); // Remove trailing whitespace

    if (code !== fixedCode) {
      fixes.push('Fixed formatting issues');
    }

    return categorizeFixes(fixedCode, fixes);
  };

  // Categorize and return fixes
  const categorizeFixes = (fixedCode, fixes) => {
    const syntaxErrors = fixes.filter(f =>
      f.includes('semicolon') || f.includes('trailing') || f.includes('parentheses') ||
      f.includes('colon') || f.includes('indentation')
    );
    const logicalErrors = fixes.filter(f =>
      f.includes('validation') || f.includes('return') || f.includes('error handling') ||
      f.includes('access modifier')
    );
    const performanceErrors = fixes.filter(f =>
      f.includes('namespace') || f.includes('formatting') || f.includes('print') ||
      f.includes('Converted')
    );

    return {
      fixedCode,
      fixes,
      errorSummary: {
        total: fixes.length,
        syntax: syntaxErrors.length,
        logical: logicalErrors.length,
        performance: performanceErrors.length
      }
    };
  };

  const handleFixBugs = async () => {
    setIsFixing(true);
    setOutputCode('');
    setErrorSummary(null);
    setLogs([]);

    // Detect language with pattern recognition
    addLog(`Detecting programming language...`, 'system');
    await new Promise(resolve => setTimeout(resolve, 600));

    const lang = detectLanguage(inputCode);
    setDetectedLanguage(lang);

    // Handle unknown language detection
    if (lang === 'Unknown') {
      addLog('⚠ Unable to detect language automatically', 'error');
      addLog('Please select a language from the dropdown manually', 'info');
      setIsFixing(false);
      return;
    }

    addLog(`Detected: ${lang}`, 'success');

    // Send to backend API
    addLog(`Sending ${lang} code to backend...`, 'system');
    
    // Declare variables outside try-catch to ensure they're accessible
    let fixedCode, fixes, summary;
    
    try {
      const response = await apiService.fixCode(inputCode, getLanguageId(lang));
      
      if (response.success) {
        const data = response.data;
        fixedCode = data.fixedCode;
        
        if (data.issues) {
          fixes = data.issues.map(i => i.fix || i.description || (typeof i === 'string' ? i : 'Fixed an issue'));
          summary = {
            total: data.issues.length,
            syntax: data.issues.filter(i => i.type === 'syntax').length,
            logical: data.issues.filter(i => i.type === 'logic' || i.type === 'runtime').length,
            performance: data.issues.filter(i => i.type === 'performance' || i.type === 'security').length
          };
        } else {
          fixes = data.fixes || [];
          summary = data.errorSummary || { total: fixes.length, syntax: 0, logical: 0, performance: 0 };
        }
        
        addLog('Code analysis completed successfully', 'success');
        
        // Log each fix
        fixes.forEach(fix => {
          addLog(`✓ ${fix}`, 'success');
        });
        
        // Set the results
        setOutputCode(fixedCode);
        setErrorSummary(summary);
        
        addLog('Code optimization completed', 'info');
        
      } else {
        throw new Error('API returned failure response');
      }
      
    } catch (error) {
      addLog(`❌ API Error: ${error.message}`, 'error');
      addLog('Backend is unreachable or Gemini API failed. Please check your connection.', 'error');
      
      setOutputCode(`// Error: Failed to fix code using AI.\n// Reason: ${error.message}\n// Please ensure you have an active internet connection and the Gemini API is accessible.`);
      setErrorSummary({ total: 1, syntax: 0, logical: 0, performance: 0 });
    }

    setIsFixing(false);

    // Log activity
    if (fixes) {
      addActivity('bugfix', `Fixed ${lang} code`, 'success', `${fixes.length} issues resolved`);
    } else {
      addActivity('bugfix', `Failed to fix ${lang} code`, 'error', 'Operation failed');
    }
  };

  const getLineNumbers = (code) => {
    return code.split('\n').map((_, index) => index + 1).join('\n');
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(outputCode);
    addLog('Copied fixed code to clipboard', 'success');
  };

  // Get file extension based on language
  const getFileExtension = (lang) => {
    const extMap = {
      'JavaScript': '.js',
      'TypeScript': '.ts',
      'Python': '.py',
      'Java': '.java',
      'C++': '.cpp',
      'C': '.c'
    };
    return extMap[lang] || '.txt';
  };

  const downloadCode = () => {
    const lang = detectedLanguage || 'JavaScript';
    const ext = getFileExtension(lang);
    const blob = new Blob([outputCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fixed-code-${Date.now()}${ext}`;
    a.click();
    addLog(`Downloaded ${lang} code`, 'success');
  };

  return (
    <div className="bugfix-container">
      {/* Sidebar - Same as Dashboard */}
      <aside className={`dashboard-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="logo-icon material-icons">bolt</span>
            {!sidebarCollapsed && <span className="logo-text">Engineer AI</span>}
          </div>
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            <span className="material-icons">
              {sidebarCollapsed ? 'chevron_right' : 'chevron_left'}
            </span>
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar-nav-item ${item.id === 'bug-fix' ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
              title={sidebarCollapsed ? item.label : ''}
            >
              <span className="nav-icon material-icons">{item.icon}</span>
              {!sidebarCollapsed && <span className="nav-label">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {!sidebarCollapsed && (
            <div className="usage-stats">
              <div className="usage-label">API Usage</div>
              <div className="usage-bar">
                <div className="usage-fill" style={{ width: '72%' }}></div>
              </div>
              <div className="usage-text">72% of 10,000 calls</div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="bugfix-main">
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
                placeholder="Search projects, code, or documentation..."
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

        {/* Page Content */}
        <div className="bugfix-content">
          {/* Page Header */}
          <div className="page-header">
            <div>
              <h1 className="page-title">AI Bug Fixer</h1>
              <p className="page-subtitle">Automatically detect and fix bugs in any programming language</p>
            </div>
          </div>

          {/* Action Bar */}
          <div className="action-bar">
            <div className="language-selector">
              <span className="selector-label">Language:</span>
              <div className="custom-select">
                <span className="material-icons">code</span>
                <select 
                  value={selectedLanguage} 
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  disabled={isFixing}
                >
                  {languages.map(lang => (
                    <option key={lang.id} value={lang.id}>{lang.label}</option>
                  ))}
                </select>
                <span className="material-icons">expand_more</span>
              </div>
              {detectedLanguage && selectedLanguage === 'auto' && (
                <span className={`detected-badge ${detectedLanguage === 'Unknown' ? 'warning' : ''}`}>
                  <span className="material-icons">
                    {detectedLanguage === 'Unknown' ? 'warning' : 'check_circle'}
                  </span>
                  {detectedLanguage === 'Unknown' ? 'Auto-detect failed' : `Detected: ${detectedLanguage}`}
                </span>
              )}
            </div>

            <div className="action-buttons">
              <button 
                className="btn-primary fix-btn"
                onClick={handleFixBugs}
                disabled={isFixing || !inputCode.trim()}
              >
                {isFixing ? (
                  <>
                    <div className="btn-spinner"></div>
                    <span>Fixing...</span>
                  </>
                ) : (
                  <>
                    <span className="material-icons">bug_report</span>
                    <span>Fix Bugs</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Editors Grid */}
          <div className="editors-grid">
            {/* Input Editor */}
            <div className="editor-card input-editor">
              <div className="editor-header">
                <div className="editor-title">
                  <span className="material-icons">edit</span>
                  <span>Input Code</span>
                </div>
                <div className="editor-actions">
                  <button className="editor-btn" title="Clear" onClick={() => setInputCode('')}>
                    <span className="material-icons">delete</span>
                  </button>
                </div>
              </div>
              <div className="editor-body">
                <div className="line-numbers-panel">
                  {getLineNumbers(inputCode)}
                </div>
                <textarea
                  className="code-textarea"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="// Paste your buggy code here..."
                  spellCheck={false}
                />
              </div>
            </div>

            {/* Output Editor */}
            <div className="editor-card output-editor">
              <div className="editor-header">
                <div className="editor-title">
                  <span className="material-icons">check_circle</span>
                  <span>Fixed Code</span>
                </div>
                <div className="editor-actions">
                  <button 
                    className="editor-btn" 
                    title="Copy"
                    onClick={copyToClipboard}
                    disabled={!outputCode}
                  >
                    <span className="material-icons">content_copy</span>
                  </button>
                  <button 
                    className="editor-btn" 
                    title="Download"
                    onClick={downloadCode}
                    disabled={!outputCode}
                  >
                    <span className="material-icons">download</span>
                  </button>
                  <button 
                    className={`editor-btn ${showDiff ? 'active' : ''}`}
                    title="Show Diff"
                    onClick={() => setShowDiff(!showDiff)}
                    disabled={!outputCode || outputCode === inputCode}
                  >
                    <span className="material-icons">difference</span>
                  </button>
                </div>
              </div>
              <div className="editor-body">
                {isTyping ? (
                  <div className="typing-container">
                    <span className="typing-prompt">$</span>
                    <span className="typing-text">{currentLog}</span>
                    <span className="typing-cursor">|</span>
                  </div>
                ) : outputCode ? (
                  <pre className="code-output">
                    <code>{outputCode}</code>
                  </pre>
                ) : (
                  <div className="output-placeholder">
                    <span className="material-icons">code</span>
                    <span>Fixed code will appear here...</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Results Grid */}
          <div className="results-grid">
            {/* Error Summary */}
            {errorSummary && (
              <div className="result-card error-summary">
                <div className="card-header">
                  <h3>
                    <span className="material-icons">assessment</span>
                    Error Summary
                  </h3>
                </div>
                <div className="summary-stats">
                  <div className="summary-item total">
                    <span className="summary-value">{errorSummary.total}</span>
                    <span className="summary-label">Total Issues</span>
                  </div>
                  <div className="summary-item syntax">
                    <span className="summary-value">{errorSummary.syntax}</span>
                    <span className="summary-label">Syntax</span>
                  </div>
                  <div className="summary-item logical">
                    <span className="summary-value">{errorSummary.logical}</span>
                    <span className="summary-label">Logical</span>
                  </div>
                  <div className="summary-item performance">
                    <span className="summary-value">{errorSummary.performance}</span>
                    <span className="summary-label">Performance</span>
                  </div>
                </div>
              </div>
            )}

            {/* Logs Panel */}
            <div className="result-card logs-panel">
              <div className="card-header">
                <h3>
                  <span className="material-icons">terminal</span>
                  Process Logs
                </h3>
              </div>
              <div className="logs-container">
                {logs.length === 0 ? (
                  <div className="logs-empty">
                    <span className="material-icons">hourglass_empty</span>
                    <span>Logs will appear here when you start fixing...</span>
                  </div>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className={`log-entry ${log.type || 'info'}`}>
                      <span className="log-timestamp">
                        {log.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                      <span className="log-icon">
                        {log.type === 'success' && <span className="material-icons">check_circle</span>}
                        {log.type === 'error' && <span className="material-icons">error</span>}
                        {log.type === 'system' && <span className="material-icons">settings</span>}
                        {log.type === 'info' && <span className="material-icons">info</span>}
                      </span>
                      <span className="log-message">{log.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BugFixing;
