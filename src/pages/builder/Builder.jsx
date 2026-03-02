import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useLocation } from 'react-router-dom';
import { LiveProvider, LiveError, LivePreview } from 'react-live';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import MainLayout from '../../layouts/MainLayout';
import api from '../../services/api';
import { Sparkles, FileText, Activity, Shield, Play, Code, Layout, StopCircle, Type, Star } from 'lucide-react';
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

    try {
      const systemContext = promptType === 'hook'
        ? "You are a senior React developer. Output ONLY raw React Hook code (e.g., function useSomething() {...} export default useSomething;). Do not include markdown formatting."
        : "You are a senior React developer. Output ONLY raw JSX/React code. Use inline styles for styling. Do not include markdown formatting or explanations. End the code with render(<ComponentName />);";

      const res = await api.post(`/ai/generate`,
        { prompt, code: systemContext },
        { signal: abortControllerRef.current.signal }
      );

      if (res.data.result) {
        let cleanCode = res.data.result.replace(/```jsx/g, '').replace(/```javascript/g, '').replace(/```/g, '');
        setCode(cleanCode.trim());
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
            code: cleanCode.trim(),
            isPublic: false,
            isStarred: false,
          });
          setSavedProjectId(saveRes.data._id || saveRes.data.project?._id);
        } catch (saveErr) {
          console.error("Failed to save project:", saveErr);
        }
      }
    } catch (err) {
      if (err.name === 'CanceledError') {
        console.log('Request aborted');
      } else {
        console.error(err);
        alert(err.response?.data?.message || err.message || "An error occurred during generation");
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
    setIsStarred(newStarred);
    if (savedProjectId) {
      try {
        await api.patch(`/projects/${savedProjectId}/star`, { isStarred: newStarred });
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

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setLoading(true);
    try {
      if (action === 'improve') {
        const res = await api.post('/ai/improve', { code }, { signal: abortControllerRef.current.signal });
        let cleanCode = res.data.result.replace(/```jsx/g, '').replace(/```javascript/g, '').replace(/```/g, '');
        setCode(cleanCode.trim());
      } else if (action === 'responsive') {
        const res = await api.post('/ai/responsive', { code }, { signal: abortControllerRef.current.signal });
        let cleanCode = res.data.result.replace(/```jsx/g, '').replace(/```javascript/g, '').replace(/```/g, '');
        setCode(cleanCode.trim());
      } else if (action === 'fix') {
        const res = await api.post('/ai/improve', { code, prompt: "Fix any existing syntax errors, bugs, or warnings in this code." }, { signal: abortControllerRef.current.signal });
        let cleanCode = res.data.result.replace(/```jsx/g, '').replace(/```javascript/g, '').replace(/```/g, '');
        setCode(cleanCode.trim());
      } else if (action === 'accessibility') {
        const res = await api.post('/ai/accessibility', { code }, { signal: abortControllerRef.current.signal });
        setAnalysisResult({ type: 'accessibility', data: res.data.result });
        setActiveTab('analysis');
      } else if (action === 'seo') {
        const res = await api.post('/ai/seo', { code }, { signal: abortControllerRef.current.signal });
        setAnalysisResult({ type: 'seo', data: res.data.result });
        setActiveTab('analysis');
      } else if (action === 'performance') {
        const res = await api.post('/ai/performance', { code }, { signal: abortControllerRef.current.signal });
        setAnalysisResult({ type: 'performance', data: res.data.result });
        setActiveTab('analysis');
      } else if (action === 'explain') {
        const res = await api.post('/ai/explain', { code }, { signal: abortControllerRef.current.signal });
        setAnalysisResult({ type: 'explain', data: res.data.result });
        setActiveTab('analysis');
      } else if (action === 'hooks') {
        const res = await api.post('/ai/hooks', { code }, { signal: abortControllerRef.current.signal });
        setAnalysisResult({ type: 'hooks', data: res.data.result });
        setActiveTab('analysis');
      } else if (action === 'css') {
        const res = await api.post('/ai/css', { code }, { signal: abortControllerRef.current.signal });
        let cleanCss = res.data.result.replace(/```css/g, '').replace(/```/g, '');
        setCssCode(cleanCss.trim());
        setActiveFile('styles.css');
      } else if (action === 'readme') {
        const res = await api.post('/ai/readme', { code }, { signal: abortControllerRef.current.signal });
        let cleanReadme = res.data.result.replace(/```markdown/g, '').replace(/```md/g, '').replace(/```/g, '');
        setReadmeCode(cleanReadme.trim());
        setActiveFile('README.md');
      }
    } catch (err) {
      if (err.name === 'CanceledError') {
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
