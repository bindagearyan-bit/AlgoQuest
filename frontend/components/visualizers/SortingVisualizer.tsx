'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { VisualDebuggerConsole } from './VisualDebuggerConsole';
import { PixelButton } from '../ui/PixelButton';
import { Play, Pause, SkipForward, RotateCcw } from 'lucide-react';

interface SortStep {
  array: number[];
  activeIndices: number[];
  sortedStart: number;
  action: string;
  codeLine: string;
}

const INITIAL_ARRAY = [80, 25, 45, 12, 90, 60, 30, 50];

function generateBubbleSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const n = arr.length;
  const steps: SortStep[] = [
    {
      array: [...arr],
      activeIndices: [],
      sortedStart: n,
      action: `Initial unsorted array of ${n} elements. Starting Bubble Sort Pass 1.`,
      codeLine: 'for (int i = 0; i < n - 1; i++)',
    },
  ];

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      const a = arr[j];
      const b = arr[j + 1];
      if (a > b) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
        steps.push({
          array: [...arr],
          activeIndices: [j, j + 1],
          sortedStart: n - i,
          action: `Pass ${i + 1}: ${a} > ${b} -> Swapped index ${j} and ${j + 1}.`,
          codeLine: 'if (arr[j] > arr[j + 1]) swap(arr[j], arr[j + 1]);',
        });
      } else {
        steps.push({
          array: [...arr],
          activeIndices: [j, j + 1],
          sortedStart: n - i,
          action: `Pass ${i + 1}: ${a} <= ${b} -> Already in order, no swap.`,
          codeLine: 'j++; // elements already ordered',
        });
      }
    }
    if (!swapped) {
      steps.push({
        array: [...arr],
        activeIndices: [],
        sortedStart: 0,
        action: `No swaps in Pass ${i + 1} -> Early exit! Array is completely sorted.`,
        codeLine: 'if (!swapped) break; // Sorted!',
      });
      return steps;
    }
  }

  steps.push({
    array: [...arr],
    activeIndices: [],
    sortedStart: 0,
    action: `Bubble Sort complete! Final sorted array: [${arr.join(', ')}].`,
    codeLine: 'return arr; // O(N^2) worst, O(N) best',
  });
  return steps;
}

export const SortingVisualizer: React.FC = () => {
  const steps = useMemo(() => generateBubbleSortSteps(INITIAL_ARRAY), []);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const current = steps[stepIdx] || steps[0];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 650);
    return () => clearInterval(timer);
  }, [isPlaying, steps.length]);

  const maxVal = Math.max(...INITIAL_ARRAY);

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto">
      <div className="rounded-2xl bg-[#0d0b2e] border-4 border-[#00F0FF] p-6 sm:p-8 shadow-[0_0_25px_rgba(0,240,255,0.3)]">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
          <div>
            <span className="font-pixel text-xs text-[#00F0FF] block">BUBBLE SORT VISUALIZER</span>
            <span className="font-mono text-[11px] text-slate-400">
              Step {stepIdx + 1} / {steps.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <PixelButton
              variant="outline"
              size="sm"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
            >
              <RotateCcw size={14} className="mr-1" /> RESET
            </PixelButton>
            <PixelButton
              variant={isPlaying ? 'pink' : 'mint'}
              size="sm"
              onClick={() => setIsPlaying((p) => !p)}
              disabled={stepIdx >= steps.length - 1 && !isPlaying}
            >
              {isPlaying ? <Pause size={14} className="mr-1" /> : <Play size={14} className="mr-1" />}
              {isPlaying ? 'PAUSE' : 'PLAY'}
            </PixelButton>
            <PixelButton
              variant="gold"
              size="sm"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.min(steps.length - 1, p + 1));
              }}
              disabled={stepIdx >= steps.length - 1}
            >
              NEXT <SkipForward size={14} className="ml-1" />
            </PixelButton>
          </div>
        </div>

        {/* Bar & Tile Visualization */}
        <div className="flex items-end justify-center gap-2 sm:gap-4 h-56 px-2 pt-6 pb-2 bg-[#120f38] rounded-xl border border-[#00F0FF]/20">
          {current.array.map((val, idx) => {
            const isActive = current.activeIndices.includes(idx);
            const isSorted = idx >= current.sortedStart;
            const heightPct = Math.max(20, Math.round((val / maxVal) * 100));

            return (
              <div key={idx} className="flex flex-col items-center gap-2 flex-1 max-w-[60px]">
                <span className="font-pixel text-[10px] text-white">{val}</span>
                <div
                  className={`w-full rounded-t-lg border-2 transition-all duration-300 ${
                    isActive
                      ? 'bg-[#FF2FD4]/40 border-[#FF2FD4] shadow-[0_0_15px_#FF2FD4]'
                      : isSorted
                      ? 'bg-[#7FFFD4]/30 border-[#7FFFD4]'
                      : 'bg-[#00F0FF]/25 border-[#00F0FF]'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
                <span className="font-mono text-[10px] text-slate-400">[{idx}]</span>
              </div>
            );
          })}
        </div>
      </div>

      <VisualDebuggerConsole
        currentCodeLine={current.codeLine}
        activeIndices={current.activeIndices}
        values={current.array}
        pointerLeft={current.activeIndices[0] ?? 0}
        pointerRight={current.activeIndices[1] ?? current.array.length - 1}
        actionMessage={current.action}
      />
    </div>
  );
};
