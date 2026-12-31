import fs from 'fs';
import path from 'path';
import os from 'os';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma';
import redis from '../config/redis';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { getEffectiveStreakDays } from '../utils/streak';

// Resilient memory store when PostgreSQL server is offline locally
export const memoryUsers = new Map<string, any>();
export const memoryProgress = new Map<string, any[]>();
export const memoryBadges = new Map<number, any>();
export const memoryUserBadges = new Map<string, any[]>();
export const memoryDailyRuns = new Map<string, any[]>();
export const memorySubmissions = new Map<string, any[]>();

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'algoquest_data')
  : path.resolve(process.cwd(), 'data');
const STATE_FILE = path.join(DATA_DIR, 'user_state.json');

export function saveStateToDisk() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const payload = {
      users: Array.from(memoryUsers.entries()),
      progress: Array.from(memoryProgress.entries()),
      userBadges: Array.from(memoryUserBadges.entries()),
      dailyRuns: Array.from(memoryDailyRuns.entries()),
      submissions: Array.from(memorySubmissions.entries()),
      updatedAt: new Date().toISOString(),
    };
    fs.writeFileSync(STATE_FILE, JSON.stringify(payload, null, 2), 'utf-8');
  } catch {
    // Non-blocking fallback
  }
}

export function loadStateFromDisk(): boolean {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf-8');
      const payload = JSON.parse(raw);
      if (Array.isArray(payload.users)) {
        for (const [k, v] of payload.users) {
          memoryUsers.set(k, v);
        }
      }
      if (Array.isArray(payload.progress)) {
        for (const [k, v] of payload.progress) {
          memoryProgress.set(k, v);
        }
      }
      if (Array.isArray(payload.userBadges)) {
        for (const [k, v] of payload.userBadges) {
          memoryUserBadges.set(k, v);
        }
      }
      if (Array.isArray(payload.dailyRuns)) {
        for (const [k, v] of payload.dailyRuns) {
          memoryDailyRuns.set(k, v);
        }
      }
      if (Array.isArray(payload.submissions)) {
        for (const [k, v] of payload.submissions) {
          memorySubmissions.set(k, v);
        }
      }
      return true;
    }
  } catch {
    // Fall back to seed defaults
  }
  return false;
}

const DEFAULT_SALT = bcrypt.genSaltSync(10);
const DEFAULT_HASH = bcrypt.hashSync('password123', DEFAULT_SALT);

const DEFAULT_USER = {
  id: 'user_default_aryan',
  email: 'bindagearyan@gmail.com',
  username: 'aryan',
  passwordHash: DEFAULT_HASH,
  avatar: 'default_avatar.png',
  selectedLevel: 'BEGINNER',
  xp: 150,
  gems: 100,
  hearts: 5,
  maxHearts: 5,
  streakCount: 0,
  streakDays: 0,
  lastStudyDate: null,
  longestStreak: 0,
  currentLeague: 'BRONZE',
  createdAt: new Date(),
  updatedAt: new Date(),
};

// Initialize from persistent disk state or seed defaults
const isStateLoaded = loadStateFromDisk();

if (!isStateLoaded || !memoryUsers.has(DEFAULT_USER.id)) {
  memoryUsers.set(DEFAULT_USER.id, DEFAULT_USER);
  memoryProgress.set(DEFAULT_USER.id, [
    {
      id: 'prog_default_1',
      userId: DEFAULT_USER.id,
      sublevelId: 1,
      currentStage: 3,
      isCompleted: true, // Sublevel 1: Concept & Need is COMPLETED!
      sublevel: {
        id: 1,
        title: 'Concept & Need of Data Structures',
        level: { id: 1, title: 'Level 1: Foundations Island (Beginner Village) — Basics of Data Structures' },
      },
    },
    {
      id: 'prog_default_2',
      userId: DEFAULT_USER.id,
      sublevelId: 2,
      currentStage: 3,
      isCompleted: true, // Sublevel 2: ADTs is COMPLETED!
      sublevel: {
        id: 2,
        title: 'Abstract Data Types (ADTs)',
        level: { id: 1, title: 'Level 1: Foundations Island (Beginner Village) — Basics of Data Structures' },
      },
    },
    {
      id: 'prog_default_3',
      userId: DEFAULT_USER.id,
      sublevelId: 3,
      currentStage: 1,
      isCompleted: false, // Sublevel 3: Types of DS is UNLOCKED & in progress!
      sublevel: {
        id: 3,
        title: 'Types of Data Structures',
        level: { id: 1, title: 'Level 1: Foundations Island (Beginner Village) — Basics of Data Structures' },
      },
    },
  ]);
  saveStateToDisk();
} else {
  // If state was loaded, guarantee invariant that Sublevel 1 is completed if Sublevel 2 is completed
  const aryanProgs = memoryProgress.get(DEFAULT_USER.id) || [];
  const prog2 = aryanProgs.find((p: any) => p.sublevelId === 2);
  let prog1 = aryanProgs.find((p: any) => p.sublevelId === 1);

  if (prog2?.isCompleted) {
    if (!prog1) {
      prog1 = {
        id: 'prog_default_1',
        userId: DEFAULT_USER.id,
        sublevelId: 1,
        currentStage: 3,
        isCompleted: true,
      };
      aryanProgs.push(prog1);
    } else {
      prog1.isCompleted = true;
      prog1.currentStage = 3;
    }
    memoryProgress.set(DEFAULT_USER.id, aryanProgs);
    saveStateToDisk();
  }
}

