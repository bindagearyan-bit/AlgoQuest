'use client';

import React, { useState } from 'react';
import { PixelButton } from '../ui/PixelButton';
import { VisualDebuggerConsole } from './VisualDebuggerConsole';

interface BfsStep {
  current: string | null;
  visited: string[];
  queue: string[];
  action: string;
}

const ADJACENCY: Record<string, string[]> = {
  A: ['B', 'C'],
  B: ['A', 'D'],
  C: ['A', 'D'],
  D: ['B', 'C'],
};

const NODE_POS: Record<string, { x: number; y: number }> = {
  A: { x: 80, y: 90 },
  B: { x: 200, y: 35 },
  C: { x: 200, y: 145 },
  D: { x: 320, y: 90 },
};

const EDGES: Array<[string, string]> = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'D'],
  ['C', 'D'],
];

function buildBfsSteps(): BfsStep[] {
  const visited: string[] = ['A'];
  const queue: string[] = ['A'];
  const steps: BfsStep[] = [
    {
      current: 'A',
      visited: [...visited],
      queue: [...queue],
      action: 'Initialize BFS at start node A: mark A visited, enqueue A.',
    },
  ];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const neighbors = ADJACENCY[curr] || [];
    const newlyDiscovered: string[] = [];

    for (const n of neighbors) {
      if (!visited.includes(n)) {
        visited.push(n);
        queue.push(n);
        newlyDiscovered.push(n);
      }
    }

    steps.push({
      current: curr,
      visited: [...visited],
      queue: [...queue],
      action:
        newlyDiscovered.length > 0
          ? `Dequeue ${curr}: discovered neighbors [${newlyDiscovered.join(', ')}] -> enqueued.`
          : `Dequeue ${curr}: all neighbors already visited.`,
    });
  }

  return steps;
}

const BFS_STEPS = buildBfsSteps();

export const GraphVisualizer: React.FC = () => {
  const [stepIdx, setStepIdx] = useState(0);
  const currentStep = BFS_STEPS[stepIdx] || BFS_STEPS[0];
  const nodeKeys = ['A', 'B', 'C', 'D'];

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto">
      <div className="rounded-2xl bg-[#0d0b2e] border-4 border-[#00F0FF] p-6 sm:p-8 shadow-[0_0_25px_rgba(0,240,255,0.3)]">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
          <div>
            <span className="font-pixel text-xs text-[#00F0FF] block">BFS GRAPH EXPLORATION</span>
            <span className="font-mono text-[11px] text-slate-400">
              Queue Frontier: [{currentStep.queue.join(', ') || 'EMPTY'}]
            </span>
          </div>
          <div className="flex gap-2">
            <PixelButton variant="outline" size="sm" onClick={() => setStepIdx(0)}>
              RESET
            </PixelButton>
            <PixelButton
              variant="mint"
              size="sm"
              onClick={() => setStepIdx((i) => Math.min(BFS_STEPS.length - 1, i + 1))}
              disabled={stepIdx >= BFS_STEPS.length - 1}
            >
              STEP BFS
            </PixelButton>
          </div>
        </div>

        {/* SVG Graph with Edges & Nodes */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 py-4">
          <svg viewBox="0 0 400 180" className="w-full max-w-md h-44 bg-[#120f38] rounded-xl border border-[#00F0FF]/20">
            {EDGES.map(([u, v]) => {
              const p1 = NODE_POS[u];
              const p2 = NODE_POS[v];
              const activeEdge =
                currentStep.visited.includes(u) && currentStep.visited.includes(v);
              return (
                <line
                  key={`${u}-${v}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={activeEdge ? '#FF2FD4' : '#00F0FF'}
                  strokeOpacity={activeEdge ? 0.9 : 0.35}
                  strokeWidth={activeEdge ? 3 : 2}
                />
              );
            })}
            {nodeKeys.map((node) => {
              const pos = NODE_POS[node];
              const isDiscovered = currentStep.visited.includes(node);
              const isCurrent = currentStep.current === node;
              return (
                <g key={node}>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={22}
                    fill={isCurrent ? '#FF2FD4' : isDiscovered ? '#1A1744' : '#120f38'}
                    stroke={isDiscovered ? '#FF2FD4' : '#00F0FF'}
                    strokeWidth={3}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    className="font-pixel text-xs"
                  >
                    {node}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="bg-[#120f38] border border-[#00F0FF]/30 rounded-xl p-4 font-mono text-xs text-slate-300 space-y-1">
            <div className="font-pixel text-[10px] text-[#00F0FF] mb-2">ADJACENCY LIST</div>
            {nodeKeys.map((k) => (
              <div key={k}>
                <span className="text-[#FF2FD4] font-bold">{k}</span> → [{ADJACENCY[k].join(', ')}]
              </div>
            ))}
          </div>
        </div>
      </div>

      <VisualDebuggerConsole
        currentCodeLine="const u = queue.shift(); for (const v of adj[u]) if (!visited.has(v)) { visited.add(v); queue.push(v); }"
        activeIndices={currentStep.visited.map((n) => nodeKeys.indexOf(n))}
        values={[1, 2, 3, 4]}
        pointerLeft={0}
        pointerRight={Math.max(0, currentStep.visited.length - 1)}
        actionMessage={currentStep.action}
      />
    </div>
  );
};
