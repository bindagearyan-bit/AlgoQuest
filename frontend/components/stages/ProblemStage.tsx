'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { PixelCard } from '../ui/PixelCard';
import { CodeEditor } from './CodeEditor';
import { judge0Api } from '@/lib/api/judge0';
import { useStageStore } from '@/lib/store/stageStore';
import { Alert, AlertDescription } from '@/components/ui/8bit/alert';
import { Swords, CheckCircle2, XCircle, Terminal } from 'lucide-react';

interface ProblemStageProps {
  title: string;
  stageType: 'EASY_PROBLEM' | 'MEDIUM_PROBLEM' | 'BOSS';
  content: {
    problemId?: number;
    problemTitle?: string;
    description?: string;
    starterCode?: any;
    testCases?: Array<{ input: string; expectedOutput: string }>;
  };
  onComplete: () => void;
  isCompleting?: boolean;
}

export const ProblemStage: React.FC<ProblemStageProps> = ({
  title,
  stageType,
  content,
  onComplete,
  isCompleting = false,
}) => {
  const { activeLanguage, codeByLanguage } = useStageStore();
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<any[] | null>(null);
  const [executionMessage, setExecutionMessage] = useState<string | null>(null);

  const runCode = async (): Promise<boolean> => {
    setIsRunning(true);
    setExecutionMessage('Transmitting payload to Judge0 Execution Sandbox...');
    const sourceCode = codeByLanguage[activeLanguage] || '';

    if (!sourceCode.trim()) {
      setExecutionMessage('❌ Please write a solution before running or submitting.');
      setIsRunning(false);
      return false;
    }

    try {
      const res = await judge0Api.executeCode(content.problemId || 1, activeLanguage, sourceCode);
      if (res) {
        setTestResults(res.results || []);
        if (res.allPassed) {
          setExecutionMessage('🎉 All test cases passed! Ready to submit quest.');
          return true;
        }
        setExecutionMessage('❌ Some test cases failed. Inspect trace output below.');
        return false;
      }
      setExecutionMessage('❌ No execution response received from sandbox.');
      return false;
    } catch (e: any) {
      const errMsg = e?.response?.data?.message || e?.message || 'Code execution sandbox unavailable.';
      setTestResults([]);
      setExecutionMessage(`❌ ${errMsg}`);
      return false;
    } finally {
      setIsRunning(false);
    }
  };

  const submitQuest = async () => {
    const passed = await runCode();
    if (passed) {
      onComplete();
    }
  };

  const isBoss = stageType === 'BOSS';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Epic Boss Arena Visual Banner */}
      {isBoss && (
        <div className="relative w-full h-44 sm:h-56 rounded-2xl border-4 border-[#FF2FD4] overflow-hidden shadow-[0_0_25px_rgba(255,47,212,0.4)]">
          <Image
            src="/images/boss-arena.png"
            alt="Dungeon Boss Arena"
            fill
            priority
            className="object-cover"
            style={{ imageRendering: 'pixelated' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09081f] via-transparent to-transparent flex items-end p-4">
            <span className="font-pixel text-[10px] text-[#FFD54F] bg-black/80 px-3 py-1 rounded-md border border-[#FFD54F]">
              👑 FINAL BIOME BOSS GAUNTLET
            </span>
          </div>
        </div>
      )}

      {/* Problem Header */}
      <PixelCard variant={isBoss ? 'gold' : 'parchment'}>
        <div className="flex items-center gap-3 mb-4">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center border-2 border-[#1B2A4A] shadow-[2px_2px_0_#1B2A4A] ${
              isBoss
                ? 'bg-[#FF6FA0] text-white'
                : 'bg-[#8B7FD9] text-white'
            }`}
          >
            <Swords size={24} />
          </div>
          <div>
            <span
              className={`font-pixel text-[10px] tracking-wider uppercase ${
                isBoss ? 'text-[#B45309]' : 'text-[#2E7D32]'
              }`}
            >
              {stageType.replace('_', ' ')} : ARENA BATTLE
            </span>
            <h2 className="font-pixel text-sm sm:text-base text-[#1A2744] mt-0.5">{title}</h2>
          </div>
        </div>

        {/* Description */}
        <p className="font-body text-sm sm:text-base text-[#1A2744] leading-relaxed mb-6">
          {content.description ||
            'Read the problem specifications carefully, analyze the constraints, and write your algorithm solution in the editor below.'}
        </p>

        {/* Code Editor */}
        <CodeEditor
          starterCode={content.starterCode}
          onRun={runCode}
          onSubmit={submitQuest}
          isRunning={isRunning || isCompleting}
          submitLabel={
            isBoss
              ? 'SUBMIT QUEST (+100 XP)'
              : stageType === 'MEDIUM_PROBLEM'
              ? 'SUBMIT QUEST (+50 XP)'
              : 'SUBMIT QUEST (+30 XP)'
          }
        />

        {/* Execution Output Console */}
        {testResults && (
          <div className="mt-6 p-4 rounded-xl bg-[#09081f] border border-[#00F0FF]/30 text-white font-mono text-xs space-y-3">
            <div className="flex items-center gap-2 text-[11px] font-pixel text-[#00F0FF]">
              <Terminal size={14} />
              <span>JUDGE0 BENCHMARK RESULTS:</span>
            </div>

            {executionMessage && (
              <div className="px-1">
                <Alert className="bg-[#121032] text-amber-200 border-none">
                  <AlertDescription className="font-pixel text-[10px] text-amber-200 leading-relaxed">
                    {executionMessage}
                  </AlertDescription>
                </Alert>
              </div>
            )}

            <div className="space-y-2">
              {testResults.map((tc, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    tc.passed
                      ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                      : 'border-rose-500/40 bg-rose-950/30 text-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {tc.passed ? <CheckCircle2 size={16} className="shrink-0" /> : <XCircle size={16} className="shrink-0" />}
                    <span className="break-all">Test Case #{idx + 1}: Input: {tc.input}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] shrink-0">
                    <span>Expected: {tc.expected}</span>
                    <span>Actual: {tc.actual}</span>
                    {tc.runtimeMs && <span className="opacity-60">{tc.runtimeMs}ms</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </PixelCard>
    </div>
  );
};

