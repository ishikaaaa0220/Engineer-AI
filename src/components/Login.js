import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  // Password validation
  const validatePassword = (password) => {
    if (password.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    return '';
  };

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    
    if (newPassword.length > 0) {
      const validationError = validatePassword(newPassword);
      setPasswordError(validationError);
    } else {
      setPasswordError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setPasswordError('');
    setIsLoading(true);

    // Validate password for registration
    if (isRegistering) {
      const validationError = validatePassword(password);
      if (validationError) {
        setPasswordError(validationError);
        setIsLoading(false);
        return;
      }
    }

    try {
      if (isRegistering) {
        await register(email, password);
        setError('Registration successful! Your password is now locked to this email. Use the same password for all future logins.');
        setIsRegistering(false);
        // Clear form after successful registration
        setEmail('');
        setPassword('');
      } else {
        await login(email, password);
        navigate('/home');
      }
    } catch (err) {
      // Handle different error types with specific messaging
      if (err.message.includes('No account found')) {
        setError(err.message + ' Please click "Register" to create an account.');
        // Suggest registration to user
        setTimeout(() => {
          setIsRegistering(true);
        }, 2000);
      } else if (err.message.includes('Invalid password')) {
        setError(err.message + ' Please use the exact same password you originally registered.');
      } else if (err.message.includes('already exists')) {
        setError('An account with this email already exists. Please use the same password you originally registered.');
      } else {
        setError(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    { icon: 'bug_report', label: 'Bug Fixing AI' },
    { icon: 'code', label: 'Smart Refactoring' },
    { icon: 'rocket_launch', label: 'CI/CD Automation' }
  ];

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="login-left-content">
          <div className="login-logo">
            <span className="material-icons">bolt</span>
            <span className="logo-text">Engineer AI</span>
          </div>
          
          <div className="login-hero">
            <h1 className="login-heading">
              Build faster.
              <br />
              Ship smarter.
            </h1>
            <p className="login-subtext">
              Auto-detect bugs, refactor code, and deploy with confidence.
            </p>
          </div>

          <div className="feature-pills">
            {features.map((feature, index) => (
              <div key={index} className="feature-pill">
                <span className="material-icons">{feature.icon}</span>
                <span>{feature.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="login-left-glow"></div>
        <div className="login-left-glow-2"></div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <div className="login-card-header">
            <h2 className="login-card-title">Sign in to Engineer AI</h2>
            <p className="login-card-subtitle">Developer Access</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="login-error">
                <span className="material-icons">error</span>
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <div className="input-wrapper">
                <span className="material-icons input-icon">email</span>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="developer@company.com"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <span className="material-icons input-icon">lock</span>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder="Enter your password (min 8 chars)"
                  required
                  className={passwordError ? 'error' : ''}
                />
              </div>
              {passwordError && (
                <div className="password-error">
                  <span className="material-icons">error</span>
                  {passwordError}
                </div>
              )}
              <div className="password-requirements">
                <small>Must be at least 8 characters long</small>
              </div>
            </div>

            <div className="auth-toggle">
              <button
                type="button"
                className="toggle-btn"
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setError('');
                  setPasswordError('');
                }}
              >
                {isRegistering ? 'Already have an account? Sign in' : "Don't have an account? Register"}
              </button>
            </div>

            <button
              type="submit"
              className={`login-btn ${isLoading ? 'loading' : ''}`}
              disabled={isLoading || !!passwordError}
            >
              {isLoading ? (
                <span className="spinner"></span>
              ) : (
                <>
                  {isRegistering ? 'Register' : 'Sign In'}
                  <span className="material-icons">{isRegistering ? 'person_add' : 'login'}</span>
                </>
              )}
            </button>

            <p className="login-helper">
              {isRegistering 
                ? 'Choose your password carefully - it will be permanently locked to this email'
                : 'Use your registered credentials to sign in'
              }
            </p>
          </form>
        </div>

        <div className="login-right-glow"></div>
      </div>
    </div>
  );
};

export default Login;
