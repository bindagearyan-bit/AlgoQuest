'use client';

import React from 'react';
import Image from 'next/image';

export const SkylineBackground: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden bg-[#0D1028]">
      {/* Full-bleed 4K Fantasy Floating-Island Background */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
      >
        <div className="relative w-full h-full animate-hero-drift">
          <Image
            src="/images/hero-world-4k.webp"
            alt="AlgoQuest fantasy floating-island kingdom"
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-[55%_42%] sm:object-center"
          />
        </div>

        {/* CSS-only contrast scrims for crisp readability without altering the artwork */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D1028]/72 via-[#0D1028]/45 to-[#0D1028]/78" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(13,16,40,0.42)_0%,transparent_72%)]" />
      </div>

      {/* Main Page Content */}
      <div className="relative z-10 flex-1">{children}</div>
    </div>
  );
};
