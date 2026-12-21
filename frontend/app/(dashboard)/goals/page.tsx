'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { gamificationApi } from '@/lib/api/gamification';
import { useUser } from '@/lib/hooks/useUser';
import {
  Flame,
  Trophy,
  Sprout,
  Swords,
  Brain,
  Code2,
  Award,
  Check,
  Lock,
  Target,
  type LucideIcon,
} from 'lucide-react';

const BADGE_ICONS: Record<string, LucideIcon> = {
  first_quest: Sprout,
  streak_3: Flame,
  boss_slayer: Swords,
  perfect_quiz: Brain,
  code_master: Code2,
};

export default function GoalsPage() {
  const { user } = useUser();
  const { data: badges, isLoading } = useQuery({
    queryKey: ['badges'],
    queryFn: () => gamificationApi.getBadges(),
  });

  const badgeList = badges || [];
  const unlockedCount = badgeList.filter((b: any) => b.isUnlocked).length;

  const totalXp = user?.xp || 0;
  const milestoneSize = 50;
  const milestoneProgress = totalXp % milestoneSize;
  const completedMilestones = Math.floor(totalXp / milestoneSize);
  const progressRatio = milestoneProgress / milestoneSize;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <header className="bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl p-6 space-y-1.5">
        <div className="flex items-center gap-2 font-mono text-xs text-[#7A8296]">
          <Target size={15} strokeWidth={1.5} className="text-[#E5B94C]" />
          <span>Quest Journal</span>
        </div>
        <h1 className="font-pixel text-xl sm:text-2xl text-[#EEF0F5] leading-tight">
          Daily Goals & Badges
        </h1>
        <p className="font-body text-sm text-[#A3A9B8] max-w-lg">
          Keep a steady daily pace to extend your streak and unlock milestone guild badges.
        </p>
      </header>

      {/* Compact Stat Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#11141C]/92 border border-[#EEF0F5]/14 rounded-xl p-5 space-y-1">
          <div className="font-body text-xs text-[#7A8296]">Total XP earned</div>
          <div className="font-mono text-2xl font-medium tabular-nums text-[#EEF0F5]">
            {totalXp.toLocaleString()} XP
          </div>
          <div className="font-mono text-xs tabular-nums text-[#A3A9B8]">
            {completedMilestones} milestones cleared
          </div>
        </div>

        <div className="bg-[#11141C]/92 border border-[#EEF0F5]/14 rounded-xl p-5 space-y-1">
          <div className="font-body text-xs text-[#7A8296]">Current streak</div>
          <div className="font-mono text-2xl font-medium tabular-nums text-[#E5B94C]">
            {user?.streakCount || 0} days
          </div>
          <div className="font-mono text-xs tabular-nums text-[#A3A9B8]">
            Best: {user?.longestStreak || user?.streakCount || 0} days
          </div>
        </div>

        <div className="bg-[#11141C]/92 border border-[#EEF0F5]/14 rounded-xl p-5 space-y-1">
          <div className="font-body text-xs text-[#7A8296]">Medals unlocked</div>
          <div className="font-mono text-2xl font-medium tabular-nums text-[#EEF0F5]">
            {unlockedCount} / {badgeList.length || 5}
          </div>
          <div className="font-mono text-xs text-[#A3A9B8]">
            Guild achievements
          </div>
        </div>
      </section>

      {/* 50 XP Milestone Card */}
      <section className="bg-[#11141C]/92 border-2 border-[#E5B94C]/45 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#1A1E28] border border-[#E5B94C]/40 flex items-center justify-center text-[#E5B94C] shrink-0">
              <Flame size={18} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="font-body text-base font-semibold text-[#EEF0F5]">
                Next 50 XP milestone
              </h2>
              <p className="font-body text-xs text-[#A3A9B8]">
                Complete 2 theory stages or 1 coding problem to clear the next 50 XP block
              </p>
            </div>
          </div>

          <span className="font-mono text-sm font-medium tabular-nums text-[#E5B94C]">
            {milestoneProgress} / {milestoneSize} XP
          </span>
        </div>

        <div className="w-full h-2.5 bg-[#0B0D14] rounded-full overflow-hidden border border-[#EEF0F5]/12">
          <div
            className="h-full bg-[#E5B94C] origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>
      </section>

      {/* Achievements Roster */}
      <section className="bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[#EEF0F5]/10">
          <div className="flex items-center gap-2">
            <Trophy size={16} strokeWidth={1.5} className="text-[#E5B94C]" />
            <h2 className="font-body text-base font-semibold text-[#EEF0F5]">
              Guild medals
            </h2>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#7A8296]">
            {unlockedCount} unlocked
          </span>
        </div>

        {isLoading ? (
          <div className="py-8 text-center font-mono text-xs text-[#7A8296]">
            Loading medals...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {badgeList.map((badge: any) => {
              const IconComponent = BADGE_ICONS[badge.id] || Award;
              const isUnlocked = Boolean(badge.isUnlocked);

              return (
                <div
                  key={badge.id}
                  className={`p-4 rounded-lg border flex items-start gap-3.5 transition-colors duration-150 ${
                    isUnlocked
                      ? 'bg-[#1A1E28] border-[#E5B94C]/35'
                      : 'bg-[#0B0D14]/65 border-[#EEF0F5]/10'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
                      isUnlocked
                        ? 'bg-[#E5B94C]/15 border-[#E5B94C]/40 text-[#E5B94C]'
                        : 'bg-[#1A1E28] border-[#EEF0F5]/10 text-[#7A8296]'
                    }`}
                  >
                    <IconComponent size={18} strokeWidth={1.5} />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className={`font-body text-sm font-semibold truncate ${
                          isUnlocked ? 'text-[#EEF0F5]' : 'text-[#A3A9B8]'
                        }`}
                      >
                        {badge.title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-xs shrink-0 ${
                          isUnlocked ? 'text-[#4CC38A]' : 'text-[#7A8296]'
                        }`}
                      >
                        {isUnlocked ? (
                          <>
                            <Check size={13} strokeWidth={1.75} />
                            Unlocked
                          </>
                        ) : (
                          <>
                            <Lock size={12} strokeWidth={1.5} />
                            Locked
                          </>
                        )}
                      </span>
                    </div>

                    <p className="font-body text-xs text-[#7A8296] leading-relaxed">
                      {badge.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
