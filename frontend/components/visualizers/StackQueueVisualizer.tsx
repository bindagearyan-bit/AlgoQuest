'use client';

import React, { useState } from 'react';
import { PixelButton } from '../ui/PixelButton';
import { VisualDebuggerConsole } from './VisualDebuggerConsole';

export const StackQueueVisualizer: React.FC = () => {
  const [mode, setMode] = useState<'STACK' | 'QUEUE'>('STACK');
  const [stack, setStack] = useState<number[]>([15, 30, 45]);
  const [queue, setQueue] = useState<number[]>([10, 20, 30]);
  const [actionLog, setActionLog] = useState('Stack initialized with 3 elements (LIFO)');

  const pushStack = () => {
    if (stack.length >= 6) {
      setActionLog('STACK OVERFLOW PREVENTED! Max capacity (6) reached.');
      return;
    }
    const val = Math.floor(Math.random() * 90) + 10;
    setStack([val, ...stack]);
    setActionLog(`PUSH(${val}) added element to TOP of stack`);
  };

  const popStack = () => {
    if (stack.length === 0) {
      setActionLog('STACK UNDERFLOW PREVENTED! Stack is empty.');
      return;
    }
    const removed = stack[0];
    setStack(stack.slice(1));
    setActionLog(`POP() removed ${removed} from TOP of stack`);
  };

  const enqueueItem = () => {
    if (queue.length >= 6) {
      setActionLog('QUEUE OVERFLOW PREVENTED! Max capacity (6) reached.');
      return;
    }
    const val = Math.floor(Math.random() * 90) + 10;
    setQueue([...queue, val]);
    setActionLog(`ENQUEUE(${val}) added element to REAR of queue`);
  };

  const dequeueItem = () => {
    if (queue.length === 0) {
      setActionLog('QUEUE UNDERFLOW PREVENTED! Queue is empty.');
      return;
    }
    const removed = queue[0];
    setQueue(queue.slice(1));
    setActionLog(`DEQUEUE() removed ${removed} from FRONT of queue (FIFO)`);
  };

  const handleModeSwitch = (nextMode: 'STACK' | 'QUEUE') => {
    setMode(nextMode);
    setActionLog(
      nextMode === 'STACK'
        ? 'Switched to Stack mode (LIFO — Last-In, First-Out)'
        : 'Switched to Queue mode (FIFO — First-In, First-Out)'
    );
  };

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto">
      <div className="rounded-2xl bg-[#0d0b2e] border-4 border-[#00F0FF] p-6 sm:p-8 shadow-[0_0_25px_rgba(0,240,255,0.3)]">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleModeSwitch('STACK')}
              className={`px-3 py-1.5 rounded-lg font-pixel text-[10px] border-2 transition-all ${
                mode === 'STACK'
                  ? 'bg-[#00F0FF] text-[#0d0b2e] border-[#00F0FF]'
                  : 'bg-[#120f38] text-slate-300 border-slate-600'
              }`}
            >
              STACK (LIFO)
            </button>
            <button
              onClick={() => handleModeSwitch('QUEUE')}
              className={`px-3 py-1.5 rounded-lg font-pixel text-[10px] border-2 transition-all ${
                mode === 'QUEUE'
                  ? 'bg-[#00F0FF] text-[#0d0b2e] border-[#00F0FF]'
                  : 'bg-[#120f38] text-slate-300 border-slate-600'
              }`}
            >
              QUEUE (FIFO)
            </button>
          </div>

          {mode === 'STACK' ? (
            <div className="flex gap-2">
              <PixelButton variant="mint" size="sm" onClick={pushStack} disabled={stack.length >= 6}>
                + PUSH
              </PixelButton>
              <PixelButton variant="pink" size="sm" onClick={popStack} disabled={stack.length === 0}>
                - POP
              </PixelButton>
            </div>
          ) : (
            <div className="flex gap-2">
              <PixelButton variant="mint" size="sm" onClick={enqueueItem} disabled={queue.length >= 6}>
                + ENQUEUE
              </PixelButton>
              <PixelButton variant="pink" size="sm" onClick={dequeueItem} disabled={queue.length === 0}>
                - DEQUEUE
              </PixelButton>
            </div>
          )}
        </div>

        {mode === 'STACK' ? (
          <div className="flex flex-col items-center justify-end h-64 border-b-4 border-x-4 border-[#00F0FF] w-48 mx-auto p-2 gap-2 bg-[#120f38] rounded-b-xl">
            {stack.map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className={`w-full py-2.5 rounded text-center font-pixel text-xs border-2 ${
                  idx === 0
                    ? 'bg-[#FF2FD4]/20 border-[#FF2FD4] text-white shadow-[0_0_10px_#FF2FD4]'
                    : 'bg-[#1A1744] border-[#00F0FF]/50 text-[#00F0FF]'
                }`}
              >
                {item} {idx === 0 && <span className="text-[9px] text-[#FF2FD4]">(TOP)</span>}
              </div>
            ))}
            {stack.length === 0 && (
              <span className="text-slate-500 font-pixel text-[10px] my-auto">STACK EMPTY</span>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-start min-h-[120px] border-y-4 border-[#00F0FF] w-full max-w-xl mx-auto p-3 gap-3 bg-[#120f38] overflow-x-auto">
            {queue.map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className={`min-w-[82px] py-3 px-2 rounded text-center font-pixel text-xs border-2 ${
                  idx === 0
                    ? 'bg-[#7FFFD4]/20 border-[#7FFFD4] text-white shadow-[0_0_10px_#7FFFD4]'
                    : idx === queue.length - 1
                    ? 'bg-[#FF2FD4]/20 border-[#FF2FD4] text-white shadow-[0_0_10px_#FF2FD4]'
                    : 'bg-[#1A1744] border-[#00F0FF]/50 text-[#00F0FF]'
                }`}
              >
                <div>{item}</div>
                <div className="text-[8px] mt-1">
                  {idx === 0 ? 'FRONT' : idx === queue.length - 1 ? 'REAR' : `[${idx}]`}
                </div>
              </div>
            ))}
            {queue.length === 0 && (
              <span className="text-slate-500 font-pixel text-[10px] mx-auto">QUEUE EMPTY</span>
            )}
          </div>
        )}
      </div>

      <VisualDebuggerConsole
        currentCodeLine={
          mode === 'STACK'
            ? 'stack.push(val); // LIFO O(1) at TOP'
            : 'queue.enqueue(val); // FIFO O(1) at REAR, dequeue at FRONT'
        }
        activeIndices={[0]}
        values={mode === 'STACK' ? stack : queue}
        pointerLeft={0}
        pointerRight={mode === 'STACK' ? 0 : Math.max(0, queue.length - 1)}
        actionMessage={actionLog}
      />
    </div>
  );
};
