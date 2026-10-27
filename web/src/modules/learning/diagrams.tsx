import { useState } from 'react';
import { AlertTriangle, CheckCircle2, GitCompare, Network } from 'lucide-react';
import { getLessonDiagramSpec } from './diagram-specs';
import { parseExplanation } from './lesson-parser';

function truncateSvgText(text: string, max: number): string {
  return text.length > max ? text.slice(0, max - 1) + '…' : text;
}

export function LessonArchitectureDiagram({
  objectiveKey,
  title,
  topicID,
  explanation,
}: {
  objectiveKey?: string;
  title: string;
  topicID?: string;
  explanation: string;
}) {
  const [mode, setMode] = useState<'both' | 'production' | 'failure'>('both');
  const [activeNode, setActiveNode] = useState<number | null>(null);

  const parsedExp = parseExplanation(explanation);
  const spec = getLessonDiagramSpec(objectiveKey, title, topicID, parsedExp.mechanisms);

  const showFailure = mode === 'both' || mode === 'failure';
  const showProduction = mode === 'both' || mode === 'production';
  const svgHeight = mode === 'both' ? 306 : mode === 'production' ? 190 : 145;
  const prodYOffset = mode === 'both' ? 132 : 18;

  return (
    <div className="lesson-diagram-card">
      <div className="lesson-diagram-header">
        <div className="lesson-diagram-title-group">
          <div className="eyebrow">
            <Network size={13} /> VISUAL ARCHITECTURE &amp; CONTROL FLOW
          </div>
          <h3>{spec.title}</h3>
        </div>
        <div className="lesson-diagram-controls" role="group" aria-label="Diagram view mode">
          <button
            type="button"
            className={mode === 'both' ? 'selected' : ''}
            aria-pressed={mode === 'both'}
            onClick={() => setMode('both')}
          >
            <GitCompare size={13} /> Compare Paths
          </button>
          <button
            type="button"
            className={mode === 'production' ? 'selected' : ''}
            aria-pressed={mode === 'production'}
            onClick={() => setMode('production')}
          >
            <CheckCircle2 size={13} /> Production Flow
          </button>
          <button
            type="button"
            className={mode === 'failure' ? 'selected' : ''}
            aria-pressed={mode === 'failure'}
            onClick={() => setMode('failure')}
          >
            <AlertTriangle size={13} /> Failure Trace
          </button>
        </div>
      </div>

      <p className="lesson-diagram-caption">{spec.caption}</p>

      <div className="lesson-diagram-canvas-wrap">
        <svg
          viewBox={`0 0 960 ${svgHeight}`}
          className="lesson-diagram-svg"
          role="img"
          aria-label={spec.title}
        >
          <defs>
            <marker
              id="arrow-danger"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--red)" />
            </marker>
            <marker
              id="arrow-success"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--accent)" />
            </marker>
          </defs>

          {showFailure && (
            <g transform="translate(0, 12)">
              <rect
                x="16"
                y="0"
                width="928"
                height="98"
                rx="8"
                fill="var(--inset)"
                stroke="var(--red)"
                strokeOpacity="0.4"
                strokeDasharray="5 4"
              />
              <text x="32" y="22" className="svg-lane-label svg-lane-danger">
                ✗ FAILURE PATH — {spec.failureFlow.summary.toUpperCase()}
              </text>

              {spec.failureFlow.nodes.map((nodeText, idx) => {
                const x = 32 + idx * 310;
                const isLast = idx === 2;
                return (
                  <g key={idx}>
                    <rect
                      x={x}
                      y="34"
                      width="268"
                      height="50"
                      rx="6"
                      fill={isLast ? 'var(--red-soft)' : 'var(--surface)'}
                      stroke={isLast ? 'var(--red)' : 'var(--line-strong)'}
                      strokeWidth={isLast ? '1.5' : '1'}
                    />
                    <circle
                      cx={x + 20}
                      cy="59"
                      r="10"
                      fill="var(--red-soft)"
                      stroke="var(--red)"
                      strokeWidth="1"
                    />
                    <text x={x + 20} y="63" textAnchor="middle" className="svg-step-num-danger">
                      {idx + 1}
                    </text>
                    <text x={x + 38} y="63" className="svg-node-title">
                      {truncateSvgText(nodeText, 31)}
                    </text>

                    {idx < 2 && (
                      <line
                        x1={x + 272}
                        y1="59"
                        x2={x + 304}
                        y2="59"
                        stroke="var(--red)"
                        strokeWidth="1.75"
                        strokeDasharray="4 3"
                        markerEnd="url(#arrow-danger)"
                      />
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {showProduction && (
            <g transform={`translate(0, ${prodYOffset})`}>
              <rect
                x="16"
                y="0"
                width="928"
                height="158"
                rx="8"
                fill="var(--inset)"
                stroke="var(--green-line)"
                strokeWidth="1.25"
              />
              <text x="32" y="24" className="svg-lane-label svg-lane-success">
                ✓ PRODUCTION ARCHITECTURE — {spec.productionFlow.summary.toUpperCase()}
              </text>

              {spec.productionFlow.nodes.map((node, idx) => {
                const x = 28 + idx * 230;
                const selected = activeNode === idx;
                return (
                  <g
                    key={idx}
                    className="svg-interactive-node"
                    onClick={() => setActiveNode(selected ? null : idx)}
                  >
                    <rect
                      x={x}
                      y="38"
                      width="196"
                      height="104"
                      rx="7"
                      fill={selected ? 'var(--accent-soft)' : 'var(--surface)'}
                      stroke={selected ? 'var(--accent)' : idx === 3 ? 'var(--green)' : 'var(--line-strong)'}
                      strokeWidth={selected || idx === 3 ? '1.75' : '1.1'}
                    />
                    <rect
                      x={x + 12}
                      y="48"
                      width="24"
                      height="20"
                      rx="4"
                      fill={idx === 3 ? 'var(--green-soft)' : 'var(--accent-soft)'}
                    />
                    <text
                      x={x + 24}
                      y="62"
                      textAnchor="middle"
                      className={idx === 3 ? 'svg-step-num-success' : 'svg-step-num-accent'}
                    >
                      0{idx + 1}
                    </text>

                    <rect
                      x={x + 44}
                      y="48"
                      width="140"
                      height="20"
                      rx="4"
                      fill="var(--inset)"
                    />
                    <text x={x + 114} y="61" textAnchor="middle" className="svg-node-tag">
                      {truncateSvgText(node.tag, 20)}
                    </text>

                    <text x={x + 12} y="92" className="svg-node-title">
                      {truncateSvgText(node.title, 23)}
                    </text>
                    <text x={x + 12} y="114" className="svg-node-subtitle">
                      {truncateSvgText(node.subtitle, 27)}
                    </text>

                    {idx < 3 && (
                      <g>
                        <line
                          x1={x + 198}
                          y1="90"
                          x2={x + 226}
                          y2="90"
                          stroke="var(--accent)"
                          strokeWidth="1.75"
                          markerEnd="url(#arrow-success)"
                        />
                        <text
                          x={x + 212}
                          y="78"
                          textAnchor="middle"
                          className="svg-edge-label"
                        >
                          {truncateSvgText(spec.productionFlow.edges[idx], 13)}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {activeNode !== null && parsedExp.mechanisms[activeNode] && (
        <div className="diagram-node-inspector">
          <div className="row-spread">
            <strong>
              Stage 0{activeNode + 1}: {parsedExp.mechanisms[activeNode].title}
            </strong>
            <button
              type="button"
              className="text-link"
              onClick={() => setActiveNode(null)}
            >
              Close detail
            </button>
          </div>
          <p className="muted">{parsedExp.mechanisms[activeNode].body}</p>
        </div>
      )}
    </div>
  );
}
