import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useLocation } from 'react-router-dom';
import { LiveProvider, LiveError, LivePreview } from 'react-live';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import MainLayout from '../../layouts/MainLayout';
import api from '../../services/api';
import { getErrorMessage, isAbortError, requireResult } from '../../utils/errors';
import { Sparkles, FileText, Activity, Shield, Play, Code, Layout, StopCircle, Type, Star, AlertTriangle, X } from 'lucide-react';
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
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');

  const abortControllerRef = useRef(null);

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

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleGenerate = async () => {
    if (!prompt) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setIsStarred(false);
    setSavedProjectId(null);
    setError('');
    setWarning('');

    try {
      const systemContext = promptType === 'hook'
        ? "You are a senior React developer. Output ONLY raw React Hook code (e.g., function useSomething() {...} export default useSomething;). Do not include markdown formatting."
        : "You are a senior React developer. Output ONLY raw JSX/React code. Use inline styles for styling. Do not include markdown formatting or explanations. End the code with render(<ComponentName />);";

      const res = await api.post(`/ai/generate`,
        { prompt, code: systemContext },
        { signal: abortControllerRef.current.signal }
      );

      const cleanCode = requireResult(res, 'generate')
        .replace(/```jsx/g, '').replace(/```javascript/g, '').replace(/```/g, '')
        .trim();
      setCode(cleanCode);
      setActiveTab('preview');
      setActiveFile('Component.jsx');
      setCssCode('/* Auto-generated CSS will appear here */');
      setReadmeCode('# Component Name\n\nAuto-generated README will appear here.');

      // Auto-save to DB
      try {
        const saveRes = await api.post('/projects', {
          name: prompt.length > 25 ? prompt.substring(0, 25) + '...' : prompt,
          framework: promptType === 'hook' ? 'Hook' : 'React',
          prompt,
          code: cleanCode,
          isPublic: false,
          isStarred: false,
        });
        const savedId = saveRes.data?._id || saveRes.data?.project?._id;
        if (!savedId) {
          throw new Error('The server did not return a project id.');
        }
        setSavedProjectId(savedId);
      } catch (saveErr) {
        if (!isAbortError(saveErr)) {
          console.error("Failed to save project:", saveErr);
          setWarning(getErrorMessage(saveErr, 'The component was generated but could not be saved to your projects.'));
        }
      }
    } catch (err) {
      if (isAbortError(err)) {
        console.info('Generation aborted');
      } else {
        console.error('Generation failed', err);
        setError(getErrorMessage(err, 'An error occurred during generation.'));
      }
    } finally {
      setLoading(false);
    }
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setLoading(false);
  };

  const handleStarToggle = async () => {
    const newStarred = !isStarred;
    if (!savedProjectId) {
      setWarning('This component is not saved yet, so it cannot be starred.');
      return;
    }
    setIsStarred(newStarred);
    setError('');
    try {
      await api.patch(`/projects/${savedProjectId}/star`, { isStarred: newStarred });
    } catch (err) {
      console.error("Failed to star project:", err);
      setIsStarred(!newStarred); // revert
      setError(getErrorMessage(err, `Could not ${newStarred ? 'star' : 'unstar'} this project.`));
    }
  };

  const handleAiAction = async (action) => {
    setError('');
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

      let url;
      try {
        const blob = new Blob([exportContent], { type: 'text/plain' });
        url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = exportName;
        a.click();
      } catch (err) {
        console.error('Failed to export file', err);
        setError(getErrorMessage(err, `Could not export ${exportName}.`));
      } finally {
        if (url) URL.revokeObjectURL(url);
      }
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setLoading(true);
    try {
      const request = (endpoint, body = { code }) =>
        api.post(endpoint, body, { signal: abortControllerRef.current.signal });

      if (action === 'improve' || action === 'responsive' || action === 'fix') {
        const res = action === 'fix'
          ? await request('/ai/improve', { code, prompt: "Fix any existing syntax errors, bugs, or warnings in this code." })
          : await request(`/ai/${action}`);
        const cleanCode = requireResult(res, action)
          .replace(/```jsx/g, '').replace(/```javascript/g, '').replace(/```/g, '');
        setCode(cleanCode.trim());
      } else if (['accessibility', 'seo', 'performance', 'explain', 'hooks'].includes(action)) {
        const res = await request(`/ai/${action}`);
        setAnalysisResult({ type: action, data: requireResult(res, action) });
        setActiveTab('analysis');
      } else if (action === 'css') {
        const res = await request('/ai/css');
        const cleanCss = requireResult(res, action).replace(/```css/g, '').replace(/```/g, '');
        setCssCode(cleanCss.trim());
        setActiveFile('styles.css');
      } else if (action === 'readme') {
        const res = await request('/ai/readme');
        const cleanReadme = requireResult(res, action)
          .replace(/```markdown/g, '').replace(/```md/g, '').replace(/```/g, '');
        setReadmeCode(cleanReadme.trim());
        setActiveFile('README.md');
      } else {
        throw new Error(`Unknown AI action "${action}".`);
      }
    } catch (err) {
      if (isAbortError(err)) {
        console.info(`Action "${action}" aborted`);
      } else {
        console.error(`Action "${action}" failed`, err);
        setError(getErrorMessage(err, `The "${action}" action failed. Please try again.`));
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
          {error && (
            <div className="inline-error" role="alert">
              <AlertTriangle size={15} /> <span>{error}</span>
              <button className="inline-alert-close" onClick={() => setError('')} aria-label="Dismiss error"><X size={14} /></button>
            </div>
          )}
          {warning && (
            <div className="inline-warning" role="status">
              <AlertTriangle size={15} /> <span>{warning}</span>
              <button className="inline-alert-close" onClick={() => setWarning('')} aria-label="Dismiss warning"><X size={14} /></button>
            </div>
          )}
          <div className="prompt-container glass shadow-soft">
            <div className="prompt-type-bar">
              <button
                className={`type-btn ${promptType === 'component' ? 'active' : ''}`}
                onClick={() => setPromptType('component')}
              >
                <Code size={13} /> Component
              </button>
              <button
                className={`type-btn ${promptType === 'hook' ? 'active' : ''}`}
                onClick={() => setPromptType('hook')}
              >
                <Type size={13} /> Custom Hook
              </button>
            </div>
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
