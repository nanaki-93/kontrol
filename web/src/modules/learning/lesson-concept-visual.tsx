import { useId } from 'react';
import type { LessonVisual, VisualNode } from './lesson-visuals';

const WIDTH = 220, HEIGHT = 86;
function position(node: VisualNode) { return { x: 30 + node.column * 300, y: 30 + node.row * 145 }; }
function labelLines(text: string): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last && last.length + word.length < 26) lines[lines.length - 1] += ' ' + word;
    else lines.push(word);
  }
  return lines;
}
// Intersect the center-to-center line with each node boundary, keeping arrows outside boxes.
function connection(from: VisualNode, to: VisualNode) {
  const a = position(from), b = position(to);
  const dx = b.x - a.x, dy = b.y - a.y;
  const scale = Math.min(dx ? WIDTH / 2 / Math.abs(dx) : Infinity, dy ? HEIGHT / 2 / Math.abs(dy) : Infinity);
  return { x1: a.x + WIDTH / 2 + dx * scale, y1: a.y + HEIGHT / 2 + dy * scale,
    x2: b.x + WIDTH / 2 - dx * scale, y2: b.y + HEIGHT / 2 - dy * scale };
}

export function LessonConceptVisual({ visual }: { visual: LessonVisual }) {
  const marker = useId().replace(/:/g, '') + '-concept-arrow';
  const height = 145 * Math.max(...visual.nodes.map(node => node.row)) + HEIGHT + 60;
  const edges = visual.edges.map(edge => ({ edge, points: connection(
    visual.nodes.find(node => node.id === edge.from)!, visual.nodes.find(node => node.id === edge.to)!) }));
  return <figure className="lesson-diagram-card lesson-concept-visual">
    <h2>{visual.title}</h2>
    <figcaption className="lesson-diagram-caption">{visual.caption}</figcaption>
    <div className="lesson-diagram-canvas-wrap">
      <svg viewBox={`0 0 900 ${height}`} className="lesson-diagram-svg" role="img" aria-label={visual.title}>
        <title>{visual.title}</title><desc>{visual.caption} {visual.edges.map(edge => `${edge.from} → ${edge.to}: ${edge.label}`).join('. ')}</desc>
        <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--accent)" /></marker></defs>
        {edges.map(({ edge, points }, index) => <line key={index} {...points} stroke="var(--accent)" strokeWidth="2"
          strokeDasharray={edge.dashed ? '6 4' : undefined} markerEnd={`url(#${marker})`} />)}
        {visual.nodes.map((node, index) => {
          const { x, y } = position(node);
          return <g key={node.id}><title>{node.title}: {node.detail}</title>
            <rect x={x} y={y} width={WIDTH} height={HEIGHT} rx="10" fill="var(--surface)" stroke="var(--line-strong)" />
            <text x={x + 14} y={y + 23} className="svg-step-num-accent">{String(index + 1).padStart(2, '0')}</text>
            <text x={x + 14} y={y + 47} className="svg-node-title">{labelLines(node.title).map((line, i) => <tspan key={i} x={x + 14} dy={i ? 18 : 0}>{line}</tspan>)}</text>
          </g>;
        })}
        {/* Labels are drawn last, with a halo, so short edges between adjacent boxes stay readable. */}
        {edges.map(({ edge, points }, index) => <text key={index} x={(points.x1 + points.x2) / 2} y={(points.y1 + points.y2) / 2 - 9}
          textAnchor="middle" className="concept-edge-label">{edge.label}</text>)}
      </svg>
    </div>
    {/* Phones show the same map as an ordered list; the SVG needs ~680px to stay legible. */}
    <ol className="concept-visual-steps">{visual.nodes.map((node, index) => <li key={node.id}>
      <span className="concept-step-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <div><strong>{node.title}</strong><p>{node.detail}</p>
        {visual.edges.filter(edge => edge.from === node.id).map((edge, edgeIndex) => <p className="concept-step-link" key={edgeIndex}>
          → {edge.label}: {visual.nodes.find(target => target.id === edge.to)!.title}{edge.dashed ? ' (conditional or delayed)' : ''}</p>)}
      </div>
    </li>)}</ol>
    <details className="diagram-text-outline"><summary>Diagram explanation</summary>
      <ul>{visual.nodes.map(node => <li key={node.id}><strong>{node.title}:</strong> {node.detail}</li>)}</ul>
      <ul>{visual.edges.map((edge, index) => <li key={index}>{visual.nodes.find(node => node.id === edge.from)!.title} → {visual.nodes.find(node => node.id === edge.to)!.title}: {edge.label}{edge.dashed ? ' (delayed, conditional, or feedback)' : ''}</li>)}</ul>
    </details>
  </figure>;
}
