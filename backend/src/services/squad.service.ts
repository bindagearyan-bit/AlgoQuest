import prisma from '../config/prisma';
import { memoryUsers, saveStateToDisk } from './auth.service';

export interface SquadMemberDTO {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  xp: number;
  selectedLevel: string;
  currentLeague: string;
  role: string;
  isOnline: boolean;
  joinedAt: string;
}

export interface SquadDTO {
  id: string;
  name: string;
  inviteCode: string;
  leaderId: string;
  maxMembers: number;
  isLeader: boolean;
  members: SquadMemberDTO[];
}

// Offline memory fallback for squads (only used when PostgreSQL is unreachable)
const memorySquads = new Map<string, any>(); // squadId -> { id, name, inviteCode, leaderId, maxMembers, members: [{ userId, role, joinedAt }] }
const userToMemorySquad = new Map<string, string>();

function generateInviteCode(seed?: string): string {
  const cleanPrefix = (seed || 'AQ')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 4)
    .toUpperCase() || 'HERO';
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `AQ-${cleanPrefix}-${suffix}`;
}

function isRecentlyActive(dateVal?: Date | string | null, isSelf?: boolean): boolean {
  if (isSelf) return true;
  if (!dateVal) return false;
  const ts = new Date(dateVal).getTime();
  return Date.now() - ts < 15 * 60 * 1000;
}

function formatDbSquad(squad: any, currentUserId: string): SquadDTO {
  return {
    id: squad.id,
    name: squad.name,
    inviteCode: squad.inviteCode,
    leaderId: squad.leaderId,
    maxMembers: squad.maxMembers,
    isLeader: squad.leaderId === currentUserId,
    members: (squad.members || []).map((m: any) => ({
      id: m.id,
      userId: m.userId,
      username: m.user?.username || 'Adventurer',
      avatar: m.user?.avatar || 'default_avatar.png',
      xp: m.user?.xp ?? 0,
      selectedLevel: m.user?.selectedLevel || 'BEGINNER',
      currentLeague: m.user?.currentLeague || 'BRONZE',
      role: m.role,
      isOnline: isRecentlyActive(m.user?.lastActiveDate, m.userId === currentUserId),
      joinedAt: m.joinedAt ? new Date(m.joinedAt).toISOString() : new Date().toISOString(),
    })),
  };
}

export class SquadService {
  private async safeDb<T = any>(op: () => Promise<any>): Promise<T> {
    return Promise.race([
      op(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Prisma Timeout')), 8000)),
    ]);
  }

  private getOrCreateMemorySquad(userId: string): SquadDTO {
    const existingSquadId = userToMemorySquad.get(userId);
    if (existingSquadId && memorySquads.has(existingSquadId)) {
      const sq = memorySquads.get(existingSquadId);
      return this.formatMemorySquad(sq, userId);
    }

    const memUser = memoryUsers.get(userId);
    const sqId = `sq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const sq = {
      id: sqId,
      name: `${memUser?.username || 'Hero'}'s Party`,
      inviteCode: generateInviteCode(memUser?.username),
      leaderId: userId,
      maxMembers: 5,
      members: [
        {
          id: `sm_${userId}`,
          userId,
          role: 'Party Leader',
          joinedAt: new Date().toISOString(),
        },
      ],
    };
    memorySquads.set(sqId, sq);
    userToMemorySquad.set(userId, sqId);
    return this.formatMemorySquad(sq, userId);
  }

  private formatMemorySquad(sq: any, currentUserId: string): SquadDTO {
    return {
      id: sq.id,
      name: sq.name,
      inviteCode: sq.inviteCode,
      leaderId: sq.leaderId,
      maxMembers: sq.maxMembers,
      isLeader: sq.leaderId === currentUserId,
      members: sq.members.map((m: any) => {
        const u = memoryUsers.get(m.userId);
        return {
          id: m.id,
          userId: m.userId,
          username: u?.username || 'Adventurer',
          avatar: u?.avatar || 'default_avatar.png',
          xp: u?.xp ?? 0,
          selectedLevel: u?.selectedLevel || 'BEGINNER',
          currentLeague: u?.currentLeague || 'BRONZE',
          role: m.role,
          isOnline: m.userId === currentUserId,
          joinedAt: m.joinedAt,
        };
      }),
    };
  }

