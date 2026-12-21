'use client';

import React from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

interface SceneConfig {
  src: string;
  alt: string;
  scrimClass: string;
}

const ROUTE_SCENES: Array<{ match: (path: string) => boolean; config: SceneConfig }> = [
  {
    match: (p) => p === '/dashboard' || p.startsWith('/dashboard/'),
    config: {
      src: '/images/backgrounds/01-dashboard-dawn-citadel.webp',
      alt: 'Dawn Sky-Citadel Balcony and Overworld Terrace',
      scrimClass: 'bg-gradient-to-b from-[#10142A]/25 via-[#10142A]/15 to-[#10142A]/35',
    },
  },
  {
    match: (p) => p === '/roadmap' || p.startsWith('/roadmap/'),
    config: {
      src: '/images/backgrounds/02-roadmap-sky-archipelago.webp',
      alt: 'High-Altitude Aerial Archipelago Sky with Six Biomes',
      scrimClass: 'bg-gradient-to-b from-[#F8F6FF]/20 via-transparent to-[#1B2A4A]/20',
    },
  },
  {
    match: (p) => p === '/leaderboard' || p.startsWith('/leaderboard/'),
    config: {
      src: '/images/backgrounds/03-leaderboard-royal-courtyard.webp',
      alt: 'Grand Royal Courtyard of Champions at Golden Dusk',
      scrimClass: 'bg-gradient-to-b from-[#0E1128]/35 via-[#0E1128]/25 to-[#0E1128]/45',
    },
  },
  {
    match: (p) => p === '/squad' || p.startsWith('/squad/'),
    config: {
      src: '/images/backgrounds/04-squad-starry-camp.webp',
      alt: 'Starry Night Campfire Clearing',
      scrimClass: 'bg-gradient-to-b from-[#0B1024]/30 via-[#0B1024]/25 to-[#0B1024]/45',
    },
  },
  {
    match: (p) => p === '/goals' || p.startsWith('/goals/'),
    config: {
      src: '/images/backgrounds/05-goals-moonlit-observatory.webp',
      alt: 'Moonlit Observatory and Ancient Rune Pond',
      scrimClass: 'bg-gradient-to-b from-[#0D0F29]/30 via-[#0D0F29]/25 to-[#0D0F29]/45',
    },
  },
  {
    match: (p) => p === '/discussion' || p.startsWith('/discussion/'),
    config: {
      src: '/images/backgrounds/06-discussion-tavern-square.webp',
      alt: 'Evening Village Tavern Courtyard and Lantern Square',
      scrimClass: 'bg-gradient-to-b from-[#0E122B]/35 via-[#0E122B]/25 to-[#0E122B]/45',
    },
  },
  {
    match: (p) => p === '/arcade' || p.startsWith('/arcade/'),
    config: {
      src: '/images/backgrounds/07-arcade-mystic-dungeon.webp',
      alt: 'Mystic Dungeon Debugger Portal Chamber',
      scrimClass: 'bg-gradient-to-b from-[#0D0B2E]/35 via-[#0D0B2E]/25 to-[#0D0B2E]/50',
    },
  },
];

export const PageSceneBackground: React.FC = () => {
  const pathname = usePathname() || '';
  const matched = ROUTE_SCENES.find((entry) => entry.match(pathname));

  if (!matched) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
    >
      <Image
        src={matched.config.src}
        alt={matched.config.alt}
        fill
        priority
        unoptimized
        sizes="100vw"
        className="object-cover object-center"
        style={{ imageRendering: 'pixelated' }}
      />
      <div className={`absolute inset-0 ${matched.config.scrimClass}`} />
    </div>
  );
};
