import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useLocation } from 'react-router-dom';
import { LiveProvider, LiveError, LivePreview } from 'react-live';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import MainLayout from '../../layouts/MainLayout';
import PromptTypeToggle from '../../components/PromptTypeToggle';
import { generateComponent, runAiAction } from '../../services/ai';
import { createProject, setProjectStar } from '../../services/projects';
import { useAbortController } from '../../hooks/useAbortController';
import { getErrorMessage, isAbortError } from '../../utils/errors';
import { Sparkles, FileText, Activity, Play, Code, Layout, StopCircle, Type, Star } from 'lucide-react';
import './Builder.css';

export default function Builder() {
  const location = useLocation();
  const [prompt, setPrompt] = useState(location.state?.initialPrompt || '');
  const [promptType, setPromptType] = useState(location.state?.promptType || 'component');
  const [code, setCode] = useState(`const PremiumCard = () => {
  return (
    <div style={{ padding: '2rem', background: '#1E293B', borderRadius: '16px', color: 'white', fontFamily: 'sans-serif' }}>
      <h2 style={{ margin: '0 0 1rem 0' }}>Welcome to Component Crafter</h2>
      <p style={{ color: '#94A3B8' }}>Start by typing a prompt in the center console!</p>
    </div>
  );
}
render(<PremiumCard />);`);

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('preview');
  const [activeFile, setActiveFile] = useState('Component.jsx');
  const [cssCode, setCssCode] = useState('/* Auto-generated CSS will appear here */');
  const [readmeCode, setReadmeCode] = useState('# Component Name\n\nAuto-generated README will appear here.');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isStarred, setIsStarred] = useState(false);
  const [savedProjectId, setSavedProjectId] = useState(null);

  const { restart, abort } = useAbortController();

  // Auto-generate if navigated from Dashboard
  useEffect(() => {
    if (location.state?.loadProjectCode) {
      setCode(location.state.loadProjectCode);
      setPrompt(location.state.initialPrompt || '');
      setIsStarred(location.state.isStarred || false);
      setSavedProjectId(location.state.projectId || null);
    } else if (location.state?.initialPrompt) {
      handleGenerate();
    }
  }, []);

  const handleGenerate = async () => {
    if (!prompt) return;

    const signal = restart();

    setLoading(true);
    setIsStarred(false);
    setSavedProjectId(null);

    try {
      const cleanCode = await generateComponent(prompt, promptType, signal);

      if (cleanCode) {
        setCode(cleanCode);
        setActiveTab('preview');
        setActiveFile('Component.jsx');
        setCssCode('/* Auto-generated CSS will appear here */');
        setReadmeCode('# Component Name\n\nAuto-generated README will appear here.');

        // Auto-save to DB
        try {
          setSavedProjectId(await createProject({
            name: prompt.length > 25 ? prompt.substring(0, 25) + '...' : prompt,
            framework: promptType === 'hook' ? 'Hook' : 'React',
            prompt,
            code: cleanCode,
            isPublic: false,
            isStarred: false,
          }));
        } catch (saveErr) {
          console.error("Failed to save project:", saveErr);
        }
      }
    } catch (err) {
      if (isAbortError(err)) {
        console.log('Request aborted');
      } else {
        console.error(err);
        alert(getErrorMessage(err, "An error occurred during generation"));
      }
    } finally {
      setLoading(false);
    }
  };

  const stopGeneration = () => {
    abort();
    setLoading(false);
  };

  const handleStarToggle = async () => {
    const newStarred = !isStarred;
    setIsStarred(newStarred);
    if (savedProjectId) {
      try {
        await setProjectStar(savedProjectId, newStarred);
      } catch (err) {
        console.error("Failed to star project:", err);
        setIsStarred(!newStarred); // revert
      }
    }
  };

  const handleAiAction = async (action) => {
    if (action === 'export') {
      let exportContent = code;
      let exportName = 'Component.jsx';

      if (activeFile === 'styles.css') {
        exportContent = cssCode;
        exportName = 'styles.css';
      } else if (activeFile === 'README.md') {
        exportContent = readmeCode;
        exportName = 'README.md';
      } else {
        const match = code.match(/const\s+([a-zA-Z0-9_]+)\s*=/);
        if (match && match[1]) {
          exportName = `${match[1]}.jsx`;
        }
      }

      const blob = new Blob([exportContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = exportName;
      a.click();
      return;
    }

    const signal = restart();

    setLoading(true);
    try {
      const outcome = await runAiAction(action, code, signal);
      if (!outcome) return;

      if (outcome.result === 'code') {
        setCode(outcome.value);
      } else if (outcome.result === 'css') {
        setCssCode(outcome.value);
        setActiveFile('styles.css');
      } else if (outcome.result === 'readme') {
        setReadmeCode(outcome.value);
        setActiveFile('README.md');
      } else {
        setAnalysisResult({ type: action, data: outcome.value });
        setActiveTab('analysis');
      }
    } catch (err) {
      if (isAbortError(err)) {
        console.log('Action aborted');
      } else {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const setExamplePrompt = (text) => setPrompt(text);

  return (
    <MainLayout onAiAction={handleAiAction} loading={loading}>
      <div className="builder-workspace">
        {/* CENTER WORKSPACE */}
        <main className="center-workspace">
          <div className="prompt-container glass shadow-soft">
            <PromptTypeToggle
              value={promptType}
              onChange={setPromptType}
              className="prompt-type-bar"
              buttonClassName="type-btn"
            />
            <textarea
              placeholder={promptType === 'hook'
                ? 'Describe your custom hook (e.g. useLocalStorage, useDebounce)...'
                : 'What would you like to build today?'}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && e.metaKey) handleGenerate(); }}
            />
            <div className="prompt-footer">
              <div className="example-prompts">
                <span onClick={() => setExamplePrompt('Build a pricing section')}>Build a pricing section</span>
                <span onClick={() => setExamplePrompt('Create a dashboard card')}>Create a dashboard card</span>
                <span onClick={() => setExamplePrompt('Design a responsive navbar')}>Design a responsive navbar</span>
              </div>
              {loading ? (
                <button className="btn-danger" onClick={stopGeneration}>
                  <StopCircle size={16}/> Stop
                </button>
              ) : (
                <button className="btn-primary" onClick={handleGenerate}>
                  <Sparkles size={16}/> Generate
                </button>
              )}
            </div>
          </div>

          <div className="editor-container glass shadow-soft">
            <div className="editor-toolbar">
              <span className="file-name">{activeFile}</span>
              <div className="editor-actions">
                <button
                  className={`star-editor-btn ${isStarred ? 'starred' : ''}`}
                  onClick={handleStarToggle}
                  title={isStarred ? 'Unstar project' : 'Star project'}
                >
                  <Star size={14} fill={isStarred ? '#FBBF24' : 'none'} color={isStarred ? '#FBBF24' : 'currentColor'}/>
                  {isStarred ? 'Starred' : 'Star'}
                </button>
                <button onClick={() => handleAiAction('improve')} disabled={loading || activeFile !== 'Component.jsx'}><Sparkles size={14}/> Improve</button>
                <button onClick={() => handleAiAction('explain')} disabled={loading || activeFile !== 'Component.jsx'}><FileText size={14}/> Explain</button>
              </div>
            </div>
            <div className="monaco-wrapper">
              <Editor
                height="100%"
                language={activeFile === 'styles.css' ? 'css' : activeFile === 'README.md' ? 'markdown' : 'javascript'}
                theme="vs-dark"
                value={activeFile === 'Component.jsx' ? code : activeFile === 'styles.css' ? cssCode : readmeCode}
                onChange={(val) => {
                  if (activeFile === 'Component.jsx') setCode(val);
                  else if (activeFile === 'styles.css') setCssCode(val);
                  else setReadmeCode(val);
                }}
                options={{ minimap: { enabled: false }, padding: { top: 16 }, fontSize: 14 }}
              />
            </div>
          </div>
        </main>

        {/* RIGHT PANEL */}
        <aside className="right-panel">
          <div className="preview-container glass shadow-soft">
            <div className="preview-tabs">
              <button className={activeTab === 'preview' ? 'active' : ''} onClick={() => setActiveTab('preview')}>
                <Play size={14}/> Preview
              </button>
              <button className={activeTab === 'analysis' ? 'active' : ''} onClick={() => setActiveTab('analysis')}>
                <Activity size={14}/> AI Analysis Results
              </button>
            </div>

            <div className="preview-content">
              {activeTab === 'preview' && (
                <div className="live-preview-box">
                  <LiveProvider code={code} noInline={true}>
                    <div className="live-render-wrapper">
                      <style>{cssCode}</style>
                      <LivePreview />
                    </div>
                    <LiveError className="live-error" />
                  </LiveProvider>
                  <div className="preview-floating-actions">
                    <button className="btn-floating" onClick={() => handleAiAction('css')} disabled={loading}>
                      <Layout size={12}/> Create CSS
                    </button>
                    <button className="btn-floating" onClick={() => handleAiAction('readme')} disabled={loading}>
                      <Type size={12}/> Create README
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'analysis' && (
                <div className="analysis-card markdown-body">
                  {analysisResult ? (
                    <div>
                      <h2 style={{textTransform: 'capitalize', color: 'var(--text-primary)', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px'}}>{analysisResult.type} Report</h2>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {analysisResult.data}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div style={{color: 'var(--text-tertiary)', textAlign: 'center', marginTop: '2rem'}}>
                      Click an AI Tool in the sidebar to run an analysis.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="generated-files glass shadow-soft">
            <h3>Generated Files</h3>
            <ul>
              <li className={activeFile === 'Component.jsx' ? 'active' : ''} onClick={() => setActiveFile('Component.jsx')}>
                <Code size={14}/> {promptType === 'hook' ? 'useHook.js' : 'Component.jsx'}
              </li>
              <li className={activeFile === 'styles.css' ? 'active' : ''} onClick={() => setActiveFile('styles.css')}>
                <Layout size={14}/> styles.css
              </li>
              <li className={activeFile === 'README.md' ? 'active' : ''} onClick={() => setActiveFile('README.md')}>
                <FileText size={14}/> README.md
              </li>
            </ul>
          </div>
        </aside>

      </div>
    </MainLayout>
  );
}