  async getMySquad(userId: string): Promise<SquadDTO> {
    try {
      // Touch user's lastActiveDate silently so squadmates see live online status
      await this.safeDb(() =>
        prisma.user.update({
          where: { id: userId },
          data: { lastActiveDate: new Date() },
        })
      ).catch(() => {});

      const membership = await this.safeDb(() =>
        prisma.squadMember.findUnique({
          where: { userId },
          include: {
            squad: {
              include: {
                members: {
                  include: { user: true },
                  orderBy: { joinedAt: 'asc' },
                },
              },
            },
          },
        })
      );

      if (membership?.squad) {
        return formatDbSquad(membership.squad, userId);
      }

      const dbUser = await this.safeDb(() =>
        prisma.user.findUnique({ where: { id: userId } })
      );

      if (dbUser) {
        let code = generateInviteCode(dbUser.username);
        // Ensure uniqueness
        for (let i = 0; i < 4; i++) {
          const conflict = await this.safeDb(() =>
            prisma.squad.findUnique({ where: { inviteCode: code } })
          );
          if (!conflict) break;
          code = generateInviteCode(dbUser.username);
        }

        const created = await this.safeDb(() =>
          prisma.squad.create({
            data: {
              name: `${dbUser.username}'s Party`,
              inviteCode: code,
              leaderId: userId,
              maxMembers: 5,
              members: {
                create: {
                  userId,
                  role: 'Party Leader',
                },
              },
            },
            include: {
              members: {
                include: { user: true },
                orderBy: { joinedAt: 'asc' },
              },
            },
          })
        );

        return formatDbSquad(created, userId);
      }
    } catch {
      // Fallback only if DB unavailable
    }

    return this.getOrCreateMemorySquad(userId);
  }

