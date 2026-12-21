'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { gamificationApi } from '@/lib/api/gamification';
import { Trophy, Flame } from 'lucide-react';

const LEAGUES = [
  { id: 'BRONZE', label: 'Bronze' },
  { id: 'SILVER', label: 'Silver' },
  { id: 'GOLD', label: 'Gold' },
  { id: 'DIAMOND', label: 'Diamond' },
] as const;

export default function LeaderboardPage() {
  const [league, setLeague] = useState<'BRONZE' | 'SILVER' | 'GOLD' | 'DIAMOND'>('BRONZE');

  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ['leaderboard', league],
    queryFn: () => gamificationApi.getLeaderboard(league),
  });

  const activeLeagueLabel = LEAGUES.find((l) => l.id === league)?.label || 'Bronze';
  const rows = leaderboard || [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Page Header & League Switcher */}
      <header className="bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl p-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-mono text-xs text-[#7A8296]">
            <Trophy size={15} strokeWidth={1.5} className="text-[#E5B94C]" />
            <span>Weekly Guild Standings</span>
          </div>
          <h1 className="font-pixel text-xl sm:text-2xl text-[#EEF0F5] leading-tight">
            Guild Hall Rankings
          </h1>
          <p className="font-body text-sm text-[#A3A9B8] max-w-md">
            Division standings reset every Sunday at 00:00 UTC. Top learners earn bonus gems.
          </p>
        </div>

        {/* League Segmented Tabs */}
        <div
          role="tablist"
          aria-label="League divisions"
          className="inline-flex p-1 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/10 self-start md:self-auto"
        >
          {LEAGUES.map((item) => {
            const isActive = league === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setLeague(item.id)}
                className={`h-9 px-3.5 rounded-md font-body text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? 'bg-[#E5B94C] text-[#11141C]'
                    : 'text-[#A3A9B8] hover:text-[#EEF0F5] hover:bg-[#232836]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Standings Board */}
      <section className="bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EEF0F5]/10 flex items-center justify-between gap-4">
          <h2 className="font-body text-base font-semibold text-[#EEF0F5]">
            {activeLeagueLabel} division roster
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#7A8296]">
            {rows.length} {rows.length === 1 ? 'hero' : 'heroes'}
          </span>
        </div>

        {isLoading ? (
          <div className="py-12 text-center font-mono text-xs text-[#7A8296]">
            Loading division standings...
          </div>
        ) : rows.length === 0 ? (
          <div className="py-12 text-center font-body text-sm text-[#A3A9B8]">
            No players ranked in the {activeLeagueLabel} division yet.
          </div>
        ) : (
          <div>
            {/* Column Labels */}
            <div className="grid grid-cols-12 px-6 py-2.5 bg-[#0B0D14]/70 border-b border-[#EEF0F5]/10 font-mono text-xs text-[#7A8296]">
              <div className="col-span-2 sm:col-span-1">Rank</div>
              <div className="col-span-6 sm:col-span-7">Hero</div>
              <div className="col-span-2 text-right">Streak</div>
              <div className="col-span-2 text-right">XP</div>
            </div>

            <div className="divide-y divide-[#EEF0F5]/10">
              {rows.map((entry: any, idx: number) => {
                const rank = idx + 1;
                const isTop3 = rank <= 3;
                const rankClass =
                  rank === 1
                    ? 'text-[#E5B94C]'
                    : rank === 2
                    ? 'text-[#CBD5E1]'
                    : rank === 3
                    ? 'text-[#D49A6A]'
                    : 'text-[#7A8296]';

                return (
                  <div
                    key={entry.id || idx}
                    className={`grid grid-cols-12 items-center px-6 py-3.5 transition-colors duration-150 ${
                      isTop3 ? 'bg-[#1A1E28]/75' : 'hover:bg-[#1A1E28]/45'
                    }`}
                  >
                    <div className={`col-span-2 sm:col-span-1 font-mono text-xs font-medium tabular-nums ${rankClass}`}>
                      #{String(rank).padStart(2, '0')}
                    </div>

                    <div className="col-span-6 sm:col-span-7 flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/12 flex items-center justify-center font-mono text-xs text-[#EEF0F5] shrink-0">
                        {(entry.username || 'AQ').slice(0, 2).toUpperCase()}
                      </div>
                      <span className="font-body text-sm font-medium text-[#EEF0F5] truncate">
                        {entry.username}
                      </span>
                    </div>

                    <div className="col-span-2 flex items-center justify-end gap-1.5 font-mono text-xs tabular-nums text-[#A3A9B8]">
                      <Flame size={14} strokeWidth={1.5} className="text-[#D97706] shrink-0" />
                      <span>{entry.streakCount || 0}d</span>
                    </div>

                    <div
                      className={`col-span-2 text-right font-mono text-xs font-medium tabular-nums ${
                        rank === 1 ? 'text-[#E5B94C]' : 'text-[#EEF0F5]'
                      }`}
                    >
                      {Number(entry.xp || 0).toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
