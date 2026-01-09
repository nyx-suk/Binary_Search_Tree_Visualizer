import Node from "./Node";
import { useMemo, useRef, useState, useLayoutEffect } from "react";

function renderTree(node, highlightedNode, visited, pulsingNode) {
  if (!node) return null;

  return (
    <>
      <Node
        key={node.value}
        value={node.value}
        x={node.x}
        y={node.y}
        highlight={highlightedNode === node}
        visited={visited.has(node.value)}
        pulse={pulsingNode === node}
      />
      {renderTree(node.left, highlightedNode, visited, pulsingNode)}
      {renderTree(node.right, highlightedNode, visited, pulsingNode)}
    </>
  );
}

function collectEdges(node, edges = []) {
  if (!node) return edges;
  if (node.left) {
    edges.push({ from: node, to: node.left });
    collectEdges(node.left, edges);
  }
  if (node.right) {
    edges.push({ from: node, to: node.right });
    collectEdges(node.right, edges);
  }
  return edges;
}

function collectNodes(node, arr = []) {
  if (!node) return arr;
  arr.push(node);
  collectNodes(node.left, arr);
  collectNodes(node.right, arr);
  return arr;
}

export default function Tree({ root, highlightedNode, highlightedEdge, visitedSet, pulsingNode }) {
  const edges = useMemo(() => collectEdges(root, []), [root]);
  const nodes = useMemo(() => collectNodes(root, []), [root]);

  const containerRef = useRef(null);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });

  useLayoutEffect(() => {
    const update = () => {
      const container = containerRef.current;
      if (!container || !nodes.length) {
        setTranslate({ x: 0, y: 0 });
        return;
      }

      const width = container.clientWidth;
      const height = container.clientHeight;

      const xs = nodes.map((n) => n.x);
      const ys = nodes.map((n) => n.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);

      // node center offset (node width / 2)
      const nodeCenterOffset = 20;
      const desiredCenterX = width / 2;
      // Center viewport on the root node when possible to make the root start in the middle
      let tx;
      if (root && typeof root.x === 'number') {
        const rootCenterX = root.x + nodeCenterOffset;
        tx = desiredCenterX - rootCenterX;
      } else {
        const treeCenterX = (minX + maxX) / 2 + nodeCenterOffset;
        tx = desiredCenterX - treeCenterX;
      }

      // node center offset (node height / 2)
      const nodeCenterOffsetY = 20;
      const treeCenterY = (minY + maxY) / 2 + nodeCenterOffsetY;
      const desiredCenterY = height / 2;
      let ty = desiredCenterY - treeCenterY;

      // Clamp translations so the whole tree stays visible inside the container
      const nodeRadius = 20; // used in layout (node width / 2)
      const leftPadding = 8;
      const rightPadding = 8;

      const contentMinX = minX - nodeRadius;
      const contentMaxX = maxX + nodeRadius;

      // tx was computed earlier; now compute min/max allowed tx
      const txMin = leftPadding - contentMinX;
      const txMax = (width - rightPadding) - contentMaxX;

      // If minX/maxX are NaN (e.g. single node), ensure finite numbers
      const safeTxMin = Number.isFinite(txMin) ? txMin : tx;
      const safeTxMax = Number.isFinite(txMax) ? txMax : tx;

      // Clamp
      tx = Math.max(safeTxMin, Math.min(tx, safeTxMax));

      // Also clamp vertical translation so we don't push the tree completely out of view
      const contentMinY = minY - nodeRadius;
      const contentMaxY = maxY + nodeRadius;
      const topPadding = 8;
      const bottomPadding = 8;
      const tyMin = topPadding - contentMinY;
      const tyMax = (height - bottomPadding) - contentMaxY;
      const safeTyMin = Number.isFinite(tyMin) ? tyMin : ty;
      const safeTyMax = Number.isFinite(tyMax) ? tyMax : ty;
      ty = Math.max(safeTyMin, Math.min(ty, safeTyMax));

      // Debug: log sizes and computed centers to inspect alignment after inserts
      if (typeof window !== 'undefined') {
        console.log('Tree center debug:', {
          width,
          height,
          minX,
          maxX,
          minY,
          maxY,
          rootX: root && typeof root.x === 'number' ? root.x : null,
          desiredCenterX,
          desiredCenterY,
          tx,
          ty,
          containerRect: container.getBoundingClientRect(),
          contentMinX,
          contentMaxX,
          txMin,
          txMax,
        });
      }

      setTranslate({ x: tx, y: ty });
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [nodes]);

  return (
    <div className="tree-container" ref={containerRef}>
      <div className="tree-viewport" style={{ transform: `translate(${translate.x}px, ${translate.y}px)` }}>
        <div className="tree-inner">
          <svg className="edges" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
              </marker>
            </defs>

            {edges.map((e, i) => {
              const x1 = e.from.x + 20;
              const y1 = e.from.y + 20;
              const x2 = e.to.x + 20;
              const y2 = e.to.y + 20;

              const dx = x2 - x1;
              const dy = y2 - y1;
              const sign = Math.sign(dx) || 1;
              const curvature = Math.min(Math.abs(dx) * 0.35, 80);
              const vOffset = Math.min(Math.abs(dy) * 0.3, 40);

              const c1x = x1 + curvature * sign;
              const c1y = y1 + vOffset;
              const c2x = x2 - curvature * sign;
              const c2y = y2 - vOffset;

              const d = `M ${x1} ${y1} C ${c1x} ${c1y} ${c2x} ${c2y} ${x2} ${y2}`;

              const isHighlighted = highlightedNode === e.to || highlightedNode === e.from;
              const isAnim = highlightedEdge && highlightedEdge.from === e.from && highlightedEdge.to === e.to;
              const cls = `edge ${isHighlighted ? "highlight" : ""} ${isAnim ? "animate" : ""}`;
              return (
                <path
                  key={i}
                  className={cls}
                  d={d}
                  markerEnd="url(#arrow)"
                />
              );
            })}
          </svg>

          {renderTree(root, highlightedNode, visitedSet || new Set(), pulsingNode)}
        </div>
      </div>
    </div>
  );
}
