import { useEffect, useId, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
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
  const [activeIdx, setActiveIdx] = useState(0);
  useEffect(() => { setActiveIdx(0); }, [visual]);

  const safeIdx = visual.nodes.length ? Math.min(activeIdx, visual.nodes.length - 1) : 0;
  const activeNode = visual.nodes[safeIdx];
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

  const outgoing = activeNode ? visual.edges.filter(edge => edge.from === activeNode.id) : [];

  return <figure className="lesson-diagram-card lesson-concept-visual">
    <h2>{visual.title}</h2>
    <figcaption className="lesson-diagram-caption">{visual.caption}</figcaption>
    <div className="lesson-diagram-canvas-wrap">
      <svg viewBox={`0 0 900 ${height}`} className="lesson-diagram-svg" role="img" aria-label={visual.title}>
        <title>{visual.title}</title><desc>{visual.caption} {visual.edges.map(edge => `${edge.from} → ${edge.to}: ${edge.label}`).join('. ')}</desc>
        <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--accent)" /></marker></defs>
        {edges.map(({ edge, points }, index) => {
          const connected = !!activeNode && (edge.from === activeNode.id || edge.to === activeNode.id);
          return <line key={index} {...points} stroke="var(--accent)" strokeWidth={connected ? '2.4' : '1.75'}
            opacity={connected ? 1 : 0.38} strokeDasharray={edge.dashed ? '6 4' : undefined} markerEnd={`url(#${marker})`} />;
        })}
        {visual.nodes.map((node, index) => {
          const { x, y } = position(node);
          const active = index === safeIdx;
          return <g key={node.id} className={'concept-node' + (active ? ' is-active' : '')}
            role="button" tabIndex={0} aria-pressed={active} aria-label={`${node.title}. ${node.detail}`}
            onClick={() => setActiveIdx(index)}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setActiveIdx(index); }
              else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); setActiveIdx((index + 1) % visual.nodes.length); }
              else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); setActiveIdx((index - 1 + visual.nodes.length) % visual.nodes.length); }
            }}>
            <title>{node.title}: {node.detail}</title>
            <rect x={x} y={y} width={WIDTH} height={HEIGHT} rx="10"
              fill={active ? 'var(--learning-soft)' : 'var(--surface)'}
              stroke={active ? 'var(--learning-accent)' : 'var(--line-strong)'}
              strokeWidth={active ? '2' : '1'} />
            <text x={x + 14} y={y + 23} className="svg-step-num-accent">{String(index + 1).padStart(2, '0')}</text>
            <text x={x + 14} y={y + 47} className="svg-node-title">{labelLines(node.title).map((line, i) => <tspan key={i} x={x + 14} dy={i ? 18 : 0}>{line}</tspan>)}</text>
          </g>;
        })}
        {/* Labels are drawn last, with a halo, so short edges between adjacent boxes stay readable. */}
        {edges.map(({ edge, points }, index) => {
          const t = labelT[index];
          const connected = !!activeNode && (edge.from === activeNode.id || edge.to === activeNode.id);
          return <text key={index} x={points.x1 + (points.x2 - points.x1) * t} y={points.y1 + (points.y2 - points.y1) * t - 9}
            textAnchor="middle" opacity={connected ? 1 : 0.45} className="concept-edge-label">{edge.label}</text>;
        })}
      </svg>
    </div>
    {activeNode && <div className="concept-focus-bar" aria-live="polite">
      <div className="concept-focus-head">
        <span className="concept-focus-step">{String(safeIdx + 1).padStart(2, '0')} / {String(visual.nodes.length).padStart(2, '0')}</span>
        <strong>{activeNode.title}</strong>
        <div className="concept-focus-nav">
          <button type="button" className="icon-button" aria-label="Previous diagram step" disabled={safeIdx === 0}
            onClick={() => setActiveIdx(i => Math.max(0, i - 1))}><ArrowLeft size={14} /></button>
          <button type="button" className="icon-button" aria-label="Next diagram step" disabled={safeIdx >= visual.nodes.length - 1}
            onClick={() => setActiveIdx(i => Math.min(visual.nodes.length - 1, i + 1))}><ArrowRight size={14} /></button>
        </div>
      </div>
      <p className="concept-focus-detail">{activeNode.detail}</p>
      {outgoing.length > 0 && <div className="concept-focus-edges">{outgoing.map((edge, edgeIdx) => {
        const targetIdx = visual.nodes.findIndex(n => n.id === edge.to);
        const target = visual.nodes[targetIdx];
        if (!target) return null;
        return <button type="button" key={edgeIdx} className="concept-edge-pill" onClick={() => setActiveIdx(targetIdx)}>
          → {edge.label}: {target.title}{edge.dashed ? ' (conditional)' : ''}
        </button>;
      })}</div>}
    </div>}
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
