import { useState, useEffect } from "react";
import Tree from "./components/Tree";
import Controls from "./components/Controls";
import {
  insertBST,
  layoutTree,
  inorder,
  preorder,
  postorder,
  insertionPath
} from "./utils/tree_logic";
import "./App.css";
import "./styles/tree.css";

export default function App() {
  // history of roots (persistent tree versions), index points to current
  const [history, setHistory] = useState([null]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [root, setRoot] = useState(null);
  const [value, setValue] = useState("");
  const [highlightedNode, setHighlightedNode] = useState(null);
  const [highlightedEdge, setHighlightedEdge] = useState(null);
  const [output, setOutput] = useState([]);

  const [visitedSet, setVisitedSet] = useState(new Set());
  const [isAnimating, setIsAnimating] = useState(false);
  // Default traversal speed increased for slower animations (ms per node)
  const [traversalSpeed, setTraversalSpeed] = useState(1000); // ms per node
  const [pulsingNode, setPulsingNode] = useState(null);

  // sync root with current history index
  useEffect(() => {
    setRoot(history[historyIndex]);
    // clear highlights/output on navigation
    setHighlightedNode(null);
    setHighlightedEdge(null);
    setOutput([]);
  }, [historyIndex, history]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const undo = () => {
    if (!canUndo) return;
    setHistoryIndex((i) => i - 1);
  };

  const redo = () => {
    if (!canRedo) return;
    setHistoryIndex((i) => i + 1);
  };

  const findNodeByValue = (node, v) => {
    if (!node) return null;
    if (node.value === v) return node;
    return findNodeByValue(node.left, v) || findNodeByValue(node.right, v);
  };

  const insert = async () => {
    if (!value || isAnimating) return;
    const v = parseInt(value);
    const base = history[historyIndex];

    // Animate insert steps
    setOutput([]);
    setVisitedSet(new Set());
    setIsAnimating(true);

    if (!base) {
      // Empty tree: just insert and briefly highlight the root
      const newRoot = layoutTree(insertBST(base, v), 40, 20, 60);
      setHistory((prev) => {
        const next = prev.slice(0, historyIndex + 1);
        next.push(newRoot);
        setHistoryIndex(next.length - 1);
        return next;
      });

      const inserted = findNodeByValue(newRoot, v);
      setHighlightedNode(inserted);
      await new Promise((r) => setTimeout(r, traversalSpeed));
      setHighlightedNode(null);
      setIsAnimating(false);
      setValue("");
      return;
    }

    // Non-empty: compute insertion path and animate visiting nodes
    const path = insertionPath(base, v);
    for (let i = 0; i < path.length; i++) {
      const node = path[i];
      const parent = findParent(base, node);
      setHighlightedEdge(parent ? { from: parent, to: node } : null);
      setHighlightedNode(node);
      setPulsingNode(node);
      await new Promise((r) => setTimeout(r, Math.max(150, traversalSpeed / 2)));
      setPulsingNode(null);
      // Do not permanently mark nodes as visited during insertion; only highlight them transiently
    }

    // Do the actual insert and layout
    const newRoot = layoutTree(insertBST(base, v), 40, 20, 60);
    setHistory((prev) => {
      const next = prev.slice(0, historyIndex + 1);
      next.push(newRoot);
      setHistoryIndex(next.length - 1);
      return next;
    });

    // Highlight the newly inserted node briefly with a pulse
    await new Promise((r) => setTimeout(r, Math.max(150, traversalSpeed / 2)));
    const inserted = findNodeByValue(newRoot, v);
    setHighlightedNode(inserted);
    setHighlightedEdge(null);
    setPulsingNode(inserted);

    await new Promise((r) => setTimeout(r, traversalSpeed));
    // revert highlight and do not persist visited color for insertion
    setPulsingNode(null);
    setHighlightedNode(null);
    setIsAnimating(false);
    setValue("");
  };

  const traverse = (type) => {
    if (!root) return;
    let nodes = [];
    if (type === "inorder") inorder(root, nodes);
    if (type === "preorder") preorder(root, nodes);
    if (type === "postorder") postorder(root, nodes);

    setOutput([]);
    setVisitedSet(new Set());
    setIsAnimating(true);

    nodes.forEach((node, i) => {
      setTimeout(() => {
        const parent = findParent(root, node);
        setHighlightedEdge(parent ? { from: parent, to: node } : null);
        setHighlightedNode(node);
        setOutput((prev) => [...prev, node.value]);
        setVisitedSet((prev) => new Set([...Array.from(prev), node.value]));
      }, i * traversalSpeed);
    });

    // clear highlights after animation finishes
    setTimeout(() => {
      setHighlightedNode(null);
      setHighlightedEdge(null);
      setIsAnimating(false);
    }, nodes.length * traversalSpeed - 100);
  };

  const findParent = (node, target) => {
    if (!node || node === target) return null;
    if (node.left === target || node.right === target) return node;
    return findParent(node.left, target) || findParent(node.right, target);
  };

  const reset = () => {
    setHistory([null]);
    setHistoryIndex(0);
    setRoot(null);
    setOutput([]);
    setHighlightedNode(null);
    setHighlightedEdge(null);
  };

  return (
    <div className="app">
      <h1>Binary Tree Visualizer</h1>

      <div className="main">
        <div className="left">
          <Controls
            value={value}
            setValue={setValue}
            insert={insert}
            traverse={traverse}
            reset={reset}
            undo={undo}
            redo={redo}
            canUndo={canUndo}
            canRedo={canRedo}
            isAnimating={isAnimating}
            traversalSpeed={traversalSpeed}
            setTraversalSpeed={setTraversalSpeed}
          />
        </div>

        <div className="right">
          <div className="card tree-card">
            <div className="section-title" style={{padding:'12px 16px'}}>Tree Visualization</div>
            <div className="tree-canvas">
              <div className="canvas-inner">
                <Tree root={root} highlightedNode={highlightedNode} highlightedEdge={highlightedEdge} visitedSet={visitedSet} pulsingNode={pulsingNode} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="output-card card">
        <div className="section-title">Traversal Output</div>
        <div className="output-list">
          {output.map((v, i) => (
            <div key={i} className="output-item">{v}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
