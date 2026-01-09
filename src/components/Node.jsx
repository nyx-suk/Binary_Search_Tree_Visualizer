export default function Node({ value, x, y, highlight, visited, pulse }) {
  const baseClass = visited ? 'node visited' : (highlight ? 'node active' : 'node default');
  const cls = `${baseClass} ${pulse ? 'pulse' : ''}`.trim();
  return (
    <div
      className={cls}
      style={{ transform: `translate(${x}px, ${y}px)`, zIndex: 2 }}
    >
      <div className="node-content">{value}</div>
    </div>
  );
}
