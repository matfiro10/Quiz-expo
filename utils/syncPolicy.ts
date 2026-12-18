export const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function shouldSync(
  lastSyncedAt: number | null,
  now: number
): boolean {
  if (lastSyncedAt === null || !Number.isFinite(lastSyncedAt)) {
    return true;
  }

  if (!Number.isFinite(now) || now < lastSyncedAt) {
    return true;
  }

  return now - lastSyncedAt >= ONE_DAY_MS;
}
