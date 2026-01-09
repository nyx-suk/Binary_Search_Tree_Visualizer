export default function Controls({ value, setValue, insert, traverse, reset, undo, redo, canUndo, canRedo, isAnimating, traversalSpeed, setTraversalSpeed }) {
  return (
    <div className="card">
      <div className="controls-section">
        <div className="section-title">Insert Node</div>
        <div className="input-row">
          <input
            type="number"
            placeholder="Enter node value"
            value={value}
            onChange={(e)=>setValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); insert(); } }}
            disabled={isAnimating}
          />
          <button className="button-primary" onClick={insert} aria-label="Insert Node" disabled={isAnimating}>Insert Node</button>
        </div>
      </div>

      <div className="controls-section">
        <div className="section-title">Tree Traversals</div>
        <div className="traversal-buttons">
          <button onClick={() => traverse('inorder')} disabled={isAnimating}>Inorder</button>
          <button onClick={() => traverse('preorder')} disabled={isAnimating}>Preorder</button>
          <button onClick={() => traverse('postorder')} disabled={isAnimating}>Postorder</button>
        </div>
      </div>

      <div className="controls-section">
        <div className="section-title">Traversal Speed</div>
        <div className="slider-row">
          <span style={{color:'#6b7280'}}>Slow</span>
          <input type="range" min="200" max="2000" step="50" value={traversalSpeed} onChange={(e)=>setTraversalSpeed(Number(e.target.value))} />
          <span style={{color:'#6b7280'}}>Fast</span>
        </div>
      </div>

      <div className="controls-section">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div className="section-title">Reset</div>
          <button className="button-danger" onClick={reset}>Reset Tree</button>
        </div>
      </div>

      <div style={{display:'flex',gap:8,marginTop:8,justifyContent:'space-between'}}>
        <button onClick={undo} disabled={!canUndo}>Undo</button>
        <button onClick={redo} disabled={!canRedo}>Redo</button>
      </div>
    </div>
  );
}