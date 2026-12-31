'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { squadApi } from '@/lib/api/squad';
import { useUser } from '@/lib/hooks/useUser';
import { useUserStore } from '@/lib/store/userStore';
import { PixelCard } from '@/components/ui/PixelCard';
import { PixelButton } from '@/components/ui/PixelButton';
import { Alert, AlertDescription } from '@/components/ui/8bit/alert';
import { Avatar, AvatarFallback } from '@/components/ui/8bit/avatar';
import { Skeleton } from '@/components/ui/8bit/skeleton';
import { toast } from '@/components/ui/8bit/toast';
import { Users, UserPlus, Share2, LogOut, RefreshCw, Pencil, Check, X } from 'lucide-react';

export default function SquadPage() {
  const queryClient = useQueryClient();
  const { user } = useUser();
  const { updateGems } = useUserStore();

  const [copied, setCopied] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const { data: squad, isLoading } = useQuery({
    queryKey: ['mySquad'],
    queryFn: () => squadApi.getMySquad(),
  });

  const joinMutation = useMutation({
    mutationFn: (code: string) => squadApi.joinByCode(code),
    onSuccess: (res) => {
      queryClient.setQueryData(['mySquad'], res.squad);
      if (typeof res.gems === 'number') {
        updateGems(res.gems);
      }
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      setJoinCodeInput('');
      toast(res.message || 'Joined squad!');
      setFeedback({ type: 'success', text: res.message || 'Joined squad!' });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Could not join squad with that code.';
      setFeedback({ type: 'error', text: msg });
    },
  });

  const leaveMutation = useMutation({
    mutationFn: () => squadApi.leaveSquad(),
    onSuccess: (newSquad) => {
      queryClient.setQueryData(['mySquad'], newSquad);
      toast('Left squad and created a fresh solo party.');
      setFeedback({ type: 'success', text: 'Left squad and created a fresh solo party.' });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Unable to leave squad.';
      setFeedback({ type: 'error', text: msg });
    },
  });

  const regenMutation = useMutation({
    mutationFn: () => squadApi.regenerateCode(),
    onSuccess: (updatedSquad) => {
      queryClient.setQueryData(['mySquad'], updatedSquad);
      setFeedback({ type: 'success', text: 'Generated a fresh squad invite code!' });
    },
  });

  const renameMutation = useMutation({
    mutationFn: (name: string) => squadApi.renameSquad(name),
    onSuccess: (updatedSquad) => {
      queryClient.setQueryData(['mySquad'], updatedSquad);
      setIsRenaming(false);
      setFeedback({ type: 'success', text: `Squad renamed to "${updatedSquad.name}"!` });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Failed to rename squad.';
      setFeedback({ type: 'error', text: msg });
    },
  });

  const inviteCode = squad?.inviteCode || 'LOADING...';

  const copyCode = () => {
    if (!squad?.inviteCode) return;
    navigator.clipboard?.writeText(squad.inviteCode);
    setCopied(true);
    toast(`Copied code: ${squad.inviteCode}`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!joinCodeInput.trim()) {
      setFeedback({ type: 'error', text: 'Please enter an invite code first.' });
      return;
    }
    joinMutation.mutate(joinCodeInput.trim());
  };

  const members = squad?.members || [];
  const memberCount = members.length;
  const maxMembers = squad?.maxMembers || 5;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="text-center space-y-2 bg-[#111633]/85 backdrop-blur-sm border-2 border-[#FFD54F]/60 rounded-2xl p-5 shadow-[4px_4px_0_#0B0F24]">
        <span className="font-pixel text-[10px] text-[#FFD54F] uppercase">
          GUILD FELLOWSHIP
        </span>
        <h1 className="font-pixel text-lg sm:text-2xl text-white drop-shadow-[2px_2px_0_#0B0F24]">
          YOUR ADVENTURE SQUAD
        </h1>
        <p className="font-body text-xs sm:text-sm text-slate-200 max-w-md mx-auto">
          Form a party with fellow coders to earn shared gem rewards and conquer boss stages together.
        </p>
      </div>

      {feedback && (
        <div className="px-1.5">
          <Alert
            variant={feedback.type === 'error' ? 'destructive' : 'default'}
            className={
              feedback.type === 'success'
                ? 'bg-emerald-950/95 text-emerald-100'
                : 'bg-rose-950/95 text-rose-100'
            }
          >
            <div className="flex items-center justify-between gap-3 w-full">
              <AlertDescription
                className={`font-body text-xs sm:text-sm ${
                  feedback.type === 'success' ? 'text-emerald-100' : 'text-rose-100'
                }`}
              >
                {feedback.text}
              </AlertDescription>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setFeedback(null)}
                className="text-xs opacity-75 hover:opacity-100 shrink-0 p-1"
              >
                ✕
              </button>
            </div>
          </Alert>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Invite Allies & Join with Code */}
        <PixelCard variant="blue" className="md:col-span-1 space-y-5">
          {/* Share Your Code */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#7FFFD4]" />
                <h3 className="font-pixel text-xs text-white uppercase">INVITE ALLIES</h3>
              </div>
              {squad?.isLeader && (
                <button
                  type="button"
                  onClick={() => regenMutation.mutate()}
                  disabled={regenMutation.isPending}
                  title="Generate new invite code"
                  className="text-slate-300 hover:text-[#7FFFD4] transition-colors p-1"
                >
                  <RefreshCw size={14} className={regenMutation.isPending ? 'animate-spin' : ''} />
                </button>
              )}
            </div>

            <p className="font-body text-xs text-slate-200 leading-relaxed">
              Share your guild invite code. When a friend joins, both of you earn 50 bonus gems!
            </p>

            <div className="p-3 bg-white rounded-xl border border-[#1A2744]/20 font-mono text-xs text-center text-[#1B2A4A] font-bold select-all">
              {inviteCode}
            </div>

            <PixelButton variant="mint" size="md" fullWidth onClick={copyCode} disabled={!squad?.inviteCode}>
              <Share2 size={14} className="mr-1.5" />
              {copied ? 'CODE COPIED!' : 'COPY INVITE'}
            </PixelButton>
          </div>

          {/* Join a Friend's Squad */}
          <div className="pt-4 border-t border-white/15 space-y-3">
            <h4 className="font-pixel text-[10px] text-[#FFD54F] uppercase">
              JOIN A FRIEND&apos;S SQUAD
            </h4>
            <form onSubmit={handleJoinSubmit} className="space-y-2.5">
              <input
                type="text"
                placeholder="Enter invite code (e.g. AQ-...)"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                className="w-full px-3 py-2.5 rounded-xl bg-white border-2 border-[#1A2744]/30 font-mono text-xs text-[#1B2A4A] font-bold uppercase placeholder:text-slate-400 placeholder:font-normal placeholder:normal-case outline-none focus:border-[#FFD54F]"
              />
              <PixelButton
                type="submit"
                variant="yellow"
                size="md"
                fullWidth
                disabled={joinMutation.isPending}
              >
                {joinMutation.isPending ? 'JOINING...' : 'JOIN SQUAD'}
              </PixelButton>
            </form>
          </div>
        </PixelCard>

        {/* Right Column: Real Squad Members */}
        <PixelCard variant="white" className="md:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2 min-w-0">
              <Users className="w-5 h-5 text-[#8B7FD9] shrink-0" />
              {isRenaming ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (nameInput.trim()) renameMutation.mutate(nameInput.trim());
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    maxLength={40}
                    autoFocus
                    className="px-2 py-1 rounded-lg border border-[#1A2744]/30 text-xs font-body text-[#1A2744] outline-none focus:border-[#8B7FD9]"
                  />
                  <button
                    type="submit"
                    className="p-1 rounded bg-emerald-500 text-white hover:bg-emerald-600"
                    title="Save name"
                  >
                    <Check size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRenaming(false)}
                    className="p-1 rounded bg-slate-200 text-slate-600 hover:bg-slate-300"
                    title="Cancel"
                  >
                    <X size={12} />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-1.5 min-w-0">
                  <h3 className="font-pixel text-xs text-[#1A2744] uppercase truncate">
                    {squad?.name || 'PARTY MEMBERS'} ({memberCount}/{maxMembers})
                  </h3>
                  {squad?.isLeader && (
                    <button
                      type="button"
                      onClick={() => {
                        setNameInput(squad?.name || '');
                        setIsRenaming(true);
                      }}
                      title="Rename squad"
                      className="text-slate-400 hover:text-[#1A2744] p-1"
                    >
                      <Pencil size={12} />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-pixel text-[9px] text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200">
                ACTIVE PARTY
              </span>
              {memberCount > 1 && (
                <button
                  type="button"
                  onClick={() => leaveMutation.mutate()}
                  disabled={leaveMutation.isPending}
                  className="inline-flex items-center gap-1 font-pixel text-[8px] text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-full border border-rose-200 transition-colors"
                >
                  <LogOut size={10} />
                  LEAVE
                </button>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3 py-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1">
                    <Skeleton className="w-9 h-9" />
                    <div className="space-y-2 flex-1 max-w-[200px]">
                      <Skeleton className="h-3.5 w-28" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-14" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {members.map((member) => {
                const isMe = member.userId === user?.id;
                return (
                  <div
                    key={member.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between ${
                      isMe
                        ? 'bg-[#FFF9E6]/70 border-[#FFD54F]'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar variant="retro" className="w-9 h-9 shrink-0">
                        <AvatarFallback className="bg-[#8B7FD9] text-white font-pixel text-xs">
                          {member.username.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <h4 className="font-pixel text-[11px] sm:text-xs text-[#1A2744] truncate">
                          {member.username} {isMe ? '(You)' : ''}
                        </h4>
                        <span className="font-body text-[11px] text-slate-500 block truncate">
                          {member.role} • {member.selectedLevel} • {member.xp} XP
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          member.isOnline ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      <span className="font-pixel text-[8px] text-slate-500">
                        {member.isOnline ? 'ONLINE' : 'OFFLINE'}
                      </span>
                    </div>
                  </div>
                );
              })}

              {Array.from({ length: Math.max(0, maxMembers - memberCount) }).map((_, idx) => (
                <div
                  key={`empty-${idx}`}
                  className="p-3.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/40 flex items-center justify-between text-slate-400"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-200/70 flex items-center justify-center font-pixel text-[10px] text-slate-400">
                      ?
                    </div>
                    <div>
                      <div className="font-pixel text-[10px] text-slate-500">OPEN PARTY SLOT</div>
                      <span className="font-body text-[11px] text-slate-400">
                        Share invite code {squad?.inviteCode} to recruit an ally
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </PixelCard>
      </div>
    </div>
  );
}