  async joinByCode(userId: string, rawCode: string) {
    const inviteCode = rawCode.trim().toUpperCase();
    if (!inviteCode) {
      const err: any = new Error('Please enter an invite code.');
      err.statusCode = 400;
      throw err;
    }

    try {
      const targetSquad = await this.safeDb(() =>
        prisma.squad.findUnique({
          where: { inviteCode },
          include: {
            members: {
              include: { user: true },
              orderBy: { joinedAt: 'asc' },
            },
          },
        })
      );

      if (targetSquad) {
        if (targetSquad.members.some((m: any) => m.userId === userId)) {
          const err: any = new Error('You are already a member of this squad.');
          err.statusCode = 400;
          throw err;
        }

        if (targetSquad.members.length >= targetSquad.maxMembers) {
          const err: any = new Error('This squad is already full (5/5 members).');
          err.statusCode = 400;
          throw err;
        }

        const currentUser = await this.safeDb(() =>
          prisma.user.findUnique({ where: { id: userId } })
        );
        if (!currentUser) {
          const err: any = new Error('User account not found.');
          err.statusCode = 404;
          throw err;
        }

        // Remove from previous squad cleanly
        const oldMembership = await this.safeDb(() =>
          prisma.squadMember.findUnique({
            where: { userId },
            include: { squad: { include: { members: { orderBy: { joinedAt: 'asc' } } } } },
          })
        );

        if (oldMembership) {
          await this.safeDb(() =>
            prisma.squadMember.delete({ where: { id: oldMembership.id } })
          );
          const remaining = oldMembership.squad.members.filter((m: any) => m.userId !== userId);
          if (remaining.length === 0) {
            await this.safeDb(() =>
              prisma.squad.delete({ where: { id: oldMembership.squadId } })
            );
          } else if (oldMembership.squad.leaderId === userId) {
            const nextLeader = remaining[0];
            await this.safeDb(() =>
              prisma.squad.update({
                where: { id: oldMembership.squadId },
                data: { leaderId: nextLeader.userId },
              })
            );
            await this.safeDb(() =>
              prisma.squadMember.update({
                where: { id: nextLeader.id },
                data: { role: 'Party Leader' },
              })
            );
          }
        }

        await this.safeDb(() =>
          prisma.squadMember.create({
            data: {
              squadId: targetSquad.id,
              userId,
              role: 'Party Member',
            },
          })
        );

        // Award +50 bonus gems once to joiner and squad leader
        let bonusGemsAwarded = 0;
        let updatedGems = currentUser.gems;
        if (!currentUser.hasClaimedSquadBonus) {
          bonusGemsAwarded = 50;
          const updatedMe = await this.safeDb(() =>
            prisma.user.update({
              where: { id: userId },
              data: {
                gems: { increment: 50 },
                hasClaimedSquadBonus: true,
              },
            })
          );
          updatedGems = updatedMe.gems;

          if (targetSquad.leaderId && targetSquad.leaderId !== userId) {
            await this.safeDb(() =>
              prisma.user.update({
                where: { id: targetSquad.leaderId },
                data: { gems: { increment: 50 } },
              })
            ).catch(() => {});
          }
        }

        const refreshed = await this.safeDb(() =>
          prisma.squad.findUnique({
            where: { id: targetSquad.id },
            include: {
              members: {
                include: { user: true },
                orderBy: { joinedAt: 'asc' },
              },
            },
          })
        );

        return {
          squad: formatDbSquad(refreshed, userId),
          bonusGemsAwarded,
          gems: updatedGems,
          message:
            bonusGemsAwarded > 0
              ? `Joined ${targetSquad.name} and earned +${bonusGemsAwarded} bonus gems!`
              : `Joined ${targetSquad.name}!`,
        };
      }

      // Check if DB actually responded (targetSquad was null -> invalid code!)
      const dbAlive = await this.safeDb(() => prisma.user.findUnique({ where: { id: userId }, select: { id: true } }));
      if (dbAlive) {
        const err: any = new Error('No squad found with that invite code.');
        err.statusCode = 404;
        throw err;
      }
    } catch (e: any) {
      if (e?.statusCode) throw e;
    }

    // Memory fallback
    let targetMemSquad: any = null;
    for (const sq of memorySquads.values()) {
      if (sq.inviteCode === inviteCode) {
        targetMemSquad = sq;
        break;
      }
    }
    if (!targetMemSquad) {
      const err: any = new Error('No squad found with that invite code.');
      err.statusCode = 404;
      throw err;
    }
    if (targetMemSquad.members.some((m: any) => m.userId === userId)) {
      const err: any = new Error('You are already a member of this squad.');
      err.statusCode = 400;
      throw err;
    }
    if (targetMemSquad.members.length >= targetMemSquad.maxMembers) {
      const err: any = new Error('This squad is already full (5/5 members).');
      err.statusCode = 400;
      throw err;
    }

    const prevId = userToMemorySquad.get(userId);
    if (prevId && memorySquads.has(prevId)) {
      const prev = memorySquads.get(prevId);
      prev.members = prev.members.filter((m: any) => m.userId !== userId);
      if (prev.members.length === 0) memorySquads.delete(prevId);
    }

    targetMemSquad.members.push({
      id: `sm_${userId}`,
      userId,
      role: 'Party Member',
      joinedAt: new Date().toISOString(),
    });
    userToMemorySquad.set(userId, targetMemSquad.id);

    const memUser = memoryUsers.get(userId);
    let bonusGemsAwarded = 0;
    if (memUser && !memUser.hasClaimedSquadBonus) {
      bonusGemsAwarded = 50;
      memUser.gems = (memUser.gems ?? 100) + 50;
      memUser.hasClaimedSquadBonus = true;
      const leaderMem = memoryUsers.get(targetMemSquad.leaderId);
      if (leaderMem && leaderMem.id !== userId) {
        leaderMem.gems = (leaderMem.gems ?? 100) + 50;
      }
      saveStateToDisk();
    }

    return {
      squad: this.formatMemorySquad(targetMemSquad, userId),
      bonusGemsAwarded,
      gems: memUser?.gems ?? 100,
      message:
        bonusGemsAwarded > 0
          ? `Joined ${targetMemSquad.name} and earned +${bonusGemsAwarded} bonus gems!`
          : `Joined ${targetMemSquad.name}!`,
    };
  }

