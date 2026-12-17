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

  // Offset edge-label interpolation (0.34 / 0.66) if two midpoints sit within 30 px.
  const labelT = edges.map(() => 0.5);
  for (let i = 0; i < edges.length; i++) {
    const a = edges[i].points;
    const ax = (a.x1 + a.x2) / 2, ay = (a.y1 + a.y2) / 2 - 9;
    for (let j = i + 1; j < edges.length; j++) {
      const b = edges[j].points;
      const bx = (b.x1 + b.x2) / 2, by = (b.y1 + b.y2) / 2 - 9;
      if (Math.hypot(ax - bx, ay - by) < 30) {
        if (labelT[i] === 0.5) labelT[i] = 0.34;
        labelT[j] = 0.66;
      }
    }
  }

  return <figure className="lesson-diagram-card lesson-concept-visual">
    <figcaption className="lesson-diagram-caption">
      <strong>{visual.title}</strong> {visual.caption}
    </figcaption>
    <div className="lesson-diagram-canvas-wrap">
      <svg viewBox={`0 0 900 ${height}`} className="lesson-diagram-svg" role="img" aria-label={visual.title}>
        <title>{visual.title}</title><desc>{visual.caption} {visual.edges.map(edge => `${edge.from} → ${edge.to}: ${edge.label}`).join('. ')}</desc>
        <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--accent)" /></marker></defs>
        {edges.map(({ edge, points }, index) => {
          return <line key={index} {...points} stroke="var(--accent)" strokeWidth="1.75" strokeDasharray={edge.dashed ? '6 4' : undefined} markerEnd={`url(#${marker})`} />;
        })}
        {visual.nodes.map((node, index) => {
          const { x, y } = position(node);
          return <g key={node.id}>
            <title>{node.title}: {node.detail}</title>
            <rect x={x} y={y} width={WIDTH} height={HEIGHT} rx="10"
              fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="1.5" />
            <text x={x + 14} y={y + 23} className="svg-step-num-accent">{String.fromCharCode(65 + index)}</text>
            <text x={x + 14} y={y + 47} className="svg-node-title">{labelLines(node.title).map((line, i) => <tspan key={i} x={x + 14} dy={i ? 18 : 0}>{line}</tspan>)}</text>
          </g>;
        })}
        {/* Labels are drawn last, with a halo, so short edges between adjacent boxes stay readable. */}
        {edges.map(({ edge, points }, index) => {
          const t = labelT[index];
          return <text key={index} x={points.x1 + (points.x2 - points.x1) * t} y={points.y1 + (points.y2 - points.y1) * t - 9}
            textAnchor="middle" className="concept-edge-label">{edge.label}</text>;
        })}
      </svg>
    </div>
    <dl className="figure-key">
      {visual.nodes.map((node, index) => <div key={node.id}>
        <dt><span aria-hidden="true">{String.fromCharCode(65 + index)}</span> {node.title}</dt>
        <dd>{node.detail}</dd>
        {visual.edges.filter(edge => edge.from === node.id).map((edge, i) =>
          <dd key={i} className="figure-relation">{edge.label} → {visual.nodes.find(n => n.id === edge.to)?.title}
            {edge.dashed ? ' (conditional or delayed)' : ''}</dd>)}
      </div>)}
    </dl>
  </figure>;
}
