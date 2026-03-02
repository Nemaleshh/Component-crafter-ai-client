import './home.css'
export default function Home() {
  return (
    <div className="workspace-container">

      <aside className="control-panel">
         <h2>Prompt</h2>
         <textarea placeholder="Describe the component you want to build..."></textarea>
         <button className="btn-primary">Generate Component</button>
      </aside>

    
      <main className="preview-panel">
         <div className="tabs">
            <button className="active">Preview</button>
            <button>Code</button>
         </div>
         <div className="output-area">
           
            <p className="placeholder-text">Generated component will appear here.</p>
         </div>
      </main>
    </div>
  );
}
