import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../layouts/MainLayout';
import api from '../../services/api';
import { Sparkles, Layers, Star, Search, Code, Type } from 'lucide-react';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [promptType, setPromptType] = useState('component');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        setProjects(res.data);
      } catch (err) {
        console.error("Failed to load projects", err);
      }
    };
    fetchProjects();
  }, []);

  const handleBuild = (e) => {
    e.preventDefault();
    if (prompt.trim()) {
      navigate('/builder', { state: { initialPrompt: prompt, promptType } });
    }
  };

  const handleStarProject = async (e, proj) => {
    e.stopPropagation();
    const newStarred = !proj.isStarred;
    // Optimistic UI update
    setProjects(prev => prev.map(p => p._id === proj._id ? { ...p, isStarred: newStarred } : p));
    try {
      await api.patch(`/projects/${proj._id}/star`, { isStarred: newStarred });
    } catch (err) {
      console.error("Failed to star project:", err);
      // Revert on error
      setProjects(prev => prev.map(p => p._id === proj._id ? { ...p, isStarred: proj.isStarred } : p));
    }
  };

  const filteredProjects = projects.filter(p =>
    p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.prompt?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MainLayout>
      <main className="dashboard-main-container">
        {/* Massive Gradient Hero Section */}
        <div className="lovable-hero-gradient">
          <div className="hero-content">
            <span className="badge-new">New</span> <span className="badge-text">Component Crafter now supports React 19 →</span>

            <h1 className="hero-title">Let's build something, {user?.name?.split(' ')[0] || 'Developer'}</h1>

            <form className="massive-prompt-box glass shadow-soft" onSubmit={handleBuild}>
              <div className="dashboard-type-toggle">
                <button
                  type="button"
                  className={`dash-type-btn ${promptType === 'component' ? 'active' : ''}`}
                  onClick={() => setPromptType('component')}
                >
                  <Code size={13} /> Component
                </button>
                <button
                  type="button"
                  className={`dash-type-btn ${promptType === 'hook' ? 'active' : ''}`}
                  onClick={() => setPromptType('hook')}
                >
                  <Type size={13} /> Custom Hook
                </button>
              </div>
              <input
                type="text"
                placeholder={`Ask Crafter to build a ${promptType === 'component' ? 'landing page, card, navbar...' : 'useFetch, useDebounce, useToggle...'}`}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                autoFocus
              />
              <div className="prompt-actions">
                <button type="submit" className="btn-build">Build <Sparkles size={16}/></button>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Section - Projects */}
        <div className="dashboard-bottom-section">
          <div className="projects-container glass">
            <div className="projects-tabs">
              <button className="active">My projects</button>
              <button>Recently viewed</button>
              <button>Crafter templates</button>
            </div>

            <div className="search-bar-container">
              <Search size={16} color="#64748B"/>
              <input
                type="text"
                placeholder="Search projects by name or prompt..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {filteredProjects.length > 0 ? (
              <div className="project-grid">
                {filteredProjects.map((proj) => (
                  <div
                    key={proj._id}
                    className={`project-card ${proj.isStarred ? 'card-starred' : ''}`}
                    onClick={() => navigate('/builder', {
                      state: {
                        loadProjectCode: proj.code,
                        initialPrompt: proj.prompt,
                        projectId: proj._id,
                        isStarred: proj.isStarred,
                      }
                    })}
                  >
                    <div className="project-preview-stub">
                      <span className="preview-type-badge">{proj.framework || 'React'}</span>
                    </div>
                    <div className="project-header">
                      <h3>{proj.name}</h3>
                      <button
                        className={`icon-btn star-btn ${proj.isStarred ? 'starred' : ''}`}
                        onClick={(e) => handleStarProject(e, proj)}
                        title={proj.isStarred ? 'Unstar' : 'Star'}
                      >
                        <Star size={15} fill={proj.isStarred ? '#FBBF24' : 'none'} color={proj.isStarred ? '#FBBF24' : 'currentColor'}/>
                      </button>
                    </div>
                    <span className="proj-date">{new Date(proj.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Layers size={48} color="#475569" />
                <h3>{searchQuery ? 'No matching projects' : 'No projects yet'}</h3>
                <p>{searchQuery ? `No results for "${searchQuery}"` : 'Type a prompt above to start building!'}</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </MainLayout>
  );
}
