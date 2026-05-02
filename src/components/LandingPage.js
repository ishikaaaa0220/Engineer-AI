import React, { useEffect, useState } from 'react';
import './LandingPage.css';

const LandingPage = ({ setActiveTab, hideNav = true }) => {
  const [isVisible, setIsVisible] = useState({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible((prev) => ({ ...prev, [entry.target.id]: true }));
          }
        });
      },
      { threshold: 0.1 }
    );

    const sections = document.querySelectorAll('.animate-section');
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="landing-page">
      {/* Navigation - Hidden when inside app */}
      {!hideNav && (
        <nav className="landing-nav">
          <div className="nav-container">
            <div className="nav-logo">
              <span className="logo-icon material-icons">bolt</span>
              <span className="logo-text">AI Engineer</span>
            </div>
            <div className="nav-links">
              <a href="#features" onClick={(e) => { e.preventDefault(); scrollToSection('features'); }}>Features</a>
              <a href="#how-it-works" onClick={(e) => { e.preventDefault(); scrollToSection('how-it-works'); }}>How It Works</a>
              <a href="#benefits" onClick={(e) => { e.preventDefault(); scrollToSection('benefits'); }}>Benefits</a>
              <button className="nav-cta" onClick={() => setActiveTab && setActiveTab('dashboard')}>Get Started</button>
            </div>
          </div>
        </nav>
      )}

      {/* Hero Section */}
      <section id="hero" className="hero-section">
        <div className="hero-background">
          <div className="gradient-orb orb-1"></div>
          <div className="gradient-orb orb-2"></div>
          <div className="gradient-orb orb-3"></div>
        </div>
        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-dot material-icons">fiber_manual_record</span>
            Powered by Advanced AI
          </div>
          <h1 className="hero-headline">
            Your AI-Powered
            <span className="gradient-text"> Software Engineer</span>
          </h1>
          <p className="hero-subtext">
            Automatically fix bugs, refactor code, and deploy applications with 
            intelligent automation that understands your codebase
          </p>
          <div className="hero-cta-group">
            <button className="cta-primary" onClick={() => setActiveTab && setActiveTab('dashboard')}>
              <span>Get Started</span>
              <span className="cta-arrow material-icons">arrow_forward</span>
            </button>
            <button className="cta-secondary" onClick={() => scrollToSection('features')}>
              <span className="play-icon material-icons">play_arrow</span>
              <span>View Demo</span>
            </button>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">10K+</span>
              <span className="stat-label">Developers</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">1M+</span>
              <span className="stat-label">Bugs Fixed</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">99.9%</span>
              <span className="stat-label">Uptime</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="code-window">
            <div className="window-header">
              <div className="window-dot red"></div>
              <div className="window-dot yellow"></div>
              <div className="window-dot green"></div>
              <span className="window-title">AI Assistant</span>
            </div>
            <div className="window-content">
              <div className="code-line">
                <span className="line-number">1</span>
                <span className="code-comment">// Analyzing code...</span>
              </div>
              <div className="code-line">
                <span className="line-number">2</span>
                <span className="code-keyword">const</span>
                <span className="code-text"> analysis = </span>
                <span className="code-function">aiEngineer</span>
                <span className="code-text">.analyze(code);</span>
              </div>
              <div className="code-line">
                <span className="line-number">3</span>
                <span className="code-keyword">await</span>
                <span className="code-text"> analysis.</span>
                <span className="code-function">fixBugs</span>
                <span className="code-text">();</span>
              </div>
              <div className="code-line">
                <span className="line-number">4</span>
                <span className="code-keyword">await</span>
                <span className="code-text"> analysis.</span>
                <span className="code-function">refactor</span>
                <span className="code-text">();</span>
              </div>
              <div className="code-line highlight">
                <span className="line-number">5</span>
                <span className="code-success"><span className="material-icons" style={{fontSize: '14px', verticalAlign: 'middle', marginRight: '4px'}}>check_circle</span>Code optimized successfully!</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className={`features-section animate-section ${isVisible['features'] ? 'visible' : ''}`}>
        <div className="section-container">
          <div className="section-header">
            <span className="section-tag">Features</span>
            <h2 className="section-title">Everything You Need</h2>
            <p className="section-subtitle">
              Powerful AI tools designed to supercharge your development workflow
            </p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper bug-fix">
                <span className="feature-icon material-icons">bug_report</span>
              </div>
              <h3 className="feature-title">Bug Fixing AI</h3>
              <p className="feature-description">
                Automatically detect and fix bugs in your code with intelligent analysis 
                that understands context and logic patterns.
              </p>
              <ul className="feature-list">
                <li><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '6px', color: 'var(--brand-green)'}}>check_circle</span>Syntax error detection</li>
                <li><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '6px', color: 'var(--brand-green)'}}>check_circle</span>Logic flow analysis</li>
                <li><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '6px', color: 'var(--brand-green)'}}>check_circle</span>Automatic corrections</li>
              </ul>
            </div>
            <div className="feature-card featured">
              <div className="feature-badge">Popular</div>
              <div className="feature-icon-wrapper refactor">
                <span className="feature-icon material-icons">bolt</span>
              </div>
              <h3 className="feature-title">Code Refactoring</h3>
              <p className="feature-description">
                Transform messy code into clean, maintainable solutions with smart 
                refactoring suggestions and automated improvements.
              </p>
              <ul className="feature-list">
                <li><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '6px', color: 'var(--brand-green)'}}>check_circle</span>Performance optimization</li>
                <li><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '6px', color: 'var(--brand-green)'}}>check_circle</span>Modern syntax conversion</li>
                <li><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '6px', color: 'var(--brand-green)'}}>check_circle</span>Best practices enforcement</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrapper deploy">
                <span className="feature-icon material-icons">rocket_launch</span>
              </div>
              <h3 className="feature-title">Deployment Automation</h3>
              <p className="feature-description">
                Streamline your CI/CD pipeline with one-click deployments from GitHub 
                to production environments.
              </p>
              <ul className="feature-list">
                <li><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '6px', color: 'var(--brand-green)'}}>check_circle</span>GitHub integration</li>
                <li><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '6px', color: 'var(--brand-green)'}}>check_circle</span>Multi-environment support</li>
                <li><span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle', marginRight: '6px', color: 'var(--brand-green)'}}>check_circle</span>Real-time deployment logs</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className={`how-it-works-section animate-section ${isVisible['how-it-works'] ? 'visible' : ''}`}>
        <div className="section-container">
          <div className="section-header">
            <span className="section-tag">Process</span>
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">
              Get from code to production in three simple steps
            </p>
          </div>
          <div className="steps-container">
            <div className="step-item">
              <div className="step-number">01</div>
              <div className="step-content">
                <div className="step-icon-wrapper">
                  <span className="step-icon material-icons">download</span>
                </div>
                <h3 className="step-title">Input Code</h3>
                <p className="step-description">
                  Paste your code or connect your GitHub repository. 
                  Supports JavaScript, Python, Java, and more.
                </p>
              </div>
              <div className="step-connector"></div>
            </div>
            <div className="step-item">
              <div className="step-number">02</div>
              <div className="step-content">
                <div className="step-icon-wrapper">
                  <span className="step-icon material-icons">psychology</span>
                </div>
                <h3 className="step-title">AI Analysis</h3>
                <p className="step-description">
                  Our AI engine analyzes your code for bugs, 
                  optimization opportunities, and refactoring needs.
                </p>
              </div>
              <div className="step-connector"></div>
            </div>
            <div className="step-item">
              <div className="step-number">03</div>
              <div className="step-content">
                <div className="step-icon-wrapper">
                  <span className="step-icon material-icons">auto_awesome</span>
                </div>
                <h3 className="step-title">Get Optimized Output</h3>
                <p className="step-description">
                  Receive clean, optimized code ready for deployment 
                  with full change documentation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className={`benefits-section animate-section ${isVisible['benefits'] ? 'visible' : ''}`}>
        <div className="section-container">
          <div className="section-header">
            <span className="section-tag">Benefits</span>
            <h2 className="section-title">Why Choose AI Engineer?</h2>
            <p className="section-subtitle">
              Transform your development process with measurable improvements
            </p>
          </div>
          <div className="benefits-grid">
            <div className="benefit-card">
              <div className="benefit-graphic">
                <div className="benefit-chart">
                  <div className="chart-bar" style={{ height: '40%' }}></div>
                  <div className="chart-bar" style={{ height: '60%' }}></div>
                  <div className="chart-bar" style={{ height: '80%' }}></div>
                  <div className="chart-bar highlight" style={{ height: '100%' }}></div>
                </div>
              </div>
              <h3 className="benefit-title">Faster Development</h3>
              <p className="benefit-description">
                Reduce development time by up to 60% with automated code fixes 
                and intelligent refactoring suggestions.
              </p>
              <div className="benefit-metric">
                <span className="metric-value">3x</span>
                <span className="metric-label">Faster coding</span>
              </div>
            </div>
            <div className="benefit-card">
              <div className="benefit-graphic">
                <div className="benefit-shield">
                  <span className="shield-icon material-icons">security</span>
                </div>
              </div>
              <h3 className="benefit-title">Reduced Errors</h3>
              <p className="benefit-description">
                Catch and fix bugs before they reach production with 
                AI-powered code analysis and testing.
              </p>
              <div className="benefit-metric">
                <span className="metric-value">99%</span>
                <span className="metric-label">Bug detection</span>
              </div>
            </div>
            <div className="benefit-card">
              <div className="benefit-graphic">
                <div className="benefit-automation">
                  <div className="auto-circle"></div>
                  <div className="auto-circle"></div>
                  <div className="auto-circle"></div>
                  <span className="auto-icon material-icons">settings</span>
                </div>
              </div>
              <h3 className="benefit-title">Automated Workflow</h3>
              <p className="benefit-description">
                From code commit to production deployment, automate 
                your entire pipeline with intelligent CI/CD.
              </p>
              <div className="benefit-metric">
                <span className="metric-value">Zero</span>
                <span className="metric-label">Manual steps</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-background">
          <div className="cta-orb orb-1"></div>
          <div className="cta-orb orb-2"></div>
        </div>
        <div className="cta-content">
          <h2 className="cta-title">Ready to Transform Your Development?</h2>
          <p className="cta-subtitle">
            Join thousands of developers who ship better code, faster.
          </p>
          <div className="cta-group">
            <button className="cta-button-primary" onClick={() => setActiveTab && setActiveTab('dashboard')}>
              Start Free Trial
              <span className="cta-arrow material-icons">arrow_forward</span>
            </button>
            <button className="cta-button-secondary" onClick={() => scrollToSection('features')}>
              Schedule Demo
            </button>
          </div>
          <p className="cta-note">No credit card required • 14-day free trial</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-container">
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="logo-icon material-icons">bolt</span>
              <span className="logo-text">AI Engineer</span>
            </div>
            <p className="footer-tagline">
              AI-powered software engineering for modern development teams.
            </p>
            <div className="footer-social">
              <a href="#" className="social-link" title="GitHub">
                <span className="material-icons">code</span>
              </a>
              <a href="#" className="social-link" title="Twitter">
                <span className="material-icons">chat</span>
              </a>
              <a href="#" className="social-link" title="LinkedIn">
                <span className="material-icons">business</span>
              </a>
            </div>
          </div>
          <div className="footer-links">
            <div className="footer-column">
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#benefits">Benefits</a>
              <a href="#">Pricing</a>
            </div>
            <div className="footer-column">
              <h4>Company</h4>
              <a href="#">About</a>
              <a href="#">Contact</a>
              <a href="#">Careers</a>
              <a href="#">Blog</a>
            </div>
            <div className="footer-column">
              <h4>Resources</h4>
              <a href="#">Documentation</a>
              <a href="#">GitHub</a>
              <a href="#">Support</a>
              <a href="#">API Reference</a>
            </div>
            <div className="footer-column">
              <h4>Legal</h4>
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Security</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2025 AI Engineer. All rights reserved.</p>
          <p className="footer-made">Made with <span className="material-icons" style={{fontSize: '16px', verticalAlign: 'middle'}}>bolt</span> by AI Engineering Team</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
