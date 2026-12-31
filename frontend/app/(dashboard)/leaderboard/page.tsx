'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { gamificationApi } from '@/lib/api/gamification';
import { useUser } from '@/lib/hooks/useUser';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/8bit/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/8bit/avatar';
import { Skeleton } from '@/components/ui/8bit/skeleton';
import { Flame, Zap, Crown } from 'lucide-react';

export default function LeaderboardPage() {
  const [league, setLeague] = useState<'BRONZE' | 'SILVER' | 'GOLD' | 'DIAMOND'>('BRONZE');
  const { user: currentUser } = useUser();

  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ['leaderboard', league],
    queryFn: () => gamificationApi.getLeaderboard(league),
  });

  const leagues = [
    { id: 'BRONZE', label: 'Bronze' },
    { id: 'SILVER', label: 'Silver' },
    { id: 'GOLD', label: 'Gold' },
    { id: 'DIAMOND', label: 'Diamond' },
  ] as const;

  const getTierLabel = (selectedLevel?: string) => {
    switch (selectedLevel) {
      case 'ADVANCED':
        return '🔴 Advanced';
      case 'INTERMEDIATE':
        return '🟡 Intermediate';
      case 'BEGINNER':
      default:
        return '🟢 Beginner';
    }
  };

  const rows = leaderboard || [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Guild Hall Bulletin Header with 16-Bit Pixel Art Tavern Image */}
      <div className="relative rounded-2xl border-[3px] border-[#3E2723] overflow-hidden shadow-[4px_4px_0_#1B2A4A] p-5 sm:p-6 text-center space-y-2 bg-[#1f1610]">
        <Image
          src="/images/guild-hall.png"
          alt="Adventurer Guild Hall"
          fill
          priority
          className="object-cover opacity-45 pointer-events-none"
          style={{ imageRendering: 'pixelated' }}
        />
        <div className="relative z-10 space-y-1.5">
          <span className="inline-block font-pixel text-[9px] text-[#FFD54F] uppercase bg-[#3E2723]/85 px-2.5 py-1 rounded border border-[#FFD54F]/40">
            TAVERN BULLETIN BOARD
          </span>
          <h1 className="font-pixel text-base sm:text-2xl text-white drop-shadow-[2px_2px_0_#000]">
            GUILD HALL RANKINGS
          </h1>
          <p className="font-body text-xs sm:text-sm text-amber-100/90 max-w-md mx-auto leading-relaxed">
            Honored heroes across the 6 floating biomes. The top guild members receive weekly gem treasures.
          </p>
        </div>
      </div>

      {/* Accessible 8bitcn League Selection Tabs */}
      <Tabs
        value={league}
        onValueChange={(val) => setLeague(val as 'BRONZE' | 'SILVER' | 'GOLD' | 'DIAMOND')}
        className="w-full max-w-xl mx-auto px-1.5"
      >
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 w-full h-auto bg-[#4E342E] p-1.5 border-[#271815]">
          {leagues.map((l) => (
            <TabsTrigger
              key={l.id}
              value={l.id}
              className="py-2 px-2 font-pixel text-[9px] uppercase text-amber-100/80 hover:text-white data-[state=active]:bg-[#FFD54F] data-[state=active]:text-[#1A2744]"
            >
              {l.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Guild Hall Wooden Board Card */}
      <div className="rounded-2xl border-[4px] border-[#3E2723] bg-[#FFF9E6] shadow-[6px_6px_0px_#1B2A4A] overflow-hidden">
        {/* Gold Banner Heading */}
        <div className="bg-[#FFD54F] border-b-[3px] border-[#3E2723] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Crown className="w-5 h-5 text-[#3E2723] shrink-0" />
            <span className="font-pixel text-[10px] sm:text-xs text-[#3E2723] uppercase truncate">
              {league} DIVISION GUILD ROSTER
            </span>
          </div>
          <span className="font-pixel text-[8px] sm:text-[9px] text-[#3E2723] opacity-80 shrink-0">
            RESET: SUNDAY MIDNIGHT
          </span>
        </div>

        {isLoading ? (
          <div className="p-4 sm:p-6 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <Skeleton className="w-8 h-6" />
                  <Skeleton className="w-10 h-10" />
                  <div className="space-y-2 flex-1 max-w-[200px]">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
                <Skeleton className="h-7 w-20" />
              </div>
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="py-12 px-6 text-center space-y-2">
            <div className="font-pixel text-xs text-[#3E2723]">
              NO HEROES IN {league} DIVISION YET
            </div>
            <p className="font-body text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              Complete stages and daily dungeons to earn XP and be the first hero ranked in this division!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#3E2723]/15">
            {rows.map((user: any, idx: number) => {
              const isTop3 = idx < 3;
              const isMe = currentUser?.id && user.id === currentUser.id;
              const rankColor =
                idx === 0
                  ? 'text-amber-600 font-bold'
                  : idx === 1
                  ? 'text-slate-600 font-bold'
                  : idx === 2
                  ? 'text-amber-800 font-bold'
                  : 'text-slate-500';

              return (
                <div
                  key={user.id || idx}
                  className={`flex items-center justify-between gap-3 p-3.5 sm:px-6 transition-colors ${
                    isMe
                      ? 'bg-[#FFF3C4]'
                      : isTop3
                      ? 'bg-[#FFF4D6]'
                      : 'hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 sm:gap-4 min-w-0 flex-1">
                    {/* Rank Number */}
                    <div className="w-7 sm:w-8 text-center font-pixel text-[11px] sm:text-sm shrink-0">
                      <span className={rankColor}>#{idx + 1}</span>
                    </div>

                    {/* Character Avatar */}
                    <Avatar variant="retro" className="w-9 h-9 sm:w-10 sm:h-10 shrink-0">
                      <AvatarFallback className="bg-[#4CAF50] text-white font-pixel text-[10px] sm:text-xs border-2 border-[#1B2A4A]">
                        {(user.username || 'AQ').slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    {/* Name & Real Tier Badge */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                        <h3 className="font-pixel text-[11px] sm:text-xs text-[#1A2744] truncate max-w-[140px] sm:max-w-none">
                          {user.username} {isMe ? '(You)' : ''}
                        </h3>
                        <span className="text-[8px] sm:text-[9px] font-pixel text-[#2E7D32] bg-emerald-100/70 px-1.5 sm:px-2 py-0.5 rounded border border-emerald-300 shrink-0">
                          {getTierLabel(user.selectedLevel)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-slate-500 flex items-center gap-1 font-body">
                          <Flame size={12} className="text-orange-500 fill-orange-500 shrink-0" />
                          {user.streakCount || 0}d streak
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Gold XP Total */}
                  <div className="flex items-center gap-1 sm:gap-1.5 font-pixel text-[10px] sm:text-xs text-[#3E2723] bg-[#FFD54F]/30 px-2.5 sm:px-3 py-1.5 rounded-full border border-[#FFD54F] shrink-0">
                    <Zap size={13} className="text-amber-600 fill-amber-500 shrink-0" />
                    <span>{user.xp || 0} XP</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
