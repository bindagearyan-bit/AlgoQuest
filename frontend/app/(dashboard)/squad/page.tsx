'use client';

import React, { useState } from 'react';
import { useUser } from '@/lib/hooks/useUser';
import { Users, Copy, Check, UserPlus } from 'lucide-react';

export default function SquadPage() {
  const { user } = useUser();
  const [copied, setCopied] = useState(false);

  const handlePrefix = (user?.username || 'HERO')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 6)
    .toUpperCase();
  const inviteCode = `AQ-${handlePrefix || 'HERO'}-50G`;

  const copyCode = () => {
    navigator.clipboard?.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tierLabel = user?.selectedLevel
    ? user.selectedLevel.charAt(0) + user.selectedLevel.slice(1).toLowerCase()
    : 'Beginner';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Page Header */}
      <header className="bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-mono text-xs text-[#7A8296]">
            <Users size={15} strokeWidth={1.5} className="text-[#E5B94C]" />
            <span>Study Party</span>
          </div>
          <h1 className="font-pixel text-xl sm:text-2xl text-[#EEF0F5] leading-tight">
            Adventure Squad
          </h1>
          <p className="font-body text-sm text-[#A3A9B8] max-w-lg">
            Group up with classmates to share boss progress and earn bonus gems when allies enlist.
          </p>
        </div>

        <span className="font-mono text-xs tabular-nums text-[#A3A9B8] bg-[#1A1E28] border border-[#EEF0F5]/10 px-3 py-1.5 rounded-lg self-start sm:self-auto">
          1 / 5 party seats
        </span>
      </header>

      {/* Main Split */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Invite Code Panel */}
        <section className="md:col-span-1 bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <UserPlus size={16} strokeWidth={1.5} className="text-[#E5B94C]" />
              <h2 className="font-body text-base font-semibold text-[#EEF0F5]">
                Invite allies
              </h2>
            </div>

            <p className="font-body text-sm text-[#A3A9B8] leading-relaxed">
              Share your guild invite code. Both learners earn 50 bonus gems once your ally joins.
            </p>

            <div className="p-3.5 rounded-lg bg-[#0B0D14] border border-[#EEF0F5]/12 font-mono text-sm text-center text-[#EEF0F5] tracking-wide select-all">
              {inviteCode}
            </div>
          </div>

          <button
            type="button"
            onClick={copyCode}
            className="w-full h-10 px-4 rounded-lg bg-[#E5B94C] text-[#11141C] font-body text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#ECC565] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]"
          >
            {copied ? (
              <>
                <Check size={16} strokeWidth={1.75} />
                Copied code
              </>
            ) : (
              <>
                <Copy size={16} strokeWidth={1.5} />
                Copy invite code
              </>
            )}
          </button>
        </section>

        {/* Party Roster */}
        <section className="md:col-span-2 bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#EEF0F5]/10">
            <h2 className="font-body text-base font-semibold text-[#EEF0F5]">
              Party roster
            </h2>
            <span className="font-mono text-xs text-[#7A8296]">
              4 open slots
            </span>
          </div>

          <div className="space-y-3">
            {/* Active User Row */}
            <div className="p-4 rounded-lg bg-[#1A1E28] border border-[#E5B94C]/35 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#E5B94C] text-[#11141C] flex items-center justify-center font-mono text-xs font-medium shrink-0">
                  {(user?.username || 'AQ').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="font-body text-sm font-medium text-[#EEF0F5] truncate">
                    {user?.username || 'Adventurer'} (You)
                  </div>
                  <div className="font-mono text-xs text-[#A3A9B8] tabular-nums">
                    Party leader · {tierLabel} tier · {Number(user?.xp || 0).toLocaleString()} XP
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#4CC38A] shrink-0">
                <span className="w-2 h-2 rounded-full bg-[#4CC38A]" />
                Online
              </div>
            </div>

            {/* Open Party Seats */}
            {[2, 3, 4, 5].map((seatNumber) => (
              <div
                key={seatNumber}
                className="p-4 rounded-lg bg-[#0B0D14]/60 border border-dashed border-[#EEF0F5]/12 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/10 flex items-center justify-center font-mono text-xs text-[#7A8296] tabular-nums">
                    0{seatNumber}
                  </div>
                  <div>
                    <div className="font-body text-sm text-[#A3A9B8]">
                      Open squad seat
                    </div>
                    <div className="font-mono text-xs text-[#7A8296]">
                      Waiting for invite acceptance
                    </div>
                  </div>
                </div>

                <span className="font-mono text-xs text-[#7A8296]">
                  Empty
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
