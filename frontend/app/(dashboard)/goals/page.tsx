'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { gamificationApi } from '@/lib/api/gamification';
import { useUser } from '@/lib/hooks/useUser';
import { PixelCard } from '@/components/ui/PixelCard';
import { Progress } from '@/components/ui/8bit/progress';
import { Skeleton } from '@/components/ui/8bit/skeleton';
import { Flame, Trophy, Award, CheckCircle2, Zap } from 'lucide-react';

export default function GoalsPage() {
  const { user } = useUser();
  const { data: badges, isLoading } = useQuery({
    queryKey: ['badges'],
    queryFn: () => gamificationApi.getBadges(),
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="text-center space-y-2 bg-[#111633]/85 backdrop-blur-sm border-2 border-[#FFD54F]/60 rounded-2xl p-5 shadow-[4px_4px_0_#0B0F24]">
        <span className="font-pixel text-[10px] text-[#FFD54F] uppercase">
          QUEST JOURNAL
        </span>
        <h1 className="font-pixel text-lg sm:text-2xl text-white drop-shadow-[2px_2px_0_#0B0F24]">
          DAILY GOALS & ACHIEVEMENTS
        </h1>
        <p className="font-body text-xs sm:text-sm text-slate-200 max-w-md mx-auto">
          Complete daily tasks to maintain your streak flame and collect legendary dungeon trophies.
        </p>
      </div>

      {/* Daily XP Target */}
      <PixelCard variant="blue">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center border-2 border-[#1A2744]">
            <Flame size={20} />
          </div>
          <div>
            <span className="font-pixel text-[9px] text-[#7FFFD4] uppercase">DAILY PROGRESS</span>
            <h2 className="font-pixel text-xs sm:text-sm text-white">50 XP DAILY TARGET</h2>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between font-pixel text-xs text-slate-100">
            <span>TODAY&apos;S HARVEST</span>
            <span>{Math.min(50, user?.xp || 0)} / 50 XP</span>
          </div>
          <div className="px-1">
            <Progress
              value={Math.min(100, ((user?.xp || 0) / 50) * 100)}
              variant="retro"
              className="h-4 bg-slate-800"
              progressBg="bg-[#7FFFD4]"
            />
          </div>
        </div>

        <p className="font-body text-xs text-slate-200">
          Complete any 2 theory stages or 1 problem stage to fill today's meter and extend your streak!
        </p>
      </PixelCard>

      {/* Achievements Roster */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 bg-[#111633]/85 px-4 py-2 rounded-xl border border-[#FFD54F]/50">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h2 className="font-pixel text-xs sm:text-sm text-white uppercase">
            DUNGEON MEDALS & BADGES
          </h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <PixelCard key={i} variant="white" className="flex items-start gap-4">
                <Skeleton className="w-12 h-12 shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </PixelCard>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(badges || []).map((badge: any) => (
              <PixelCard
                key={badge.id}
                variant="white"
                className={`flex items-start gap-4 transition-all ${
                  badge.isUnlocked
                    ? 'border-amber-300 bg-amber-50/20'
                    : 'border-slate-200 opacity-50 bg-slate-50'
                }`}
              >
                <div className="text-3xl shrink-0 p-2 rounded-xl bg-white border border-slate-200 shadow-sm">
                  {badge.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-pixel text-xs text-[#1A2744]">{badge.title}</h3>
                    {badge.isUnlocked && (
                      <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                    )}
                  </div>
                  <p className="font-body text-xs text-slate-600 leading-relaxed">
                    {badge.description}
                  </p>
                  <span className="font-pixel text-[8px] text-[#8B7FD9] block mt-2">
                    {badge.isUnlocked ? 'UNLOCKED' : 'LOCKED IN DUNGEON'}
                  </span>
                </div>
              </PixelCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

