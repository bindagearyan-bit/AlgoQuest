'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '@/lib/api/auth';
import { PixelButton } from '@/components/ui/PixelButton';
import { Checkbox } from '@/components/ui/8bit/checkbox';
import { Shield, Compass, Flame, AlertCircle, Sparkles } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().min(3, 'Please enter your email or username'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTier, setSelectedTier] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('BEGINNER');
  const [rememberEmail, setRememberEmail] = useState(true);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('algoquest_saved_email');
      if (saved) setValue('email', saved);
    } catch {}
  }, [setValue]);

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setServerError(null);
    try {
      try {
        if (rememberEmail) {
          localStorage.setItem('algoquest_saved_email', data.email.trim());
        } else {
          localStorage.removeItem('algoquest_saved_email');
        }
      } catch {}
      await authApi.login({
        email: data.email,
        password: data.password,
        selectedLevel: selectedTier,
      });
      router.push('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Invalid credentials. Please verify and retry.';
      const cleanMsg =
        msg.includes('prisma') || msg.includes('database') || msg.includes('5432')
          ? 'Guild registry temporarily offline. Please try again shortly.'
          : msg;
      setServerError(cleanMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen w-full max-w-full overflow-x-hidden bg-[#111430] text-white flex flex-col lg:block">
      {/* UNIFIED 4K PIXEL-ART FANTASY WORLD BACKGROUND (Desktop & Tablet Full-Bleed Scene) */}
      <div className="relative w-full h-[250px] sm:h-[310px] lg:fixed lg:inset-0 lg:h-full lg:w-full z-0 overflow-hidden select-none pointer-events-none">
        <Image
          src="/images/login-kingdom-master.webp"
          alt="AlgoQuest 16-bit fantasy kingdom at sunset with floating islands, medieval castle, waterfalls, and adventurer knight"
          fill
          priority
          quality={100}
          unoptimized
          sizes="100vw"
          className="object-cover object-[20%_65%] lg:object-center"
          style={{ imageRendering: 'pixelated' }}
        />

        {/* Subtle Top-Left Twilight Scrim so Header & Headline stay razor-sharp without hiding artwork */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E112A]/65 via-transparent to-[#0E112A]/35 lg:bg-gradient-to-r lg:from-[#0E112A]/45 lg:via-transparent lg:to-[#0E112A]/15" />

        {/* Mobile/Tablet Logo + Headline inside compact top banner */}
        <div className="relative z-10 lg:hidden h-full flex flex-col justify-between p-5 sm:p-7">
          <Link
            href="/"
            className="pointer-events-auto inline-flex items-center gap-2.5 self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD666] rounded-xl"
          >
            <div className="w-9 h-9 rounded-lg bg-[#0B0D1E] flex items-center justify-center overflow-hidden border-2 border-[#FFD24C] shadow-[0_3px_0_#100E22] p-0.5">
              <img
                src="/images/algoquest-logo.png"
                alt="AlgoQuest Logo"
                className="w-full h-full object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
            <span className="font-pixel text-base sm:text-lg text-white tracking-wider drop-shadow-[2px_2px_0_#100E22]">
              ALGOQUEST
            </span>
          </Link>

          <div className="max-w-lg space-y-1.5">
            <h1 className="font-pixel text-xs sm:text-sm text-[#FFF6DC] leading-relaxed drop-shadow-[2px_2px_0_#100E22]">
              YOUR JOURNEY TO MASTER DSA BEGINS HERE.
            </h1>
            <p className="font-body text-xs sm:text-sm text-[#E2D9F3] leading-snug drop-shadow-[1px_1px_0_#100E22]">
              Explore algorithmic worlds, overcome coding challenges and master the art of problem solving.
            </p>
          </div>
        </div>
      </div>

      {/* FOREGROUND UNIFIED GAME INTERFACE LAYER */}
      <div className="relative z-10 w-full lg:min-h-screen max-w-[1920px] mx-auto px-4 py-6 sm:px-8 lg:px-10 xl:px-14 lg:py-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        {/* Desktop Branding & World Narrative (Positioned cleanly in Upper-Left Twilight Sky) */}
        <header className="hidden lg:flex flex-col justify-start self-start pt-2 xl:pt-4 max-w-[440px] xl:max-w-[520px] space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-3 self-start group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD666] rounded-xl p-1 -ml-1"
          >
            <div className="w-10 h-10 rounded-lg bg-[#0B0D1E] flex items-center justify-center overflow-hidden border-2 border-[#FFD24C] shadow-[0_3px_0_#100E22] group-hover:scale-105 transition-transform p-0.5">
              <img
                src="/images/algoquest-logo.png"
                alt="AlgoQuest Logo"
                className="w-full h-full object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
            <span className="font-pixel text-lg xl:text-xl text-[#FFF8E6] tracking-wider drop-shadow-[2px_2px_0_#100E22]">
              ALGOQUEST
            </span>
          </Link>

          <div className="space-y-3 pt-1">
            <h1 className="font-pixel text-sm xl:text-[17px] 2xl:text-[19px] text-[#FFF6DC] leading-[1.85] tracking-wide drop-shadow-[3px_3px_0_#100E22]">
              YOUR JOURNEY TO MASTER DSA BEGINS HERE.
            </h1>
            <p className="font-body text-sm xl:text-base text-[#E6DCF5] leading-relaxed max-w-md drop-shadow-[1px_2px_0_#100E22]">
              Explore algorithmic worlds, overcome coding challenges and master the art of problem solving.
            </p>
          </div>
        </header>

        {/* INTEGRATED ANCIENT RPG QUEST BOARD (Docked cleanly between the two Sanctuary Lanterns) */}
        <section
          aria-label="Adventurer Quest Login Board"
          className="w-full max-w-[450px] lg:w-[400px] xl:w-[436px] mx-auto lg:mx-0 lg:mr-[3%] xl:mr-[4.5%] lg:mt-6"
        >
          {/* Outer Carved Stone & Aged Gold Quest Frame */}
          <div className="relative bg-[#171230]/95 border-[3px] border-[#100E22] ring-2 ring-[#D49B42] shadow-[0_14px_36px_rgba(10,8,26,0.75),6px_6px_0_#100E22] p-1.5 sm:p-2">
            {/* Warm Amber Top-Rim Lantern Highlight */}
            <div aria-hidden="true" className="absolute inset-x-4 top-0 h-[2px] bg-[#FFD666]/65 pointer-events-none" />
            {/* 4 Corner Gold Rivet Plates */}
            <span aria-hidden="true" className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-[#FFD666] border-2 border-[#100E22] block" />
            <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-[#FFD666] border-2 border-[#100E22] block" />
            <span aria-hidden="true" className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-[#FFD666] border-2 border-[#100E22] block" />
            <span aria-hidden="true" className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-[#FFD666] border-2 border-[#100E22] block" />

            {/* Inner Beveled Stone & Parchment Tablet Surface */}
            <div className="border-2 border-[#4B3F72] bg-gradient-to-b from-[#231C46] via-[#1D173A] to-[#171230] px-5 py-5 sm:px-7 sm:py-6">
              {/* Engraved Quest Crest Header */}
              <div className="text-center pb-4 mb-4 border-b-2 border-[#3C3163]">
                <div className="inline-flex items-center gap-2 px-3 py-1 mb-2 bg-[#120F28] border border-[#D49B42]/70 text-[#FFD666]">
                  <Sparkles size={12} className="text-[#FFD666]" />
                  <span className="font-pixel text-[8px] tracking-widest uppercase">
                    GUILD SANCTUARY GATE
                  </span>
                </div>
                <h2 className="font-pixel text-xs sm:text-sm text-[#FFF6DC] tracking-wider uppercase drop-shadow-[2px_2px_0_#100E22]">
                  RESUME YOUR QUEST
                </h2>
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="mb-4 p-3 bg-[#3A1727] border-2 border-[#E35664] flex items-start gap-2.5 text-[#FFD6DC]"
                >
                  <AlertCircle size={15} className="shrink-0 mt-0.5 text-[#FF8A94]" />
                  <span className="font-pixel text-[9px] leading-relaxed">{serverError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5 sm:space-y-4">
                {/* Email or Username Field */}
                <div>
                  <label
                    htmlFor="login-email"
                    className="block font-pixel text-[9px] sm:text-[10px] text-[#FFD666] uppercase tracking-wider mb-1.5"
                  >
                    EMAIL OR USERNAME
                  </label>
                  <input
                    id="login-email"
                    type="text"
                    autoComplete="username"
                    placeholder="hero@algoquest.dev or username"
                    {...register('email')}
                    className={`w-full px-3.5 py-2.5 font-body text-sm text-[#1B1638] bg-[#F7EEDB] border-2 outline-none transition-colors placeholder:text-[#7D7060] ${
                      errors.email
                        ? 'border-[#E35664] focus:border-[#FF8A94]'
                        : 'border-[#8E6A3A] focus:border-[#FFD666] shadow-[inset_0_2px_4px_rgba(16,14,34,0.18)]'
                    }`}
                  />
                  {errors.email?.message && (
                    <p className="mt-1 font-pixel text-[9px] text-[#FF8A94]">{errors.email.message}</p>
                  )}
                </div>

                {/* Password Field */}
                <div>
                  <label
                    htmlFor="login-password"
                    className="block font-pixel text-[9px] sm:text-[10px] text-[#FFD666] uppercase tracking-wider mb-1.5"
                  >
                    PASSWORD
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    {...register('password')}
                    className={`w-full px-3.5 py-2.5 font-body text-sm text-[#1B1638] bg-[#F7EEDB] border-2 outline-none transition-colors placeholder:text-[#7D7060] ${
                      errors.password
                        ? 'border-[#E35664] focus:border-[#FF8A94]'
                        : 'border-[#8E6A3A] focus:border-[#FFD666] shadow-[inset_0_2px_4px_rgba(16,14,34,0.18)]'
                    }`}
                  />
                  {errors.password?.message && (
                    <p className="mt-1 font-pixel text-[9px] text-[#FF8A94]">{errors.password.message}</p>
                  )}
                </div>

                {/* Remember Email Checkbox */}
                <div className="flex items-center gap-3 pt-1">
                  <Checkbox
                    id="remember-email"
                    checked={rememberEmail}
                    onCheckedChange={(checked) => setRememberEmail(Boolean(checked))}
                    className="bg-[#F7EEDB]"
                  />
                  <label
                    htmlFor="remember-email"
                    className="font-body text-xs sm:text-sm text-[#E6DCF5] cursor-pointer select-none"
                  >
                    Remember my email on this device
                  </label>
                </div>

                {/* 3 Expedition Tiers */}
                <div className="pt-0.5">
                  <span className="block font-pixel text-[9px] sm:text-[10px] text-[#E6DCF5] uppercase tracking-wider mb-2">
                    SELECT YOUR EXPEDITION TIER:
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedTier('BEGINNER')}
                      aria-pressed={selectedTier === 'BEGINNER'}
                      className={`min-w-0 flex flex-col items-center justify-center py-2.5 px-1 sm:px-1.5 border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD666] ${
                        selectedTier === 'BEGINNER'
                          ? 'bg-[#203D3C] border-[#78C48A] shadow-[0_3px_0_#100E22] text-white'
                          : 'bg-[#14102B] border-[#3C3163] text-[#B8AED4] hover:border-[#6B5B9E]'
                      }`}
                    >
                      <Shield size={15} className="text-[#78C48A] mb-1 shrink-0" />
                      <span className="font-pixel text-[6.5px] sm:text-[8px] leading-tight text-center break-words max-w-full">BEGINNER</span>
                      <span className="font-body text-[10px] opacity-80 mt-0.5">Tier 1</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedTier('INTERMEDIATE')}
                      aria-pressed={selectedTier === 'INTERMEDIATE'}
                      className={`min-w-0 flex flex-col items-center justify-center py-2.5 px-1 sm:px-1.5 border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD666] ${
                        selectedTier === 'INTERMEDIATE'
                          ? 'bg-[#3D311E] border-[#FFD666] shadow-[0_3px_0_#100E22] text-white'
                          : 'bg-[#14102B] border-[#3C3163] text-[#B8AED4] hover:border-[#6B5B9E]'
                      }`}
                    >
                      <Compass size={15} className="text-[#FFD666] mb-1 shrink-0" />
                      <span className="font-pixel text-[5.5px] sm:text-[8px] leading-tight text-center whitespace-nowrap">INTERMEDIATE</span>
                      <span className="font-body text-[10px] opacity-80 mt-0.5">Tier 2</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedTier('ADVANCED')}
                      aria-pressed={selectedTier === 'ADVANCED'}
                      className={`min-w-0 flex flex-col items-center justify-center py-2.5 px-1 sm:px-1.5 border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD666] ${
                        selectedTier === 'ADVANCED'
                          ? 'bg-[#3E1C2E] border-[#E35664] shadow-[0_3px_0_#100E22] text-white'
                          : 'bg-[#14102B] border-[#3C3163] text-[#B8AED4] hover:border-[#6B5B9E]'
                      }`}
                    >
                      <Flame size={15} className="text-[#E35664] mb-1 shrink-0" />
                      <span className="font-pixel text-[6.5px] sm:text-[8px] leading-tight text-center break-words max-w-full">ADVANCED</span>
                      <span className="font-body text-[10px] opacity-80 mt-0.5">Tier 3</span>
                    </button>
                  </div>
                </div>

                {/* Primary Quest Action Button */}
                <div className="pt-1.5">
                  <PixelButton
                    type="submit"
                    variant="gold"
                    size="lg"
                    fullWidth
                    disabled={isLoading}
                    className="rounded-none border-[3px] border-[#100E22] shadow-[0_4px_0_#100E22] bg-[#FFD666] hover:bg-[#FFE188] text-[#1A1532]"
                  >
                    {isLoading ? 'VERIFYING CREDENTIALS...' : `ENTER AS ${selectedTier}`}
                  </PixelButton>
                </div>
              </form>

              <div className="mt-4 pt-3.5 border-t border-[#3C3163] text-center">
                <p className="font-body text-xs sm:text-sm text-[#D8CEE8]">
                  New to the guild?{' '}
                  <Link
                    href="/signup"
                    className="font-pixel text-[9px] sm:text-[10px] text-[#FFD666] hover:text-[#FFF3B8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD666] px-1"
                  >
                    ENLIST HERE
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
