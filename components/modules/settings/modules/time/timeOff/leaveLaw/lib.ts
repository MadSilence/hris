import type { LeaveLawChangeDTO } from "@/api/modules/timeOff/leaveLaw/dto";

/** What one country's law changed from one day: a note of its own. */
export type LawNews = { countryCode: string; lawFrom: string; policies: LeaveLawChangeDTO[] };

export const newsOf = (changes: LeaveLawChangeDTO[]): LawNews[] => {
  const byLaw = new Map<string, LawNews>();
  for (const change of changes) {
    const key = `${change.countryCode} ${change.lawFrom}`;
    const news = byLaw.get(key) ?? { countryCode: change.countryCode, lawFrom: change.lawFrom, policies: [] };
    news.policies.push(change);
    byLaw.set(key, news);
  }
  return [...byLaw.values()];
};

/** The days a period gives before and after, when the law changed them. */
export const daysOf = (change: LeaveLawChangeDTO): { was: number; now: number } | null => {
  const days = change.changes.find((one) => one.field === "yearlyQuota");
  if (!days || days.was === null || days.was === undefined || days.now === null || days.now === undefined) return null;
  const was = Number(days.was);
  const now = Number(days.now);
  return Number.isFinite(was) && Number.isFinite(now) && was !== now ? { was, now } : null;
};
