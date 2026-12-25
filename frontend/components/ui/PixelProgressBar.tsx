'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { Progress } from '@/components/ui/8bit/progress';

interface PixelProgressBarProps {
  current: number;
  total: number;
  className?: string;
  showLabel?: boolean;
}

export const PixelProgressBar: React.FC<PixelProgressBarProps> = ({
  current,
  total,
  className,
  showLabel = false,
}) => {
  const safeTotal = Math.max(1, total);
  const percent = Math.max(0, Math.min(100, Math.round((current / safeTotal) * 100)));

  return (
    <div className={cn('w-full', className)}>
      {showLabel && (
        <div className="flex justify-between items-center mb-2 text-[10px] font-pixel text-[#1A2744]">
          <span>PROGRESS</span>
          <span>{current} / {total}</span>
        </div>
      )}
      <div className="px-1">
        <Progress
          value={percent}
          variant="retro"
          className="h-4 bg-slate-200/80"
          progressBg="bg-[#4CAF50]"
        />
      </div>
    </div>
  );
};