export class AuthService {
  private async safeDb<T = any>(op: () => Promise<T>): Promise<T> {
    return Promise.race([
      op(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Prisma Timeout')), 8000)),
    ]);
  }

  async signup(data: { email: string; username: string; password: string; selectedLevel?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' }) {
    const normalizedEmail = data.email.trim().toLowerCase();
    const normalizedUsername = data.username.trim();
    let existing: any = null;
    let isDbAvailable = true;
    let user: any = null;
    const selectedLevel = data.selectedLevel || 'BEGINNER';

    try {
      existing = await this.safeDb(() =>
        prisma.user.findFirst({
          where: {
            OR: [
              { email: { equals: normalizedEmail, mode: 'insensitive' } },
              { username: { equals: normalizedUsername, mode: 'insensitive' } },
            ],
          },
        })
      );
    } catch (e) {
      isDbAvailable = false;
      // Database offline -> fallback to in-memory store
      for (const u of memoryUsers.values()) {
        if (u.email?.toLowerCase() === normalizedEmail || u.username?.toLowerCase() === normalizedUsername.toLowerCase()) {
          existing = u;
          break;
        }
      }
    }

    if (existing) {
      if (existing.email?.toLowerCase() === normalizedEmail) {
        const err: any = new Error('An adventurer with this email already exists');
        err.statusCode = 409;
        throw err;
      } else {
        const err: any = new Error('Username is already taken by another adventurer');
        err.statusCode = 409;
        throw err;
      }
    } else {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(data.password, salt);

      if (isDbAvailable) {
        try {
          user = await prisma.user.create({
            data: {
              email: normalizedEmail,
              username: normalizedUsername,
              passwordHash,
              selectedLevel,
              xp: 0,
              gems: 100,
              hearts: 5,
              maxHearts: 5,
              streakCount: 0,
              longestStreak: 0,
              currentLeague: 'BRONZE',
            },
          });

          if (selectedLevel === 'BEGINNER') {
            const firstSublevel = await prisma.sublevel.findFirst({
              orderBy: { id: 'asc' },
            });
            if (firstSublevel) {
              await prisma.userProgress.create({
                data: {
                  userId: user.id,
                  sublevelId: firstSublevel.id,
                  currentStage: 1,
                  isCompleted: false,
                },
              });
            }
          }
        } catch {
          isDbAvailable = false;
        }
      }

      if (!isDbAvailable || !user) {
        const id = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        user = {
          id,
          email: normalizedEmail,
          username: normalizedUsername,
          passwordHash,
          avatar: 'default_avatar.png',
          selectedLevel,
          xp: 0,
          gems: 100,
          hearts: 5,
          maxHearts: 5,
          streakCount: 0,
          longestStreak: 0,
          currentLeague: 'BRONZE',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        memoryUsers.set(id, user);

        memoryProgress.set(id, [
          {
            id: `prog_1`,
            userId: id,
            sublevelId: 1,
            currentStage: 1,
            isCompleted: false,
            sublevel: {
              id: 1,
              title: 'Concept & Need of Data Structures',
              level: { id: 1, title: 'Level 1: Foundations Island (Beginner Village) — Basics of Data Structures' },
            },
          },
        ]);
        saveStateToDisk();
      }
    }

    const payload = { userId: user.id, email: user.email, username: user.username };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        xp: user.xp,
        gems: user.gems,
        hearts: user.hearts,
        streakCount: getEffectiveStreakDays(user.streakDays ?? user.streakCount, user.lastStudyDate),
        streakDays: getEffectiveStreakDays(user.streakDays ?? user.streakCount, user.lastStudyDate),
        lastStudyDate: user.lastStudyDate || null,
        selectedLevel: user.selectedLevel,
        currentLeague: user.currentLeague,
        requiresPlacementQuiz: selectedLevel !== 'BEGINNER',
      },
      accessToken,
      refreshToken,
    };
  }

  async login(data: { email: string; password: string; selectedLevel?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' }) {
    const identifier = data.email.trim();
    const identifierLower = identifier.toLowerCase();
    let user: any = null;

    try {
      user = await this.safeDb(() =>
        prisma.user.findFirst({
          where: {
            OR: [
              { email: { equals: identifierLower, mode: 'insensitive' } },
              { username: { equals: identifier, mode: 'insensitive' } },
            ],
          },
        })
      );
    } catch {
      for (const u of memoryUsers.values()) {
        if (u.email?.toLowerCase() === identifierLower || u.username?.toLowerCase() === identifierLower) {
          user = u;
          break;
        }
      }
    }

    if (!user) {
      // Check in memory users
      for (const u of memoryUsers.values()) {
        if (u.email?.toLowerCase() === identifierLower || u.username?.toLowerCase() === identifierLower) {
          user = u;
          break;
        }
      }
    }

    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    // Update selected level & lastActiveDate in DB when reachable
    try {
      await this.safeDb(() =>
        prisma.user.update({
          where: { id: user.id },
          data: {
            ...(data.selectedLevel ? { selectedLevel: data.selectedLevel } : {}),
            lastActiveDate: new Date(),
          },
        })
      );
      if (data.selectedLevel) {
        user.selectedLevel = data.selectedLevel;
      }
    } catch {
      if (data.selectedLevel) {
        user.selectedLevel = data.selectedLevel;
      }
      memoryUsers.set(user.id, user);
      saveStateToDisk();
    }

    const payload = { userId: user.id, email: user.email, username: user.username };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        xp: user.xp,
        gems: user.gems,
        hearts: user.hearts,
        streakCount: getEffectiveStreakDays(user.streakDays ?? user.streakCount, user.lastStudyDate),
        streakDays: getEffectiveStreakDays(user.streakDays ?? user.streakCount, user.lastStudyDate),
        lastStudyDate: user.lastStudyDate || null,
        selectedLevel: user.selectedLevel,
        currentLeague: user.currentLeague,
      },
      accessToken,
      refreshToken,
    };
  }

