'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { arcadeApi } from '@/lib/api/arcade';
import {
  Gamepad2,
  Trophy,
  Play,
  Flame,
  Heart,
  KeyRound,
  Layers,
  Users,
  ArrowRight,
} from 'lucide-react';

export default function ArcadeHubPage() {
  const [streakInfo, setStreakInfo] = useState<any>({ currentStreak: 0, longestStreak: 0 });
  const [todayData, setTodayData] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    Promise.all([
      arcadeApi.getUserStreakInfo(),
      arcadeApi.getTodayDungeon(),
      arcadeApi.getDailyLeaderboard(undefined, false, 3),
    ])
      .then(([streakRes, todayRes, lbRes]) => {
        if (streakRes) setStreakInfo(streakRes);
        if (todayRes) setTodayData(todayRes);
        if (lbRes) setLeaderboard(lbRes);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const formatCountdown = (secs: number) => {
    if (!secs) return '00h 00m';
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
  };

  const formatTime = (seconds: number) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header + Streak Summary */}
      <header className="bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-mono text-xs text-[#7A8296]">
            <Gamepad2 size={15} strokeWidth={1.5} className="text-[#38BDF8]" />
            <span>AlgoQuest Arcade</span>
          </div>
          <h1 className="font-pixel text-xl sm:text-2xl text-[#EEF0F5] leading-tight">
            Dungeon Arcade
          </h1>
          <p className="font-body text-sm text-[#A3A9B8] max-w-xl">
            Take a 3-minute logic run between syllabus stages. Shared daily dungeon resets globally at 00:00 UTC.
          </p>
        </div>

        {/* Clean Streak Counter */}
        <div className="bg-[#1A1E28] border border-[#E5B94C]/35 rounded-lg px-5 py-3.5 flex items-center gap-4 self-start md:self-auto shrink-0">
          <div className="w-9 h-9 rounded-lg bg-[#E5B94C]/12 border border-[#E5B94C]/30 flex items-center justify-center text-[#E5B94C]">
            <Flame size={18} strokeWidth={1.5} />
          </div>
          <div>
            <div className="font-body text-xs text-[#A3A9B8]">Daily escape streak</div>
            <div className="font-mono text-xl font-medium tabular-nums text-[#EEF0F5]">
              {streakInfo.currentStreak || 0} days
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Primary Card: Daily Escape Room */}
        <section className="lg:col-span-2 bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#EEF0F5]/10">
            <div>
              <h2 className="font-body text-lg font-semibold text-[#EEF0F5]">
                Daily Algorithm Escape Room
              </h2>
              <p className="font-body text-xs text-[#7A8296]">
                10 sequential DSA puzzles with zero code typing
              </p>
            </div>
            <span className="font-mono text-xs text-[#38BDF8] bg-[#38BDF8]/10 border border-[#38BDF8]/25 px-2.5 py-1 rounded self-start sm:self-center">
              Flagship daily run
            </span>
          </div>

          {/* Moment: Crisp 3-Room Sequence Preview */}
          <div className="rounded-lg bg-[#0B0D14] border border-[#EEF0F5]/12 p-6 space-y-5">
            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
              <div className="rounded-lg bg-[#11141C] border border-[#38BDF8]/40 p-3 text-center space-y-1.5">
                <div className="font-mono text-xs text-[#38BDF8]">Room 01</div>
                <div className="flex justify-center text-[#EEF0F5]">
                  <KeyRound size={18} strokeWidth={1.5} />
                </div>
                <div className="font-body text-xs font-medium text-[#A3A9B8]">Arrays</div>
              </div>

              <div className="rounded-lg bg-[#11141C] border border-[#E5B94C]/40 p-3 text-center space-y-1.5">
                <div className="font-mono text-xs text-[#E5B94C]">Room 03</div>
                <div className="flex justify-center text-[#EEF0F5]">
                  <Layers size={18} strokeWidth={1.5} />
                </div>
                <div className="font-body text-xs font-medium text-[#A3A9B8]">Stacks</div>
              </div>

              <div className="rounded-lg bg-[#11141C] border border-[#4CC38A]/40 p-3 text-center space-y-1.5">
                <div className="font-mono text-xs text-[#4CC38A]">Room 05</div>
                <div className="flex justify-center text-[#EEF0F5]">
                  <Users size={18} strokeWidth={1.5} />
                </div>
                <div className="font-body text-xs font-medium text-[#A3A9B8]">Queues</div>
              </div>
            </div>

            <p className="font-body text-sm text-center text-[#A3A9B8]">
              A new shared dungeon unlocks every day at 00:00 UTC
            </p>
          </div>

          {/* Room Rules / Format Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/10">
              <div className="font-body text-xs text-[#7A8296]">Timer</div>
              <div className="font-mono text-sm tabular-nums text-[#EEF0F5]">180s</div>
            </div>
            <div className="p-3 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/10">
              <div className="font-body text-xs text-[#7A8296]">Controls</div>
              <div className="font-mono text-sm text-[#EEF0F5]">1–2 taps</div>
            </div>
            <div className="p-3 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/10">
              <div className="font-body text-xs text-[#7A8296]">Reward</div>
              <div className="font-mono text-sm tabular-nums text-[#EEF0F5]">50–200 XP</div>
            </div>
            <div className="p-3 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/10">
              <div className="font-body text-xs text-[#7A8296]">Lives</div>
              <div className="font-mono text-sm tabular-nums text-[#EEF0F5]">5 room hearts</div>
            </div>
          </div>

          <p className="font-body text-sm text-[#A3A9B8] leading-relaxed">
            Clear 10 procedural rooms covering array indexing, boundary limits, stack LIFO, overflow traps, queue FIFO checkpoints, loop counts, conditionals, linked lists, recursion base cases, and the final logic vault.
          </p>

          {/* Action Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#EEF0F5]/10">
            <div className="flex items-center gap-6">
              <div>
                <div className="font-body text-xs text-[#7A8296]">Today&apos;s seed</div>
                <div className="font-mono text-sm font-medium text-[#EEF0F5]">
                  {todayData?.formattedDate || 'Today'}
                </div>
              </div>
              {todayData?.expiresInSeconds && (
                <div>
                  <div className="font-body text-xs text-[#7A8296]">Expires in</div>
                  <div className="font-mono text-sm tabular-nums text-[#E5B94C]">
                    {formatCountdown(todayData.expiresInSeconds)}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/arcade/escape-room"
              className="h-11 px-6 rounded-lg bg-[#E5B94C] text-[#11141C] font-body text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#ECC565] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]"
            >
              <Play size={16} strokeWidth={1.75} />
              {todayData?.hasPlayedToday ? 'Practice past runs' : "Play today's dungeon"}
            </Link>
          </div>
        </section>

        {/* Right Column: Today's Fastest Escapes */}
        <aside className="bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF0F5]/10">
              <div className="flex items-center gap-2">
                <Trophy size={16} strokeWidth={1.5} className="text-[#E5B94C]" />
                <h3 className="font-body text-base font-semibold text-[#EEF0F5]">
                  Today&apos;s fastest
                </h3>
              </div>
              <Link
                href="/arcade/escape-room"
                className="font-mono text-xs text-[#A3A9B8] hover:text-[#EEF0F5] transition-colors duration-150"
              >
                Top 100
              </Link>
            </div>

            {loading ? (
              <div className="py-10 text-center font-mono text-xs text-[#7A8296]">
                Loading daily times...
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="py-10 text-center font-body text-sm text-[#A3A9B8]">
                No scored escapes yet today. Set the first time.
              </div>
            ) : (
              <div className="space-y-2.5">
                {leaderboard.map((entry, idx) => (
                  <div
                    key={entry.id || idx}
                    className="p-3 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/10 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`font-mono text-xs tabular-nums w-6 ${
                          idx === 0 ? 'text-[#E5B94C]' : 'text-[#7A8296]'
                        }`}
                      >
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-body text-sm font-medium text-[#EEF0F5] truncate">
                        {entry.username || 'Hero'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 font-mono text-xs tabular-nums">
                      <span className="text-[#38BDF8]">{formatTime(entry.timeElapsed)}</span>
                      <span className="inline-flex items-center gap-1 text-[#A3A9B8]">
                        <Heart size={12} strokeWidth={1.5} className="text-[#E5484D]" />
                        {entry.livesRemaining}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/arcade/escape-room"
            className="w-full h-10 px-4 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/14 text-[#EEF0F5] font-body text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#232836] transition-colors duration-150"
          >
            Open calendar &amp; stats
            <ArrowRight size={15} strokeWidth={1.5} />
          </Link>
        </aside>
      </div>
    </div>
  );
}
