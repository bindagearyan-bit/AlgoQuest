'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Cookies from 'js-cookie';
import { SkylineBackground } from '@/components/layout/SkylineBackground';
import { PixelButton } from '@/components/ui/PixelButton';
import { PixelCard } from '@/components/ui/PixelCard';
import { Swords, Trophy, Sparkles, Terminal } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('access_token');
    if (token) {
      router.replace('/dashboard');
    }
  }, [router]);

  return (
    <SkylineBackground>
      {/* Header Bar */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#0B0D1E] flex items-center justify-center overflow-hidden border-2 border-[#FFD24C] shadow-[0_3px_0_0_#1A2744] p-0.5">
            <img
              src="/images/algoquest-logo.png"
              alt="AlgoQuest Logo"
              className="w-full h-full object-contain"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>
          <span className="font-pixel text-xs sm:text-lg text-[#FFF8E6] tracking-wide sm:tracking-wider drop-shadow-[2px_2px_0_#0D1028]">
            AlgoQuest
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link href="/login">
            <PixelButton variant="outline" size="sm" className="text-[8px] sm:text-[10px] px-2.5 sm:px-3.5 py-1.5 whitespace-nowrap">
              LOG IN
            </PixelButton>
          </Link>
          <Link href="/signup">
            <PixelButton variant="mint" size="sm" className="text-[8px] sm:text-[10px] px-2.5 sm:px-3.5 py-1.5 whitespace-nowrap">
              GET STARTED
            </PixelButton>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto px-6 pt-12 pb-20 text-center flex flex-col items-center">
        {/* Pixel Hero Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#111536]/85 border-2 border-[#FFD54F]/60 shadow-sm mb-6">
          <Sparkles className="w-4 h-4 text-[#FFD54F] fill-[#FFD54F]" />
          <span className="font-pixel text-[10px] text-[#FFF6DC]">
            RETRO PIXEL-ART DSA LEARNING PLATFORM
          </span>
        </div>

        {/* Title */}
        <h1 className="font-pixel text-2xl sm:text-4xl text-[#FFF8E6] leading-relaxed mb-6 drop-shadow-[3px_3px_0_#0D1028]">
          Master DSA Through Quests
        </h1>

        <p className="font-body text-base sm:text-xl text-[#E6DCF5] max-w-2xl mb-10 leading-relaxed drop-shadow-[1px_2px_0_#0D1028]">
          Level up your programming skills in an 8-bit algorithmic dungeon. Visual debuggers,
          code execution benchmarks, heart stakes, and daily streaks.
        </p>

        {/* Hero CTA */}
        <div className="flex flex-col sm:flex-row gap-4 mb-16">
          <Link href="/signup">
            <PixelButton variant="mint" size="lg">
              START LEARNING FOR FREE
            </PixelButton>
          </Link>
          <Link href="/login">
            <PixelButton variant="purple" size="lg">
              RESUME SAVED QUEST
            </PixelButton>
          </Link>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left w-full">
          <PixelCard variant="white">
            <div className="w-10 h-10 rounded-xl bg-[#8B7FD9] flex items-center justify-center text-white border-2 border-[#1A2744] mb-3">
              <Swords size={20} />
            </div>
            <h3 className="font-pixel text-xs text-[#1A2744] mb-2 uppercase">8-Stage Gauntlet</h3>
            <p className="font-body text-xs text-[#1A2744]/70 leading-relaxed">
              From ELI5 theory and dynamic array visualizers to LeetCode-style boss battles.
            </p>
          </PixelCard>

          <PixelCard variant="blue">
            <div className="w-10 h-10 rounded-xl bg-[#7FFFD4] flex items-center justify-center text-[#1A2744] border-2 border-[#1A2744] mb-3">
              <Terminal size={20} />
            </div>
            <h3 className="font-pixel text-xs text-white mb-2 uppercase">Monaco + Judge0</h3>
            <p className="font-body text-xs text-slate-200 leading-relaxed">
              Write solutions in C, C++, Java, or Python with real-time test bench compilation.
            </p>
          </PixelCard>

          <PixelCard variant="pink">
            <div className="w-10 h-10 rounded-xl bg-[#FF6FA0] flex items-center justify-center text-white border-2 border-[#1A2744] mb-3">
              <Trophy size={20} />
            </div>
            <h3 className="font-pixel text-xs text-[#1A2744] mb-2 uppercase">Ranked Leagues</h3>
            <p className="font-body text-xs text-[#1A2744]/70 leading-relaxed">
              Earn XP, build 5-heart streaks, unlock retro badges, and climb Bronze to Diamond.
            </p>
          </PixelCard>
        </div>
      </main>
    </SkylineBackground>
  );
}

