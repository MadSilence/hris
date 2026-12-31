import type { ReportShareDTO } from "@/api/modules/reports/dto";
import { compareNames } from "@/lib/compareNames";

/** Who sees a report, as the card's bottom line says it — always one line, never a list of names. */
export type CardAudience =
  | { kind: "ONLY_YOU" }
  | { kind: "ONE"; name: string }
  | { kind: "TEAMS"; count: number }
  | { kind: "PEOPLE"; count: number }
  | { kind: "MIXED"; count: number }
  /** A report someone shared with this reader: what they may do with it. */
  | { kind: "YOUR_ACCESS"; canEdit: boolean };

export type CardSharing = {
  audience: CardAudience;
  /** The names behind a count, shown on hover A–Z. */
  names: string[];
  /** A public link that is on, and the day it ends. */
  publicLink?: { endsOn?: string | null };
  /** Left: who shared it with this reader. */
  sharedBy?: string | null;
  /** Left: how many times the public link was opened. */
  views?: number;
};

/** One team, role or person by name; several of one kind by count; teams and people mixed as one count. */
export const audienceOf = (shares: Pick<ReportShareDTO, "granteeType" | "granteeName">[]): CardAudience => {
  if (shares.length === 0) return { kind: "ONLY_YOU" };
  if (shares.length === 1) return { kind: "ONE", name: shares[0].granteeName ?? "" };
  const people = shares.filter((s) => s.granteeType === "PERSON").length;
  if (people === 0) return { kind: "TEAMS", count: shares.length };
  if (people === shares.length) return { kind: "PEOPLE", count: people };
  return { kind: "MIXED", count: shares.length };
};

/** The names on hover: A–Z, up to ten; the caller says "and {n} more" for the rest. */
export const hoverNames = (names: (string | null)[], limit = 10): { shown: string[]; more: number } => {
  const sorted = names.filter((n): n is string => Boolean(n)).sort((a, b) => compareNames(a, b));
  return { shown: sorted.slice(0, limit), more: Math.max(0, sorted.length - limit) };
};
