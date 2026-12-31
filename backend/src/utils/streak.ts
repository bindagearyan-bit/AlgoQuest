function toUtcDateString(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function getTodayAndYesterdayUtc(): { today: string; yesterday: string; todayDate: Date } {
  const now = new Date();
  const today = toUtcDateString(now);
  const y = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1));
  const yesterday = toUtcDateString(y);
  const todayDate = new Date(`${today}T00:00:00.000Z`);
  return { today, yesterday, todayDate };
}

/**
 * On dashboard/analytics read: if last_study_date < yesterday (or missing),
 * return 0 without waiting for a new study action.
 */
export function getEffectiveStreakDays(
  streakDays?: number | null,
  lastStudyDate?: Date | string | null
): number {
  const count = streakDays ?? 0;
  if (count <= 0 || !lastStudyDate) return 0;

  const lastStr = toUtcDateString(new Date(lastStudyDate));
  const { yesterday } = getTodayAndYesterdayUtc();
  return lastStr < yesterday ? 0 : count;
}

/**
 * On study/review/quiz completion:
 * - last_study_date == today: keep streak_days unchanged
 * - last_study_date == yesterday: increment streak_days + 1, set last_study_date = today
 * - else (first time or missed a day): set streak_days = 1, last_study_date = today
 */
export function computeUpdatedStreak(
  currentStreakDays?: number | null,
  lastStudyDate?: Date | string | null
): { streakDays: number; lastStudyDate: Date } {
  const current = currentStreakDays ?? 0;
  const { today, yesterday, todayDate } = getTodayAndYesterdayUtc();

  if (!lastStudyDate) {
    return { streakDays: 1, lastStudyDate: todayDate };
  }

  const lastStr = toUtcDateString(new Date(lastStudyDate));
  if (lastStr === today) {
    return { streakDays: current > 0 ? current : 1, lastStudyDate: todayDate };
  }
  if (lastStr === yesterday) {
    return { streakDays: current + 1, lastStudyDate: todayDate };
  }
  return { streakDays: 1, lastStudyDate: todayDate };
}
