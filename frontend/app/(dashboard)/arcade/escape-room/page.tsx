import React, { Suspense } from 'react';
import { Metadata } from 'next';

const EscapeRoomGame = React.lazy(() =>
  import('@/components/games/escape-room/EscapeRoomGame').then((mod) => ({
    default: mod.EscapeRoomGame,
  }))
);

export const metadata: Metadata = {
  title: 'Daily Algorithm Escape Room | AlgoQuest Arcade',
  description: 'A new 10-room procedurally generated procedural dungeon every day at 00:00 UTC. Can you escape?',
};

export default function EscapeRoomPage() {
  return (
    <main className="w-full">
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center font-pixel text-xs text-white">
            LOADING DUNGEON...
          </div>
        }
      >
        <EscapeRoomGame />
      </Suspense>
    </main>
  );
}
