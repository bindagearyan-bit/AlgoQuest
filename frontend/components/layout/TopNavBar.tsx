'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUserStore } from '@/lib/store/userStore';
import { useUser } from '@/lib/hooks/useUser';
import { authApi } from '@/lib/api/auth';
import { Castle, Flame, Heart, Zap, Gem, LogOut, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export const TopNavBar: React.FC = () => {
  const pathname = usePathname();
  useUser();
  const { xp, hearts, gems, streakCount, user } = useUserStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'World Map', href: '/roadmap' },
    { label: 'Guild Hall', href: '/leaderboard' },
    { label: 'Squad', href: '/squad' },
    { label: 'Goals', href: '/goals' },
    { label: 'Tavern', href: '/discussion' },
    { label: 'Arcade', href: '/arcade' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full max-w-full bg-[#FDFBF7] border-b-2 border-[#11141C] transition-colors duration-150">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11141C] rounded-lg px-1 py-1">
          <div className="w-8 h-8 rounded-lg bg-[#E5B94C] flex items-center justify-center text-[#11141C] border border-[#11141C]">
            <Castle size={16} strokeWidth={1.75} />
          </div>
          <span className="font-pixel text-[13px] text-[#11141C] tracking-normal">
            AlgoQuest
          </span>
        </Link>

        {/* Center Nav Links (Desktop) */}
        <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'h-9 px-3 rounded-lg font-body text-[14px] font-medium inline-flex items-center whitespace-nowrap transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11141C]',
                  isActive
                    ? 'bg-[#11141C] text-[#FDFBF7]'
                    : 'text-[#4A5060] hover:bg-[#EFECE4] hover:text-[#11141C]'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Live Telemetry & Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center h-9 rounded-lg bg-[#F4F1EA] border border-[#11141C]/12 divide-x divide-[#11141C]/10">
            <div className="flex items-center gap-1.5 px-2.5" title="Daily Quest Streak">
              <Flame size={15} strokeWidth={1.5} className="text-[#B45309]" />
              <span className="font-mono text-xs tabular-nums text-[#11141C]">{streakCount}d</span>
            </div>

            <div className="flex items-center gap-1.5 px-2.5" title="Hero Vitality Hearts">
              <Heart size={15} strokeWidth={1.5} className="text-[#DC2626]" />
              <span className="font-mono text-xs tabular-nums text-[#11141C]">{hearts}/5</span>
            </div>

            <div className="flex items-center gap-1.5 px-2.5" title="Total XP">
              <Zap size={15} strokeWidth={1.5} className="text-[#A16207]" />
              <span className="font-mono text-xs tabular-nums text-[#11141C]">{xp} XP</span>
            </div>

            <div className="hidden md:flex items-center gap-1.5 px-2.5" title="Guild Gems">
              <Gem size={15} strokeWidth={1.5} className="text-[#0E7490]" />
              <span className="font-mono text-xs tabular-nums text-[#11141C]">{gems}</span>
            </div>
          </div>

          {/* Compact mobile telemetry */}
          <div className="flex sm:hidden items-center gap-2 h-8 px-2.5 rounded-lg bg-[#F4F1EA] border border-[#11141C]/12">
            <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-[#11141C]">
              <Heart size={14} strokeWidth={1.5} className="text-[#DC2626]" />
              {hearts}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-[#11141C]">
              <Zap size={14} strokeWidth={1.5} className="text-[#A16207]" />
              {xp}
            </span>
          </div>

          {/* Profile */}
          <Link
            href="/profile"
            className="w-9 h-9 rounded-lg bg-[#11141C] text-[#FDFBF7] flex items-center justify-center font-mono text-xs font-medium border border-[#11141C] hover:bg-[#232836] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11141C]"
            title="Hero Profile"
          >
            {user?.username ? user.username.slice(0, 2).toUpperCase() : 'AQ'}
          </Link>

          {/* Desktop Logout */}
          <button
            onClick={() => authApi.logout()}
            title="Log out"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#4A5060] hover:text-[#DC2626] hover:bg-[#EFECE4] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11141C]"
          >
            <LogOut size={16} strokeWidth={1.5} />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#F4F1EA] border border-[#11141C]/20 text-[#11141C] hover:bg-[#EFECE4] transition-colors duration-150 active:scale-[0.98]"
          >
            {mobileMenuOpen ? <X size={16} strokeWidth={1.5} /> : <Menu size={16} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#11141C]/12 bg-[#FDFBF7] px-4 py-3 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => {
              const isActive = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'h-9 px-3 rounded-lg font-body text-sm font-medium inline-flex items-center justify-center border transition-colors duration-150',
                    isActive
                      ? 'bg-[#11141C] text-[#FDFBF7] border-[#11141C]'
                      : 'bg-[#F4F1EA] text-[#11141C] border-[#11141C]/12 hover:bg-[#EFECE4]'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#11141C]/10">
            <div className="flex items-center gap-4 font-mono text-xs tabular-nums text-[#4A5060]">
              <span className="inline-flex items-center gap-1">
                <Flame size={14} strokeWidth={1.5} className="text-[#B45309]" />
                {streakCount}d
              </span>
              <span className="inline-flex items-center gap-1">
                <Gem size={14} strokeWidth={1.5} className="text-[#0E7490]" />
                {gems} gems
              </span>
            </div>
            <button
              onClick={() => authApi.logout()}
              className="inline-flex items-center gap-1.5 font-body text-xs font-medium text-[#DC2626] px-3 h-8 rounded-lg border border-[#DC2626]/25 hover:bg-[#DC2626]/5 transition-colors duration-150"
            >
              <LogOut size={14} strokeWidth={1.5} />
              Log out
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
