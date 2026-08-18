import React, { useContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import ThemeToggleButton from './ThemeToggleButton';
import { 
  Hexagon, Home, BookOpen, Folder, Star, User, Users, 
  Search, LogOut, Sparkles, Shield, Smartphone, Activity, FileText, Code, Wrench
} from 'lucide-react';
import './Sidebar.css';

const AI_TOOLS = [
  { action: 'improve', label: 'Improve Code', Icon: Sparkles, color: '#8B5CF6' },
  { action: 'accessibility', label: 'Accessibility', Icon: Shield, color: '#10B981' },
  { action: 'responsive', label: 'Responsive', Icon: Smartphone, color: '#3B82F6' },
  { action: 'seo', label: 'SEO Check', Icon: Search, color: '#06B6D4' },
  { action: 'performance', label: 'Performance', Icon: Activity, color: '#F59E0B' },
  { action: 'explain', label: 'Explain Code', Icon: FileText },
  { action: 'fix', label: 'Auto-fix', Icon: Wrench, color: '#EF4444' },
];

const UTIL_TOOLS = [
  { action: 'export', label: 'Export', Icon: FileText, color: '#94A3B8' },
];

const PROJECT_FILTERS = [
  { label: 'All projects', Icon: Folder, active: true },
  { label: 'Starred', Icon: Star },
  { label: 'Owned by me', Icon: User },
  { label: 'Shared with me', Icon: Users },
];

export default function Sidebar({ onAiAction, loading }) {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const isBuilder = location.pathname === '/builder';

  const renderToolButton = ({ action, label, Icon, color }) => (
    <button key={action} className="nav-item" onClick={() => onAiAction(action)} disabled={loading}>
      <Icon size={16} color={color} /> {label}
    </button>
  );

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
          {AI_TOOLS.map(renderToolButton)}

          <h4 className="section-title" style={{marginTop: '1rem'}}>Utils</h4>
          {UTIL_TOOLS.map(renderToolButton)}
        </div>
      )}

      {/* Projects Navigation (Dashboard) */}
      {!isBuilder && (
        <div className="sidebar-section">
          <h4 className="section-title">Projects</h4>
          {PROJECT_FILTERS.map(({ label, Icon, active }) => (
            <button key={label} className={`nav-item ${active ? 'active' : ''}`}><Icon size={16} /> {label}</button>
          ))}
        </div>
      )}

      {/* Bottom Footer Actions */}
      <div className="sidebar-footer">
        <ThemeToggleButton className="theme-toggle-btn" showLabel />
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
