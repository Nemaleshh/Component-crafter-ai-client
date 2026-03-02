import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import './Landing.css';

export default function Landing() {
  return (
    <div className="landing-page">
      <Navbar />
      
      <header className="hero-section">
        <h1>Component Crafter AI</h1>
        <p>
          The ultimate AI-powered frontend generation tool. Build, test, and export
          production-ready React components in seconds.
        </p>
        <div className="cta-buttons">
          <Link to="/register" className="btn-primary">Get Started Free</Link>
          <Link to="/login" className="btn-secondary">Login</Link>
        </div>
      </header>
      
      <section className="features-section">
        <h2>Everything you need to build faster</h2>
        <p className="features-subtitle">AI-powered tools built for modern React developers</p>
        <div className="feature-grid">
          <div className="feature-card">🤖 Generate React Components</div>
          <div className="feature-card">✨ Improve Existing Code</div>
          <div className="feature-card">♿ Accessibility Checker</div>
          <div className="feature-card">📱 Responsive Layouts</div>
          <div className="feature-card">🔍 SEO Analysis</div>
          <div className="feature-card">⚡ Performance Audit</div>
          <div className="feature-card">🪝 Custom React Hooks</div>
          <div className="feature-card">📦 Export to JSX / CSS</div>
        </div>
      </section>
    </div>
  );
}