  async leaveSquad(userId: string) {
    try {
      const membership = await this.safeDb(() =>
        prisma.squadMember.findUnique({
          where: { userId },
          include: {
            squad: {
              include: {
                members: { orderBy: { joinedAt: 'asc' } },
              },
            },
          },
        })
      );

      if (membership) {
        if (membership.squad.members.length <= 1) {
          const err: any = new Error('You are currently in your own solo party. Share your code or join another squad.');
          err.statusCode = 400;
          throw err;
        }

        await this.safeDb(() =>
          prisma.squadMember.delete({ where: { id: membership.id } })
        );

        const remaining = membership.squad.members.filter((m: any) => m.userId !== userId);
        if (remaining.length > 0 && membership.squad.leaderId === userId) {
          const nextLeader = remaining[0];
          await this.safeDb(() =>
            prisma.squad.update({
              where: { id: membership.squadId },
              data: { leaderId: nextLeader.userId },
            })
          );
          await this.safeDb(() =>
            prisma.squadMember.update({
              where: { id: nextLeader.id },
              data: { role: 'Party Leader' },
            })
          );
        }

        return this.getMySquad(userId);
      }
    } catch (e: any) {
      if (e?.statusCode) throw e;
    }

    const sqId = userToMemorySquad.get(userId);
    if (sqId && memorySquads.has(sqId)) {
      const sq = memorySquads.get(sqId);
      if (sq.members.length <= 1) {
        const err: any = new Error('You are currently in your own solo party.');
        err.statusCode = 400;
        throw err;
      }
      sq.members = sq.members.filter((m: any) => m.userId !== userId);
      if (sq.leaderId === userId && sq.members.length > 0) {
        sq.leaderId = sq.members[0].userId;
        sq.members[0].role = 'Party Leader';
      }
      userToMemorySquad.delete(userId);
    }

    return this.getOrCreateMemorySquad(userId);
  }

  async renameSquad(userId: string, name: string) {
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 40) {
      const err: any = new Error('Squad name must be between 2 and 40 characters.');
      err.statusCode = 400;
      throw err;
    }

    try {
      const membership = await this.safeDb(() =>
        prisma.squadMember.findUnique({
          where: { userId },
          include: { squad: true },
        })
      );

      if (membership?.squad) {
        if (membership.squad.leaderId !== userId) {
          const err: any = new Error('Only the Party Leader can rename the squad.');
          err.statusCode = 403;
          throw err;
        }
        const updated = await this.safeDb(() =>
          prisma.squad.update({
            where: { id: membership.squadId },
            data: { name: trimmed },
            include: {
              members: { include: { user: true }, orderBy: { joinedAt: 'asc' } },
            },
          })
        );
        return formatDbSquad(updated, userId);
      }
    } catch (e: any) {
      if (e?.statusCode) throw e;
    }

    const sqId = userToMemorySquad.get(userId);
    if (sqId && memorySquads.has(sqId)) {
      const sq = memorySquads.get(sqId);
      if (sq.leaderId !== userId) {
        const err: any = new Error('Only the Party Leader can rename the squad.');
        err.statusCode = 403;
        throw err;
      }
      sq.name = trimmed;
      return this.formatMemorySquad(sq, userId);
    }

    return this.getOrCreateMemorySquad(userId);
  }

  async regenerateCode(userId: string) {
    try {
      const membership = await this.safeDb(() =>
        prisma.squadMember.findUnique({
          where: { userId },
          include: { squad: true, user: true },
        })
      );

      if (membership?.squad) {
        if (membership.squad.leaderId !== userId) {
          const err: any = new Error('Only the Party Leader can regenerate the invite code.');
          err.statusCode = 403;
          throw err;
        }
        const newCode = generateInviteCode(membership.user?.username);
        const updated = await this.safeDb(() =>
          prisma.squad.update({
            where: { id: membership.squadId },
            data: { inviteCode: newCode },
            include: {
              members: { include: { user: true }, orderBy: { joinedAt: 'asc' } },
            },
          })
        );
        return formatDbSquad(updated, userId);
      }
    } catch (e: any) {
      if (e?.statusCode) throw e;
    }

    const sqId = userToMemorySquad.get(userId);
    if (sqId && memorySquads.has(sqId)) {
      const sq = memorySquads.get(sqId);
      const u = memoryUsers.get(userId);
      sq.inviteCode = generateInviteCode(u?.username);
      return this.formatMemorySquad(sq, userId);
    }
    return this.getOrCreateMemorySquad(userId);
  }
}

export const squadService = new SquadService();