  async refresh(refreshToken: string) {
    const isRevoked = await redis.get(`refresh:revoked:${refreshToken}`);
    if (isRevoked) {
      throw new Error('Refresh token has been revoked');
    }

    const decoded = verifyRefreshToken(refreshToken);
    let user: any = null;

    try {
      user = await this.safeDb(() =>
        prisma.user.findUnique({
          where: { id: decoded.userId },
        })
      );
    } catch {
      user = memoryUsers.get(decoded.userId);
    }

    if (!user) {
      user = memoryUsers.get(decoded.userId);
    }

    if (!user) {
      throw new Error('User not found');
    }

    // Rotate refresh token: revoke old token for 7 days and issue a fresh pair
    await redis.set(`refresh:revoked:${refreshToken}`, '1', 'EX', 7 * 24 * 60 * 60);

    const payload = { userId: user.id, email: user.email, username: user.username };
    const newAccessToken = signAccessToken(payload);
    const newRefreshToken = signRefreshToken(payload);
    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async logout(refreshToken?: string) {
    if (refreshToken) {
      await redis.set(`refresh:revoked:${refreshToken}`, '1', 'EX', 7 * 24 * 60 * 60);
    }
  }

  async getMe(userId: string) {
    try {
      const user = await this.safeDb(() =>
        prisma.user.findUnique({
          where: { id: userId },
          include: {
            progress: {
              include: {
                sublevel: {
                  include: { level: true },
                },
              },
            },
          },
        })
      );

      if (user) {
        const { passwordHash, ...safeUser } = user;
        const effectiveStreak = getEffectiveStreakDays(user.streakDays ?? user.streakCount, user.lastStudyDate);
        return {
          ...safeUser,
          streakCount: effectiveStreak,
          streakDays: effectiveStreak,
        };
      }
    } catch {
      // Memory fallback
    }

    const memUser = memoryUsers.get(userId);
    if (!memUser) {
      const err: any = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    const { passwordHash, ...safeMemUser } = memUser;
    const effectiveStreak = getEffectiveStreakDays(memUser.streakDays ?? memUser.streakCount, memUser.lastStudyDate);
    return {
      ...safeMemUser,
      streakCount: effectiveStreak,
      streakDays: effectiveStreak,
      progress: memoryProgress.get(userId) || [],
    };
  }
}

export const authService = new AuthService();
