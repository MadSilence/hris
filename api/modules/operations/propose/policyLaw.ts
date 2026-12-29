import type { LeaveLawCountryDTO, LeaveLawPolicyDTO } from "@/api/modules/timeOff/leaveLaw/dto";
import type { PolicyDraft } from "./draftPolicy";

/** How one setting reads on either side: a number of days, months or a day of leave, or null where there is none. */
export type LawTerm =
  | { what: "days"; days: number | null; per: "YEAR" | "HALF_YEAR" | "QUARTER" | "MONTH" | "ONCE"; counting: PolicyDraft["counting"] }
  | { what: "carryOver"; carries: boolean; days: number | null; months: number | null }
  | { what: "wait"; months: number }
  | { what: "paid"; paid: boolean; firstDays: number | null }
  | { what: "note"; fromDay: number | null };

/** `below`: the draft gives less than the law asks for. */
export type LawDifference = { yours: LawTerm; law: LawTerm; below: boolean };

export type LawComparison = {
  countryCode: string;
  /** The law's ready policy it was compared with; null when the country's set has none of the kind. */
  policy: { name: string; line: string } | null;
  differences: LawDifference[];
};

const PERIODS_A_YEAR = { YEAR: 1, HALF_YEAR: 2, QUARTER: 4, MONTH: 12 } as const;

const all = (n: number | null) => n ?? Infinity;

const daysBelow = (yours: Extract<LawTerm, { what: "days" }>, law: Extract<LawTerm, { what: "days" }>): boolean => {
  if (law.per === "ONCE" || yours.per === "ONCE") return false;
  // Fewer calendar days than the law's working days is less whichever way they are counted; the other way round nobody can tell.
  if (yours.counting === "WORKING_DAYS" && law.counting === "CALENDAR_DAYS" && yours.days !== null) return false;
  return all(yours.days) * PERIODS_A_YEAR[yours.per] < all(law.days) * PERIODS_A_YEAR[law.per];
};

const yearly = (term: Extract<LawTerm, { what: "days" }>) => (term.per === "ONCE" ? null : all(term.days) * PERIODS_A_YEAR[term.per]);

/** What the draft says and the law's ready policy says, setting by setting; only where they differ. */
export const differencesFrom = (draft: PolicyDraft, law: LeaveLawPolicyDTO): LawDifference[] => {
  const found: LawDifference[] = [];
  // A policy the law does not ask for is only a start: giving less than it is not below the law.
  const add = (yours: LawTerm, theirs: LawTerm, below: boolean) => found.push({ yours, law: theirs, below: below && !law.ownChoice });

  const days = { what: "days", days: draft.days, per: draft.per, counting: draft.counting } as const;
  const lawDays = { what: "days", days: law.days, per: law.per, counting: law.counting } as const;
  const bothUnlimited = days.days === null && lawDays.days === null;
  if (!bothUnlimited && (yearly(days) !== yearly(lawDays) || days.counting !== lawDays.counting)) add(days, lawDays, daysBelow(days, lawDays));

  // Time off without a limit has nothing left to move, and neither does time off given once.
  if (draft.days !== null && law.days !== null && law.per !== "ONCE") {
    const { carryOver } = law;
    const yours = { what: "carryOver", carries: draft.carryOver !== null, days: draft.carryOver?.days ?? null, months: draft.carryOver?.months ?? null } as const;
    const theirs = { what: "carryOver", carries: carryOver !== null, days: carryOver?.max ?? null, months: carryOver?.months ?? null } as const;
    if (yours.carries !== theirs.carries || yours.days !== theirs.days || yours.months !== theirs.months) {
      add(yours, theirs, theirs.carries && (!yours.carries || all(yours.days) < all(theirs.days) || all(yours.months) < all(theirs.months)));
    }
  }

  const wait = draft.waitMonths ?? 0;
  const lawWait = law.waitMonths ?? 0;
  if (wait !== lawWait) add({ what: "wait", months: wait }, { what: "wait", months: lawWait }, wait > lawWait);

  const firstDays = draft.paid ? draft.paidFirstDays : null;
  const lawFirstDays = law.paid ? law.paidFirstDays : null;
  if (draft.paid !== law.paid || firstDays !== lawFirstDays) {
    const paidDays = (paid: boolean, first: number | null) => (paid ? all(first) : 0);
    add(
      { what: "paid", paid: draft.paid, firstDays },
      { what: "paid", paid: law.paid, firstDays: lawFirstDays },
      paidDays(draft.paid, firstDays) < paidDays(law.paid, lawFirstDays),
    );
  }

  if (draft.noteFromDay !== law.noteFromDay) {
    add({ what: "note", fromDay: draft.noteFromDay }, { what: "note", fromDay: law.noteFromDay }, all(draft.noteFromDay) < all(law.noteFromDay));
  }
  return found;
};

/** Several ready policies of one kind (maternity, paternity): which one is meant is the person's to say. */
export type LawChoice = { choose: { countryCode: string; policies: { key: string; name: string }[] } };

/**
 * The draft against the checked laws noddo offers: the country named, or every one the company is in. Empty when noddo
 * holds no checked law for them.
 */
export const compareWithLaw = (
  draft: PolicyDraft,
  countries: LeaveLawCountryDTO[],
  { countryCode, lawKey }: { countryCode?: string; lawKey?: string },
): LawComparison[] | LawChoice => {
  const targets = countries.filter((one) => (countryCode ? one.countryCode === countryCode.toUpperCase() : one.own));
  const compared: LawComparison[] = [];
  for (const { countryCode: code, policies } of targets) {
    const kind = policies.filter((one) => one.category === draft.category);
    const asked = kind.filter((one) => !one.ownChoice);
    const candidates = asked.length > 0 ? asked : kind;
    const law = candidates.length === 1 ? candidates[0] : candidates.find((one) => one.key === lawKey);
    if (!law && candidates.length > 1 && lawKey !== "NONE") {
      return { choose: { countryCode: code, policies: candidates.map(({ key, name }) => ({ key, name })) } };
    }
    compared.push({
      countryCode: code,
      policy: law ? { name: law.name, line: law.line } : null,
      differences: law ? differencesFrom(draft, law) : [],
    });
  }
  return compared;
};
