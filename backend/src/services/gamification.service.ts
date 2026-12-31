import prisma from '../config/prisma';
import redis from '../config/redis';
import { memoryUsers, saveStateToDisk } from './auth.service';
import { getEffectiveStreakDays } from '../utils/streak';

export class GamificationService {
  private async safeDb<T = any>(op: () => Promise<T>): Promise<T> {
    return Promise.race([
      op(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Prisma Timeout')), 8000)),
    ]);
  }

  async consumeHeart(userId: string) {
    try {
      const user = await this.safeDb(() => prisma.user.findUnique({ where: { id: userId } }));
      if (user) {
        if (user.hearts <= 0) {
          return {
            hearts: 0,
            message: 'No hearts left! Wait for regeneration or refill with gems.',
            empty: true,
          };
        }

        const updated = await this.safeDb(() =>
          prisma.user.update({
            where: { id: userId },
            data: {
              hearts: { decrement: 1 },
            },
          })
        );

        const key = `heart:regen:${userId}`;
        const exists = await redis.get(key);
        if (!exists) {
          await redis.set(key, String(Date.now() + 1800 * 1000), 'EX', 1800);
        }

        return {
          hearts: updated.hearts,
          maxHearts: updated.maxHearts,
          regenSecondsRemaining: 1800,
        };
      }
    } catch {
      // Offline fallback below
    }

    const memUser = memoryUsers.get(userId);
    if (memUser) {
      if ((memUser.hearts ?? 5) <= 0) {
        return {
          hearts: 0,
          message: 'No hearts left! Wait for regeneration or refill with gems.',
          empty: true,
        };
      }
      memUser.hearts = Math.max(0, (memUser.hearts ?? 5) - 1);
      memoryUsers.set(userId, memUser);
      saveStateToDisk();
      return {
        hearts: memUser.hearts,
        maxHearts: memUser.maxHearts ?? 5,
        regenSecondsRemaining: 1800,
      };
    }

    return {
      hearts: 4,
      maxHearts: 5,
      regenSecondsRemaining: 1800,
    };
  }

  async refillHearts(userId: string) {
    const REFILL_COST_GEMS = 50;
    try {
      const user = await this.safeDb(() => prisma.user.findUnique({ where: { id: userId } }));
      if (user) {
        if (user.gems < REFILL_COST_GEMS) {
          const err: any = new Error(`Not enough gems. Need ${REFILL_COST_GEMS} gems to refill hearts.`);
          err.statusCode = 400;
          throw err;
        }

        const updated = await this.safeDb(() =>
          prisma.user.update({
            where: { id: userId },
            data: {
              gems: { decrement: REFILL_COST_GEMS },
              hearts: 5,
            },
          })
        );

        await redis.del(`heart:regen:${userId}`);

        return {
          hearts: updated.hearts,
          gems: updated.gems,
          message: 'Hearts fully restored!',
        };
      }
    } catch (e: any) {
      if (e?.statusCode) throw e;
    }

    const memUser = memoryUsers.get(userId);
    if (memUser) {
      if ((memUser.gems ?? 100) < REFILL_COST_GEMS) {
        const err: any = new Error(`Not enough gems. Need ${REFILL_COST_GEMS} gems to refill hearts.`);
        err.statusCode = 400;
        throw err;
      }
      memUser.gems = (memUser.gems ?? 100) - REFILL_COST_GEMS;
      memUser.hearts = 5;
      memoryUsers.set(userId, memUser);
      saveStateToDisk();
      return {
        hearts: memUser.hearts,
        gems: memUser.gems,
        message: 'Hearts fully restored!',
      };
    }

    return {
      hearts: 5,
      gems: 50,
      message: 'Hearts fully restored!',
    };
  }

  async getLeaderboard(league = 'BRONZE', limit = 50) {
    try {
      const users = await this.safeDb(() =>
        prisma.user.findMany({
          where: {
            currentLeague: league as any,
          },
          orderBy: {
            xp: 'desc',
          },
          take: limit,
          select: {
            id: true,
            username: true,
            avatar: true,
            xp: true,
            streakCount: true,
            streakDays: true,
            lastStudyDate: true,
            currentLeague: true,
            selectedLevel: true,
          },
        })
      );

      // Always return real database records (including [] if division has no players yet)
      return (users || []).map((u: any, index: number) => ({
        rank: index + 1,
        ...u,
        streakCount: getEffectiveStreakDays(u.streakDays ?? u.streakCount, u.lastStudyDate),
      }));
    } catch {
      // Only if database is unreachable: return real in-memory session users in this league (never preseeded bots)
      const memList = Array.from(memoryUsers.values())
        .filter((u: any) => (u.currentLeague || 'BRONZE') === league)
        .sort((a: any, b: any) => (b.xp || 0) - (a.xp || 0))
        .slice(0, limit)
        .map((u: any, index: number) => ({
          rank: index + 1,
          id: u.id,
          username: u.username,
          avatar: u.avatar,
          xp: u.xp ?? 0,
          streakCount: getEffectiveStreakDays(u.streakDays ?? u.streakCount, u.lastStudyDate),
          currentLeague: u.currentLeague || 'BRONZE',
          selectedLevel: u.selectedLevel || 'BEGINNER',
        }));
      return memList;
    }
  }

  async getBadges(userId: string) {
    const allBadges = [
      { id: 'first_quest', title: 'First Steps', description: 'Complete your first theory stage', icon: '🌱' },
      { id: 'streak_3', title: 'On Fire', description: 'Maintain a 3-day quest streak', icon: '🔥' },
      { id: 'boss_slayer', title: 'Boss Slayer', description: 'Defeat your first Level Boss', icon: '⚔️' },
      { id: 'perfect_quiz', title: 'Brainiac', description: 'Score 100% on any stage quiz', icon: '🧠' },
      { id: 'code_master', title: 'Syntax Hero', description: 'Pass all test cases on a Boss problem', icon: '💻' },
    ];

    try {
      const achievements = await this.safeDb(() =>
        prisma.userAchievement.findMany({
          where: { userId },
          orderBy: { unlockedAt: 'desc' },
        })
      );

      const unlockedIds = new Set(achievements.map((a: any) => a.achievement));

      return allBadges.map((badge) => ({
        ...badge,
        isUnlocked: unlockedIds.has(badge.id),
        unlockedAt: achievements.find((a: any) => a.achievement === badge.id)?.unlockedAt || null,
      }));
    } catch {
      return allBadges.map((b, idx) => ({
        ...b,
        isUnlocked: idx === 0,
        unlockedAt: idx === 0 ? new Date().toISOString() : null,
      }));
    }
  }
}

export const gamificationService = new GamificationService();
