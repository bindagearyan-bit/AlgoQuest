'use client';

import React, { useState } from 'react';
import { BookOpen, Download, HelpCircle, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { PixelCard } from '@/components/ui/PixelCard';
import { PixelButton } from '@/components/ui/PixelButton';

interface QAItem {
  q: string;
  a: string;
}

interface UnitData {
  id: number;
  title: string;
  subtitle: string;
  pages: string;
  pdfPath: string;
  fileName: string;
  topics: string[];
  qa: QAItem[];
}

const UNITS: UnitData[] = [
  {
    id: 1,
    title: 'Unit 1: Introduction & Arrays',
    subtitle: 'Data Structures, Classification, Recursion, Tower of Hanoi, Arrays & ADT',
    pages: 'Pages 1–21 (21 pages)',
    pdfPath: '/notes/unit-1.pdf',
    fileName: 'AlgoQuest_DSC_Unit_1_Notes.pdf',
    topics: [
      'Data Structures & Need',
      'Linear vs Non-Linear Classification',
      'Recursion & Tower of Hanoi',
      '1D & 2D Arrays Memory Representation',
      'Abstract Data Types (ADT)',
    ],
    qa: [
      {
        q: 'What is a Data Structure and why do we need it?',
        a: 'A data structure is a specialized format for organizing, storing, and managing data in memory so it can be accessed and modified efficiently. It reduces time and space complexity for operations like searching, sorting, and insertion.',
      },
      {
        q: 'Differentiate between Linear and Non-Linear Data Structures.',
        a: 'In Linear data structures (Arrays, Stacks, Queues, Linked Lists), elements are arranged sequentially where each element has a unique predecessor and successor. In Non-Linear data structures (Trees, Graphs), elements are arranged hierarchically or in networks.',
      },
      {
        q: 'What is Recursion? Give an example.',
        a: 'Recursion is a technique where a function calls itself directly or indirectly to solve smaller subproblems until a base condition is met. Classic examples include Factorial, Fibonacci series, and Tower of Hanoi.',
      },
      {
        q: 'How is a 1D array element address calculated in memory?',
        a: 'Address(A[i]) = Base_Address + (i - Lower_Bound) * Size_of_Element. Because elements are stored in contiguous memory locations, random access takes O(1) time.',
      },
      {
        q: 'What is an Abstract Data Type (ADT)?',
        a: 'An ADT is a mathematical model for data types defined by its behavior (data and operations) from the user point of view, hiding the internal implementation details.',
      },
    ],
  },
  {
    id: 2,
    title: 'Unit 2: Searching, Sorting & Heap',
    subtitle: 'Linear Search, Binary Search, Bubble Sort, Selection Sort & Heap',
    pages: 'Pages 22–44 (23 pages)',
    pdfPath: '/notes/unit-2.pdf',
    fileName: 'AlgoQuest_DSC_Unit_2_Notes.pdf',
    topics: [
      'Linear Search vs Binary Search',
      'Bubble Sort & Passes',
      'Selection Sort',
      'Min-Heap & Max-Heap',
      'Heap Sort & Priority Queue Applications',
    ],
    qa: [
      {
        q: 'What is the prerequisite for Binary Search and what is its time complexity?',
        a: 'Binary Search requires the array to be sorted. It repeatedly divides the search interval in half, giving O(log n) worst-case time complexity and O(1) best-case.',
      },
      {
        q: 'Compare Linear Search and Binary Search.',
        a: 'Linear Search works on both sorted and unsorted arrays in O(n) time. Binary Search requires a sorted array and runs in O(log n) time.',
      },
      {
        q: 'How does Bubble Sort work?',
        a: 'Bubble Sort repeatedly compares adjacent elements and swaps them if they are in the wrong order. After each pass, the largest unsorted element bubbles to its correct position at the end. Worst/Average time is O(n²).',
      },
      {
        q: 'How does Selection Sort differ from Bubble Sort?',
        a: 'Selection Sort finds the minimum element from the unsorted part and swaps it with the first unsorted element, performing at most O(n) swaps instead of O(n²) swaps.',
      },
      {
        q: 'What is a Heap data structure?',
        a: 'A Heap is a complete binary tree that satisfies the heap property: in a Max-Heap, every parent is >= its children; in a Min-Heap, every parent is <= its children. Used in Heap Sort and Priority Queues.',
      },
    ],
  },
  {
    id: 3,
    title: 'Unit 3: Stacks & Queues',
    subtitle: 'LIFO Stack, FIFO Queue, Circular Queue, Array/LL Representation & Applications',
    pages: 'Pages 45–79 (35 pages)',
    pdfPath: '/notes/unit-3.pdf',
    fileName: 'AlgoQuest_DSC_Unit_3_Notes.pdf',
    topics: [
      'Stack Operations (Push, Pop, Peek, isFull, isEmpty)',
      'Infix, Prefix & Postfix Expressions',
      'Linear Queue (Enqueue, Dequeue)',
      'Circular Queue & Overflow/Underflow',
      'Stack & Queue Applications',
    ],
    qa: [
      {
        q: 'What is a Stack and what principle does it follow?',
        a: 'A Stack is a linear data structure that follows LIFO (Last In, First Out). Insertion (Push) and deletion (Pop) both happen at one end called the TOP.',
      },
      {
        q: 'What are Stack Overflow and Stack Underflow?',
        a: 'Stack Overflow occurs when trying to Push onto a full stack (top == maxSize - 1). Stack Underflow occurs when trying to Pop from an empty stack (top == -1).',
      },
      {
        q: 'List key applications of Stacks.',
        a: 'Function call management (call stack), expression evaluation and conversion (Infix to Postfix), parenthesis matching, and undo/redo features.',
      },
      {
        q: 'What is a Queue and why is Circular Queue needed?',
        a: 'A Queue follows FIFO (First In, First Out), inserting at REAR and deleting at FRONT. In a linear array queue, space left by dequeued elements cannot be reused; a Circular Queue wraps REAR and FRONT around using modulo arithmetic to reuse that space.',
      },
      {
        q: 'What is the full condition in a Circular Queue of size N?',
        a: '(rear + 1) % N == front indicates the Circular Queue is full, and front == -1 indicates it is empty.',
      },
    ],
  },
  {
    id: 4,
    title: 'Unit 4: Linked Lists',
    subtitle: 'Singly, Doubly & Circular Linked Lists, Operations & Arrays vs Linked Lists',
    pages: 'Pages 80–96 (17 pages)',
    pdfPath: '/notes/unit-4.pdf',
    fileName: 'AlgoQuest_DSC_Unit_4_Notes.pdf',
    topics: [
      'Singly Linked List (Node, Head, NULL)',
      'Insertion & Deletion Operations',
      'Doubly Linked List (Prev & Next)',
      'Circular Linked List',
      'Arrays vs Linked Lists',
    ],
    qa: [
      {
        q: 'What is a Linked List and what does each node contain?',
        a: 'A Linked List is a dynamic linear data structure made of nodes connected by pointers. Each node in a Singly Linked List stores data and a next pointer pointing to the next node (or NULL at the end).',
      },
      {
        q: 'Compare Arrays and Linked Lists.',
        a: 'Arrays have fixed size, contiguous memory, and O(1) random access. Linked Lists have dynamic size, non-contiguous memory, O(1) insertion/deletion at known positions, and O(n) sequential access.',
      },
      {
        q: 'What is a Doubly Linked List?',
        a: 'A Doubly Linked List has nodes with three fields: prev pointer, data, and next pointer, allowing traversal in both forward and backward directions.',
      },
      {
        q: 'What is a Circular Linked List?',
        a: 'In a Circular Linked List, the last node points back to the head node instead of NULL, forming a closed loop.',
      },
    ],
  },
  {
    id: 5,
    title: 'Unit 5: Trees',
    subtitle: 'Tree Terminology, Binary Trees, Traversals, BST, AVL Trees & B-Trees',
    pages: 'Pages 97–128 (32 pages)',
    pdfPath: '/notes/unit-5.pdf',
    fileName: 'AlgoQuest_DSC_Unit_5_Notes.pdf',
    topics: [
      'Tree Terminology (Root, Leaf, Height, Degree)',
      'Binary Tree & Properties',
      'Inorder, Preorder & Postorder Traversals',
      'Binary Search Tree (BST)',
      'AVL Trees (Balance Factor & Rotations) & B-Trees',
    ],
    qa: [
      {
        q: 'What are the three main Binary Tree traversals?',
        a: 'Inorder (Left, Root, Right), Preorder (Root, Left, Right), and Postorder (Left, Right, Root). Inorder traversal of a BST yields elements in sorted ascending order.',
      },
      {
        q: 'What is a Binary Search Tree (BST)?',
        a: 'A BST is a binary tree where for every node, all keys in its left subtree are smaller than the node key, and all keys in its right subtree are greater than the node key.',
      },
      {
        q: 'What is an AVL Tree and what is Balance Factor?',
        a: 'An AVL Tree is a self-balancing BST where the Balance Factor (Height of Left Subtree - Height of Right Subtree) of every node is -1, 0, or +1. Imbalances are fixed using LL, RR, LR, or RL rotations.',
      },
      {
        q: 'What is a B-Tree used for?',
        a: 'A B-Tree is a self-balancing multi-way search tree optimized for disk-based storage systems such as databases and file systems, minimizing disk I/O operations.',
      },
    ],
  },
];

export default function NotesPage() {
  const [selectedUnitId, setSelectedUnitId] = useState<number>(1);
  const [openQaIndex, setOpenQaIndex] = useState<number | null>(0);

  const currentUnit = UNITS.find((u) => u.id === selectedUnitId) || UNITS[0];

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed relative"
      style={{ backgroundImage: "url('/images/backgrounds/05-goals-moonlit-observatory.webp')" }}
    >
      <div className="min-h-screen bg-gradient-to-b from-[#0b0d1e]/80 via-[#0e1128]/70 to-[#0b0d1e]/90">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ffd24c]/15 border border-[#ffd24c]/40 text-[#ffd24c] text-xs font-pixel mb-3">
              <BookOpen className="w-3.5 h-3.5" />
              DSC STUDY ARCHIVE
            </div>
            <h1 className="text-2xl sm:text-3xl font-pixel text-white tracking-wide">
              UNIT-WISE NOTES &amp; Q&amp;A
            </h1>
            <p className="text-slate-300 text-sm mt-1">
              Download individual unit PDFs and revise exam-ready Questions &amp; Answers.
            </p>
          </div>
        </div>

        {/* Unit Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6">
          {UNITS.map((unit) => {
            const active = unit.id === selectedUnitId;
            return (
              <button
                key={unit.id}
                onClick={() => {
                  setSelectedUnitId(unit.id);
                  setOpenQaIndex(0);
                }}
                className={`px-3 py-2.5 rounded-lg border-2 font-pixel text-xs transition-all text-left cursor-pointer ${
                  active
                    ? 'bg-[#ffd24c] text-[#111326] border-[#ffd24c] shadow-[0_3px_0_#b5891b]'
                    : 'bg-[#171b36]/90 text-slate-200 border-[#2e3561] hover:border-[#ffd24c]/60'
                }`}
              >
                <div className="font-bold">UNIT {unit.id}</div>
                <div className={`text-[10px] truncate mt-0.5 ${active ? 'text-[#111326]/80' : 'text-slate-400'}`}>
                  {unit.title.replace(`Unit ${unit.id}: `, '')}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Unit Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: PDF Download & Topics */}
          <PixelCard className="lg:col-span-1 bg-[#141832]/95 border-[#2f3764] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#ffd24c] font-pixel text-xs mb-2">
                <FileText className="w-4 h-4" />
                <span>{currentUnit.pages}</span>
              </div>
              <h2 className="text-lg font-pixel text-white mb-2">{currentUnit.title}</h2>
              <p className="text-xs text-slate-300 mb-4 leading-relaxed">{currentUnit.subtitle}</p>

              <div className="mb-6">
                <div className="text-[11px] font-pixel text-slate-400 uppercase mb-2">
                  Covered Topics
                </div>
                <ul className="space-y-1.5">
                  {currentUnit.topics.map((topic, i) => (
                    <li key={i} className="text-xs text-slate-200 flex items-start gap-2">
                      <span className="text-[#ffd24c] mt-0.5">▸</span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <a
              href={currentUnit.pdfPath}
              download={currentUnit.fileName}
              className="block w-full"
            >
              <PixelButton variant="gold" className="w-full flex items-center justify-center gap-2 py-3 text-xs">
                <Download className="w-4 h-4" />
                DOWNLOAD UNIT {currentUnit.id} PDF
              </PixelButton>
            </a>
          </PixelCard>

          {/* Right: Questions & Answers */}
          <PixelCard className="lg:col-span-2 bg-[#141832]/95 border-[#2f3764] p-5">
            <div className="flex items-center gap-2 mb-4">
              <HelpCircle className="w-5 h-5 text-[#ffd24c]" />
              <h3 className="text-base font-pixel text-white">
                UNIT {currentUnit.id} — IMPORTANT QUESTIONS &amp; ANSWERS
              </h3>
            </div>

            <div className="space-y-3">
              {currentUnit.qa.map((item, idx) => {
                const isOpen = openQaIndex === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-lg border border-[#2c335e] bg-[#1a1f40]/80 overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenQaIndex(isOpen ? null : idx)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#222852]/70 transition-colors"
                    >
                      <span className="text-sm font-medium text-white">
                        Q{idx + 1}. {item.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#ffd24c] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-[#2c335e]/60">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </PixelCard>
        </div>
      </div>
      </div>
    </div>
  );
}
