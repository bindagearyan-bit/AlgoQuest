'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { roadmapApi } from '@/lib/api/roadmap';
import { useUser } from '@/lib/hooks/useUser';
import { PixelBadge } from '@/components/ui/PixelBadge';
import { getPixelBadgeBySublevelId } from '@/lib/data/pixelBadgeCatalog';
import {
  Lock,
  Play,
  Home,
  Castle,
  Wind,
  Link2,
  Trees,
  Snowflake,
  Compass,
  ArrowRight,
  Check,
  type LucideIcon,
} from 'lucide-react';

const UNIT_ICONS: Record<number, LucideIcon> = {
  1: Home,
  2: Castle,
  3: Wind,
  4: Link2,
  5: Trees,
  6: Snowflake,
};

const TIER_META: Record<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED', { label: string; dotColor: string }> = {
  BEGINNER: { label: 'Beginner', dotColor: 'bg-[#16A34A]' },
  INTERMEDIATE: { label: 'Intermediate', dotColor: 'bg-[#B45309]' },
  ADVANCED: { label: 'Advanced', dotColor: 'bg-[#DC2626]' },
};

export default function RoadmapPage() {
  const { user } = useUser();
  const activeTier: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' =
    (user?.selectedLevel as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED') || 'BEGINNER';

  const { data: levels, isLoading } = useQuery({
    queryKey: ['levels'],
    queryFn: () => roadmapApi.getLevels(),
  });

  // University Syllabus 6-Level / 54-Sublevel fallback
  const activeLevels = levels || [
    {
      id: 1,
      title: 'Foundations Island — Basics of Data Structures',
      orderIndex: 1,
      description: 'Data structure fundamentals, ADTs, linear vs non-linear classifications, and Big-O asymptotic analysis.',
      sublevels: [
        { id: 1, title: 'Concept & Need of Data Structures', tier: 'BEGINNER', status: 'UNLOCKED', currentStage: 1, stagesCount: 3 },
        { id: 2, title: 'Abstract Data Types (ADTs)', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 3 },
        { id: 3, title: 'Types of Data Structures', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 3 },
        { id: 4, title: 'Operations on Data Structures', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 3 },
        { id: 5, title: 'Time Complexity & Big-O Notation', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 5 },
        { id: 6, title: 'Space Complexity Analysis', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 5 },
        { id: 7, title: 'Boss: Foundations Guardian', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 5 },
      ],
    },
    {
      id: 2,
      title: 'Searching & Sorting Citadel',
      orderIndex: 2,
      description: 'Linear and binary search, hashing collision resolution, comparison sorts, Merge Sort, Quick Sort, and Radix/Tim Sort.',
      sublevels: [
        { id: 11, title: 'Linear Search', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 12, title: 'Binary Search (Iterative & Recursive)', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 13, title: 'Sentinel Search & Fibonacci Search', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 14, title: 'Hashing & Collision Resolution', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 15, title: 'Bubble, Selection & Insertion Sort', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 16, title: 'Merge Sort', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 17, title: 'Quick Sort', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 18, title: 'Radix Sort, Tim Sort & Shell Sort', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 19, title: 'Boss: Sort Master Trial', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
      ],
    },
    {
      id: 3,
      title: 'Stacks & Queues Sanctuary',
      orderIndex: 3,
      description: 'LIFO stacks, overflow and underflow, bracket balancing, infix to postfix, FIFO queues, circular buffers, and priority queues.',
      sublevels: [
        { id: 21, title: 'Stack Definition & Array Representation', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 22, title: 'Stack ADT & Overflow/Underflow Conditions', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 5 },
        { id: 23, title: 'Stack Applications: Reversing a List & Parentheses Matching', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 24, title: 'Polish Notation: Infix to Postfix & Evaluation', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 25, title: 'Queue Definition & Array Representation', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 26, title: 'Queue ADT & Operations', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 5 },
        { id: 27, title: 'Linear Queue vs Circular Queue', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 28, title: 'Priority Queue & Deque (Double-Ended Queue)', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 29, title: 'Boss: Fortress Keeper', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
      ],
    },
    {
      id: 4,
      title: 'Linked Structures Labyrinth',
      orderIndex: 4,
      description: 'Dynamic node linking, singly/doubly/circular lists, storage allocation, XOR linked lists, unrolled lists, and skip lists.',
      sublevels: [
        { id: 31, title: 'Linked List Terminologies & Memory Structure', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 3 },
        { id: 32, title: 'Singly Linked List: Insertion, Deletion & Traversal', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 33, title: 'Doubly Linked List Operations', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 34, title: 'Circular Linked List Operations', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 35, title: 'Linked Representation of Stack & Queue', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 36, title: 'Dynamic Storage Management', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 3 },
        { id: 37, title: 'Memory Efficient Doubly Linked List (XOR Linked List)', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 5 },
        { id: 38, title: 'Unrolled Linked List', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 5 },
        { id: 39, title: 'Skip List', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 5 },
        { id: 40, title: 'Boss: Chain Breaker', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
      ],
    },
    {
      id: 5,
      title: 'Arboretum of Trees',
      orderIndex: 5,
      description: 'Non-linear hierarchical trees, recursive traversals, BST operations, AVL balance factors, B/B+ trees, heaps, and heap sort.',
      sublevels: [
        { id: 41, title: 'Tree Terminologies & Traversals Concept', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 3 },
        { id: 42, title: 'Types of Trees', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 3 },
        { id: 43, title: 'Recursive Traversals: Inorder, Preorder, Postorder', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 44, title: 'Binary Search Trees (BST): Insertion, Deletion, Search', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 45, title: 'Expression Trees', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 5 },
        { id: 46, title: 'AVL Trees: Rotations & Balancing', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 47, title: 'B-Tree & B+ Tree Concepts', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 3 },
        { id: 48, title: 'Heaps: Max-Heap & Min-Heap Operations', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 49, title: 'Heap Sort Algorithm', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 50, title: 'Boss: Forest Ancient', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
      ],
    },
    {
      id: 6,
      title: 'Graph Glacier & Sparse Matrices',
      orderIndex: 6,
      description: 'Graph theory, adjacency representations, BFS/DFS traversals, and memory-efficient sparse matrix representations.',
      sublevels: [
        { id: 51, title: 'Graph Theory Basics & Terminologies', tier: 'BEGINNER', status: 'LOCKED', currentStage: 1, stagesCount: 3 },
        { id: 52, title: 'Storage Representation: Adjacency Matrix & Adjacency List', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 53, title: 'Basic Graph Manipulation: Add/Remove Vertex & Edge', tier: 'INTERMEDIATE', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 54, title: 'Breadth-First Search (BFS) Traversal', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 55, title: 'Depth-First Search (DFS) Traversal', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 56, title: 'Introduction to Sparse Matrix', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 3 },
        { id: 57, title: 'Sparse Matrix Linked Representation', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 5 },
        { id: 58, title: 'Transpose of Sparse Matrix', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
        { id: 59, title: 'Boss: Glacier Oracle', tier: 'ADVANCED', status: 'LOCKED', currentStage: 1, stagesCount: 8 },
      ],
    },
  ];

  // Calculate total and completed sublevels for current tier
  let totalTierSublevels = 0;
  let completedTierSublevels = 0;

  activeLevels.forEach((lvl: any) => {
    const subs = lvl.sublevels || [];
    const hasSub2Completed = subs.some((s: any) => s.id === 2 && s.status === 'COMPLETED');

    subs.forEach((sub: any) => {
      if (sub.tier === activeTier) {
        totalTierSublevels++;
        const isCompleted = sub.status === 'COMPLETED' || (sub.id === 1 && hasSub2Completed);
        if (isCompleted) completedTierSublevels++;
      }
    });
  });

  const tierMeta = TIER_META[activeTier] || TIER_META.BEGINNER;
  const progressRatio = totalTierSublevels > 0 ? completedTierSublevels / totalTierSublevels : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Page Header */}
      <header className="bg-[#FDFBF7]/95 border-2 border-[#11141C] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#6D7485]">
            <Compass size={15} strokeWidth={1.5} className="text-[#4A5060]" />
            <span>Syllabus Atlas</span>
          </div>
          <h1 className="font-pixel text-xl sm:text-2xl text-[#11141C] leading-tight">
            World Map
          </h1>
          <p className="font-body text-sm text-[#4A5060] max-w-xl">
            Showing the {tierMeta.label} curriculum. Complete every sector in this tier to advance.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-[#F4F1EA] border border-[#11141C]/15 font-body text-sm font-medium text-[#11141C]">
            <span className={`w-2 h-2 rounded-full ${tierMeta.dotColor}`} />
            <span>{tierMeta.label} tier</span>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#FDFBF7] border border-[#11141C]/20 font-body text-sm font-medium text-[#11141C] hover:bg-[#F4F1EA] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11141C]"
          >
            Dashboard
          </Link>
        </div>
      </header>

      {/* Tier Progress Strip */}
      <section className="bg-[#FDFBF7]/95 border-2 border-[#11141C] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="font-body text-sm font-semibold text-[#11141C]">
              {tierMeta.label} sector progress
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#1D6B4B] bg-[#1D6B4B]/10 px-2 py-0.5 rounded">
              {completedTierSublevels} / {totalTierSublevels} cleared
            </span>
          </div>
          <p className="font-body text-sm text-[#4A5060]">
            {completedTierSublevels >= totalTierSublevels && totalTierSublevels > 0
              ? `All ${tierMeta.label} sectors are cleared`
              : `Clear all ${totalTierSublevels} ${tierMeta.label.toLowerCase()} sectors to unlock the next tier`}
          </p>
        </div>

        <div className="w-full sm:w-56 h-2.5 bg-[#E7E3D8] rounded-full overflow-hidden border border-[#11141C]/12 shrink-0">
          <div
            className="h-full bg-[#1D6B4B] origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>
      </section>

      {/* Loading Indicator */}
      {isLoading && (
        <div className="bg-[#FDFBF7]/95 border-2 border-[#11141C] rounded-xl p-8 text-center font-mono text-xs text-[#6D7485]">
          Loading syllabus atlas...
        </div>
      )}

      {/* Biome Units */}
      <div className="space-y-6">
        {activeLevels.map((lvl: any) => {
          const filteredSublevels = (lvl.sublevels || []).filter((sub: any) => sub.tier === activeTier);
          if (filteredSublevels.length === 0) return null;

          const UnitIcon = UNIT_ICONS[lvl.orderIndex] || Compass;
          const unitCompletedCount = filteredSublevels.filter((s: any, idx: number) => {
            const hasLaterCompleted = filteredSublevels.slice(idx + 1).some((later: any) => later.status === 'COMPLETED');
            return s.status === 'COMPLETED' || hasLaterCompleted;
          }).length;

          return (
            <section
              key={lvl.id}
              className="bg-[#FDFBF7]/95 border-2 border-[#11141C] rounded-xl p-6 space-y-5"
            >
              {/* Unit Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#11141C]/10">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-[#F4F1EA] border border-[#11141C]/15 flex items-center justify-center text-[#4A5060] shrink-0">
                    <UnitIcon size={18} strokeWidth={1.5} />
                  </div>
                  <div className="space-y-0.5">
                    <div className="font-mono text-xs tabular-nums text-[#6D7485]">
                      Unit {lvl.orderIndex} of 6
                    </div>
                    <h2 className="font-body text-base sm:text-lg font-semibold text-[#11141C]">
                      {lvl.title}
                    </h2>
                    {lvl.description && (
                      <p className="font-body text-sm text-[#4A5060] max-w-2xl">
                        {lvl.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="font-mono text-xs tabular-nums text-[#4A5060] bg-[#F4F1EA] px-3 py-1.5 rounded-lg border border-[#11141C]/12 shrink-0 self-start sm:self-center">
                  {unitCompletedCount} / {filteredSublevels.length} topics
                </div>
              </div>

              {/* Topics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSublevels.map((sub: any, subIndex: number) => {
                  const hasLaterCompleted = filteredSublevels.slice(subIndex + 1).some((s: any) => s.status === 'COMPLETED');
                  const isCompleted = sub.status === 'COMPLETED' || hasLaterCompleted;
                  const isUnlocked =
                    !isCompleted &&
                    (sub.status === 'UNLOCKED' ||
                      subIndex === 0 ||
                      (subIndex > 0 &&
                        (filteredSublevels[subIndex - 1].status === 'COMPLETED' ||
                          filteredSublevels.slice(subIndex).some((s: any) => s.status === 'COMPLETED'))));

                  const badgeInfo = getPixelBadgeBySublevelId(sub.id);
                  const subTier = TIER_META[(sub.tier as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED')] || tierMeta;

                  return (
                    <div
                      key={sub.id}
                      className={`p-4 rounded-lg border flex flex-col justify-between gap-4 transition-colors duration-150 ${
                        isCompleted
                          ? 'bg-[#F0F7F4] border-[#1D6B4B]/40'
                          : isUnlocked
                          ? 'bg-[#FFFFFF] border-[#11141C]'
                          : 'bg-[#F4F1EA]/80 border-[#11141C]/12'
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Meta Row */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs tabular-nums text-[#6D7485]">
                            #{String(sub.id).padStart(2, '0')}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#4A5060]">
                            <span className={`w-1.5 h-1.5 rounded-full ${subTier.dotColor}`} />
                            {subTier.label}
                          </span>
                        </div>

                        {/* Title & Badge Moment */}
                        <div className="flex items-start justify-between gap-3">
                          <h3
                            className={`font-body text-sm font-semibold leading-snug flex-1 ${
                              isUnlocked || isCompleted ? 'text-[#11141C]' : 'text-[#6D7485]'
                            }`}
                          >
                            {sub.title}
                          </h3>
                          {badgeInfo && (
                            <div className="shrink-0">
                              <PixelBadge
                                size="sm"
                                title={badgeInfo.title}
                                tier={badgeInfo.tier}
                                isEarned={isCompleted}
                                iconSvg={badgeInfo.iconSvg}
                                showDetails={false}
                              />
                            </div>
                          )}
                        </div>

                        {sub.concepts && (
                          <p className="font-body text-xs text-[#4A5060] line-clamp-2 leading-relaxed">
                            {sub.concepts}
                          </p>
                        )}
                      </div>

                      {/* Card Footer */}
                      <div className="flex items-center justify-between pt-3 border-t border-[#11141C]/10">
                        <span className="font-mono text-xs tabular-nums text-[#6D7485] inline-flex items-center gap-1">
                          {isCompleted ? (
                            <>
                              <Check size={14} strokeWidth={1.75} className="text-[#1D6B4B]" />
                              <span className="text-[#1D6B4B]">Cleared</span>
                            </>
                          ) : isUnlocked ? (
                            `Stage ${sub.currentStage || 1} of ${sub.stagesCount || 8}`
                          ) : (
                            'Locked'
                          )}
                        </span>

                        {isUnlocked && (
                          <Link
                            href={`/sublevel/${sub.id}`}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#1D6B4B] text-[#FDFBF7] font-body text-xs font-medium hover:bg-[#17573D] transition-colors duration-150 active:scale-[0.98]"
                          >
                            <Play size={12} strokeWidth={1.75} />
                            Enter
                          </Link>
                        )}

                        {isCompleted && (
                          <Link
                            href={`/sublevel/${sub.id}`}
                            className="inline-flex items-center gap-1 h-8 px-3 rounded-md bg-[#FDFBF7] border border-[#11141C]/20 text-[#11141C] font-body text-xs font-medium hover:bg-[#EFECE4] transition-colors duration-150 active:scale-[0.98]"
                          >
                            Review
                            <ArrowRight size={12} strokeWidth={1.5} />
                          </Link>
                        )}

                        {!isUnlocked && !isCompleted && (
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-[#6D7485]">
                            <Lock size={13} strokeWidth={1.5} />
                            Sealed
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
