import React, { useContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Hexagon, Home, BookOpen, Folder, Star, User, Users, 
  Search, LogOut, Sparkles, Shield, Smartphone, Activity, FileText, Code, Wrench, Sun, Moon
} from 'lucide-react';
import './Sidebar.css';

export default function Sidebar({ onAiAction, loading }) {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const isBuilder = location.pathname === '/builder';

  return (
    <aside className="global-sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="brand-logo"><Hexagon size={20} color="#3B82F6"/></div>
        <span>My Crafter</span>
      </div>

      {/* Main Navigation */}
      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className="nav-item">
          <Home size={16} /> Dashboard
        </NavLink>
        <NavLink to="/builder" className="nav-item">
          <Code size={16} /> Playground
        </NavLink>
        <a href="https://react.dev/blog/2024/12/05/react-19" target="_blank" rel="noreferrer" className="nav-item">
          <BookOpen size={16} /> Resources
        </a>
      </nav>

      {/* Contextual AI Tools (Only show in Builder) */}
      {isBuilder && (
        <div className="sidebar-section">
          <h4 className="section-title">AI Actions</h4>
          <button className="nav-item" onClick={() => onAiAction('improve')} disabled={loading}>
            <Sparkles size={16} color="#8B5CF6"/> Improve Code
          </button>
          <button className="nav-item" onClick={() => onAiAction('accessibility')} disabled={loading}>
            <Shield size={16} color="#10B981"/> Accessibility
          </button>
          <button className="nav-item" onClick={() => onAiAction('responsive')} disabled={loading}>
            <Smartphone size={16} color="#3B82F6"/> Responsive
          </button>
          <button className="nav-item" onClick={() => onAiAction('seo')} disabled={loading}>
            <Search size={16} color="#06B6D4"/> SEO Check
          </button>
          <button className="nav-item" onClick={() => onAiAction('performance')} disabled={loading}>
            <Activity size={16} color="#F59E0B"/> Performance
          </button>
          <button className="nav-item" onClick={() => onAiAction('explain')} disabled={loading}>
            <FileText size={16} /> Explain Code
          </button>
          <button className="nav-item" onClick={() => onAiAction('fix')} disabled={loading}>
            <Wrench size={16} color="#EF4444"/> Auto-fix
          </button>
          
          <h4 className="section-title" style={{marginTop: '1rem'}}>Utils</h4>
          <button className="nav-item" onClick={() => onAiAction('export')} disabled={loading}>
            <FileText size={16} color="#94A3B8"/> Export
          </button>
        </div>
      )}

      {/* Projects Navigation (Dashboard) */}
      {!isBuilder && (
        <div className="sidebar-section">
          <h4 className="section-title">Projects</h4>
          <button className="nav-item active"><Folder size={16} /> All projects</button>
          <button className="nav-item"><Star size={16} /> Starred</button>
          <button className="nav-item"><User size={16} /> Owned by me</button>
          <button className="nav-item"><Users size={16} /> Shared with me</button>
        </div>
      )}

      {/* Bottom Footer Actions */}
      <div className="sidebar-footer">
        <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
        </button>
        <div className="user-settings">
          <div className="user-avatar">{user?.name ? user.name[0].toUpperCase() : 'U'}</div>
          <button className="logout-btn" onClick={logout} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
