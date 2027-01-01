import type { WhosOutAudience, WhosOutRange } from "@/models/home";

/** Who is out, whichever range and audience: Home's widget and the note beside a person's name share the answer. */
export const WHOS_OUT_QUERY_KEY = ["HOME", "WHOS_OUT"] as const;

export const HOME_MOMENTS_QK = ["HOME", "MOMENTS"] as const;

export const homeQueryKeys = {
  root: ["HOME"] as const,
  whosOut: (range: WhosOutRange, audience: WhosOutAudience) => [...WHOS_OUT_QUERY_KEY, range, audience] as const,
  celebrations: (upcoming: boolean) => ["HOME", "CELEBRATIONS", upcoming] as const,
  holidays: (userId: string) => ["HOME", "HOLIDAYS", userId] as const,
  automationsWeek: ["HOME", "AUTOMATIONS_WEEK"] as const,
};
