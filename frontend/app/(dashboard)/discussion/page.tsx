'use client';

import React, { useState } from 'react';
import { useUser } from '@/lib/hooks/useUser';
import { MessageSquare, ThumbsUp, MessageCircle, Send } from 'lucide-react';

interface ThreadItem {
  id: number;
  title: string;
  author: string;
  replies: number;
  upvotes: number;
  tag: string;
  time: string;
}

const TAG_OPTIONS = ['General', 'Tips & tricks', 'Boss stage', 'Code discussion'] as const;

export default function DiscussionPage() {
  const { user } = useUser();
  const [threads, setThreads] = useState<ThreadItem[]>([
    {
      id: 1,
      title: 'How to intuitively visualize Two Pointers vs Sliding Window?',
      author: 'ByteWizard',
      replies: 14,
      upvotes: 42,
      tag: 'Tips & tricks',
      time: '2h ago',
    },
    {
      id: 2,
      title: 'Level 1 Boss: Two Sum in O(1) space — what edge cases did you encounter?',
      author: 'AlgoNinja',
      replies: 8,
      upvotes: 29,
      tag: 'Boss stage',
      time: '5h ago',
    },
    {
      id: 3,
      title: 'Monotonic Stack implementation nuances in C++ vs Python',
      author: 'StackRogue',
      replies: 19,
      upvotes: 61,
      tag: 'Code discussion',
      time: '1d ago',
    },
  ]);

  const [newTitle, setNewTitle] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('General');
  const [upvotedIds, setUpvotedIds] = useState<number[]>([]);

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setThreads([
      {
        id: Date.now(),
        title: newTitle.trim(),
        author: user?.username || 'You',
        replies: 0,
        upvotes: 1,
        tag: selectedTag,
        time: 'Just now',
      },
      ...threads,
    ]);
    setNewTitle('');
  };

  const toggleUpvote = (id: number) => {
    const already = upvotedIds.includes(id);
    setUpvotedIds((prev) => (already ? prev.filter((item) => item !== id) : [...prev, id]));
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, upvotes: t.upvotes + (already ? -1 : 1) } : t))
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <header className="bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-mono text-xs text-[#7A8296]">
            <MessageSquare size={15} strokeWidth={1.5} className="text-[#E5B94C]" />
            <span>Guild Tavern</span>
          </div>
          <h1 className="font-pixel text-xl sm:text-2xl text-[#EEF0F5] leading-tight">
            Community Discussion
          </h1>
          <p className="font-body text-sm text-[#A3A9B8] max-w-lg">
            Compare algorithm invariants, debug edge cases, and share concise notes with fellow learners.
          </p>
        </div>

        <span className="font-mono text-xs text-[#7A8296] bg-[#1A1E28] border border-[#EEF0F5]/10 px-3 py-1.5 rounded-lg self-start sm:self-auto">
          Local session board
        </span>
      </header>

      {/* New Thread Composer */}
      <section className="bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl p-5 space-y-3">
        <form onSubmit={handlePost} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Start a discussion thread"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="flex-1 h-10 px-3.5 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/14 text-[#EEF0F5] placeholder:text-[#7A8296] font-body text-sm outline-none focus:border-[#E5B94C] transition-colors duration-150"
          />

          <select
            aria-label="Thread topic"
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="h-10 px-3 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/14 text-[#A3A9B8] font-body text-sm outline-none focus:border-[#E5B94C] transition-colors duration-150"
          >
            {TAG_OPTIONS.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="h-10 px-4 rounded-lg bg-[#E5B94C] text-[#11141C] font-body text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#ECC565] disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-150 active:scale-[0.98] shrink-0"
          >
            <Send size={15} strokeWidth={1.5} />
            Post thread
          </button>
        </form>
      </section>

      {/* Thread List */}
      <section className="bg-[#11141C]/92 border-2 border-[#EEF0F5]/16 rounded-xl divide-y divide-[#EEF0F5]/10 overflow-hidden">
        <div className="px-6 py-3.5 flex items-center justify-between">
          <h2 className="font-body text-sm font-semibold text-[#EEF0F5]">
            Active threads
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#7A8296]">
            {threads.length} topics
          </span>
        </div>

        {threads.map((thread) => {
          const isUpvoted = upvotedIds.includes(thread.id);
          return (
            <article
              key={thread.id}
              className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#1A1E28]/55 transition-colors duration-150"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-mono text-xs text-[#A3A9B8] bg-[#1A1E28] border border-[#EEF0F5]/10 px-2 py-0.5 rounded">
                    {thread.tag}
                  </span>
                  <span className="font-mono text-xs text-[#7A8296]">
                    {thread.author} · {thread.time}
                  </span>
                </div>

                <h3 className="font-body text-[15px] font-medium text-[#EEF0F5] leading-snug">
                  {thread.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleUpvote(thread.id)}
                  className={`h-8 px-2.5 rounded-md border font-mono text-xs tabular-nums inline-flex items-center gap-1.5 transition-colors duration-150 ${
                    isUpvoted
                      ? 'bg-[#E5B94C]/15 border-[#E5B94C]/50 text-[#E5B94C]'
                      : 'bg-[#1A1E28] border-[#EEF0F5]/10 text-[#A3A9B8] hover:text-[#EEF0F5]'
                  }`}
                >
                  <ThumbsUp size={13} strokeWidth={1.5} />
                  {thread.upvotes}
                </button>

                <span className="h-8 px-2.5 rounded-md bg-[#1A1E28] border border-[#EEF0F5]/10 font-mono text-xs tabular-nums text-[#7A8296] inline-flex items-center gap-1.5">
                  <MessageCircle size={13} strokeWidth={1.5} />
                  {thread.replies}
                </span>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
