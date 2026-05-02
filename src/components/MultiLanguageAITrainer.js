import React, { useState, useEffect } from 'react';
import './MultiLanguageAITrainer.css';

const MultiLanguageAITrainer = () => {
  const [supportedLanguages, setSupportedLanguages] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [trainingStatus, setTrainingStatus] = useState({});
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [trainingResults, setTrainingResults] = useState(null);

  // Load supported languages on mount
  useEffect(() => {
    loadSupportedLanguages();
  }, []);

  // Load supported languages from API
  const loadSupportedLanguages = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/multi-language-bug-fixer/supported-languages');
      const data = await response.json();
      
      if (data.success) {
        setSupportedLanguages(data.data);
        if (data.data.length > 0) {
          setSelectedLanguage(data.data[0].name);
        }
      }
    } catch (error) {
      console.error('Failed to load supported languages:', error);
    }
  };

  // Train AI model for selected language
  const trainModel = async () => {
    if (!selectedLanguage) {
      alert('Please select a language to train');
      return;
    }

    setIsTraining(true);
    setTrainingProgress(0);

    try {
      const response = await fetch(`http://localhost:5000/api/v1/multi-language-bug-fixer/train/${selectedLanguage}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          language: selectedLanguage,
          epochs: 10,
          batchSize: 32,
          learningRate: 0.001
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setTrainingResults(data.data);
        setTrainingStatus(prev => ({
          ...prev,
          [selectedLanguage]: 'completed'
        }));
      } else {
        throw new Error(data.message || 'Training failed');
      }
    } catch (error) {
      console.error('Training failed:', error);
      alert(`Training failed: ${error.message}`);
    } finally {
      setIsTraining(false);
      setTrainingProgress(100);
    }
  };

  // Generate training data for selected language
  const generateTrainingData = async () => {
    if (!selectedLanguage) {
      alert('Please select a language to generate training data');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/v1/multi-language-bug-fixer/generate-training-data/${selectedLanguage}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          language: selectedLanguage,
          size: 1000
        })
      });

      const data = await response.json();
      
      if (data.success) {
        alert(`Generated ${data.data.datasetSize} training samples for ${selectedLanguage}`);
        console.log('Training data:', data.data.sampleData);
      } else {
        throw new Error(data.message || 'Data generation failed');
      }
    } catch (error) {
      console.error('Data generation failed:', error);
      alert(`Data generation failed: ${error.message}`);
    }
  };

  // Get training status for selected language
  const getTrainingStatus = async () => {
    if (!selectedLanguage) {
      alert('Please select a language to check status');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/v1/multi-language-bug-fixer/training-status/${selectedLanguage}`);
      const data = await response.json();
      
      if (data.success) {
        setTrainingStatus(prev => ({
          ...prev,
          [selectedLanguage]: data.data.status
        }));
        setTrainingResults(data.data);
      } else {
        throw new Error(data.message || 'Status check failed');
      }
    } catch (error) {
      console.error('Status check failed:', error);
      alert(`Status check failed: ${error.message}`);
    }
  };

  return (
    <div className="multi-language-trainer">
      <div className="trainer-header">
        <h1>🤖 Multi-Language AI Bug Fixer Trainer</h1>
        <p>Train AI models to fix buggy code in C, C++, Python, JavaScript, Java, and more</p>
      </div>

      <div className="trainer-content">
        {/* Language Selection */}
        <div className="section">
          <h2>🎯 Select Language</h2>
          <div className="language-grid">
            {supportedLanguages.map(lang => (
              <div
                key={lang.name}
                className={`language-card ${selectedLanguage === lang.name ? 'selected' : ''}`}
                onClick={() => setSelectedLanguage(lang.name)}
              >
                <div className="language-icon">
                  {lang.displayName === 'C' && '🔷'}
                  {lang.displayName === 'C++' && '🔷'}
                  {lang.displayName === 'Python' && '🐍'}
                  {lang.displayName === 'JavaScript' && '⚡'}
                  {lang.displayName === 'Java' && '☕'}
                  {lang.displayName === 'TypeScript' && '📘'}
                  {lang.displayName === 'C#' && '🔷'}
                  {lang.displayName === 'PHP' && '🐘'}
                  {lang.displayName === 'Ruby' && '💎'}
                  {lang.displayName === 'Go' && '🐹'}
                  {lang.displayName === 'Rust' && '🦀'}
                  {lang.displayName === 'Swift' && '🍎'}
                  {lang.displayName === 'Kotlin' && '🎯'}
                </div>
                <div className="language-info">
                  <h3>{lang.displayName}</h3>
                  <p>{lang.name}</p>
                  <div className="language-stats">
                    <span className="stat">
                      <strong>{lang.bugTypes.length}</strong> Bug Types
                    </span>
                    <span className="stat">
                      <strong>{lang.extensions.length}</strong> Extensions
                    </span>
                    <span className="stat">
                      <strong>{lang.bestPractices.length}</strong> Best Practices
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Training Controls */}
        <div className="section">
          <h2>🚀 Training Controls</h2>
          <div className="control-panel">
            <div className="control-group">
              <button
                className="btn btn-primary"
                onClick={generateTrainingData}
                disabled={!selectedLanguage || isTraining}
              >
                📊 Generate Training Data
              </button>
              
              <button
                className="btn btn-success"
                onClick={trainModel}
                disabled={!selectedLanguage || isTraining}
              >
                🧠 Train AI Model
              </button>
              
              <button
                className="btn btn-secondary"
                onClick={getTrainingStatus}
                disabled={!selectedLanguage}
              >
                📋 Check Training Status
              </button>
            </div>

            {/* Training Progress */}
            {isTraining && (
              <div className="training-progress">
                <h3>🔄 Training in Progress...</h3>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${trainingProgress}%` }}
                  ></div>
                </div>
                <p>Training AI model for {selectedLanguage}...</p>
              </div>
            )}

            {/* Training Results */}
            {trainingResults && (
              <div className="training-results">
                <h3>✅ Training Results</h3>
                <div className="results-grid">
                  <div className="result-card">
                    <h4>📊 Model Performance</h4>
                    <div className="result-item">
                      <span className="label">Accuracy:</span>
                      <span className="value">{(trainingResults.accuracy * 100).toFixed(1)}%</span>
                    </div>
                    <div className="result-item">
                      <span className="label">Confidence:</span>
                      <span className="value">{(trainingResults.confidence * 100).toFixed(1)}%</span>
                    </div>
                    <div className="result-item">
                      <span className="label">Samples:</span>
                      <span className="value">{trainingResults.trainingSamples}</span>
                    </div>
                  </div>
                  
                  <div className="result-card">
                    <h4>🎯 Model Capabilities</h4>
                    <div className="capabilities-list">
                      {trainingResults.capabilities?.map(capability => (
                        <div key={capability} className="capability-item">
                          ✅ {capability.replace(/_/g, ' ').replace(/\b\w/g, txt => txt.charAt(0).toUpperCase() + txt.slice(1))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Training Status */}
        <div className="section">
          <h2>📈 Training Status</h2>
          <div className="status-grid">
            {supportedLanguages.map(lang => (
              <div key={lang.name} className="status-card">
                <h4>{lang.displayName}</h4>
                <div className="status-indicator">
                  {trainingStatus[lang.name] === 'completed' && '✅'}
                  {trainingStatus[lang.name] === 'training' && '🔄'}
                  {!trainingStatus[lang.name] && '⏳'}
                </div>
                <p className="status-text">
                  {trainingStatus[lang.name] || 'Not Started'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MultiLanguageAITrainer;
