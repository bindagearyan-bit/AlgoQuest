'use client';

import React from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { TopNavBar } from '@/components/layout/TopNavBar';
import { PageSceneBackground } from '@/components/layout/PageSceneBackground';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = useAuth(true);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white font-pixel text-xs">
        INITIALIZING HERO PROFILE...
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-gradient-to-b from-[#F3C8DD] via-[#C7D3F5] to-[#FCE4C8]">
      <PageSceneBackground />
      <TopNavBar />
      <main className="relative z-10 flex-1 w-full max-w-full overflow-x-hidden">{children}</main>
    </div>
  );
}

