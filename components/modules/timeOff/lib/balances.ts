import type { EmployeeTimeOffBalance } from "@/models/timeOff";

type Period = Pick<EmployeeTimeOffBalance, "policyId" | "assignmentId" | "periodStart" | "periodEnd">;

/** The screens that show one period of several: the profile's card, Home, the balance's history, the request window. */
export type PeriodScreen = keyof typeof WHEN_TWO_HOLD;

/** Two periods of a policy can both hold today, and the screens do not agree on which is the current one. */
const WHEN_TWO_HOLD = { panel: "LATER", home: "LISTED_FIRST", history: "LISTED_FIRST", request: "EARLIER" } as const;

const byStart = (a: Period, b: Period) => a.periodStart.localeCompare(b.periodStart);
const notOver = (p: Period, today: string) => !p.periodEnd || p.periodEnd >= today;
const latest = <P extends Period>(periods: P[]): P | undefined =>
  periods.reduce<P | undefined>((kept, one) => (kept && one.periodStart <= kept.periodStart ? kept : one), undefined);

/**
 * The period a policy is on today. When none holds today it is the latest one; the request window takes the next to
 * start instead, and none once all are over, because it asks for days still to come.
 */
export const currentPeriod = <P extends Period>(periods: P[], today: string, screen: PeriodScreen): P | undefined => {
  const holding = periods.filter((one) => one.periodStart <= today && notOver(one, today));
  if (holding.length === 0) {
    return screen === "request" ? periods.filter((one) => notOver(one, today)).sort(byStart)[0] : latest(periods);
  }
  switch (WHEN_TWO_HOLD[screen]) {
    case "LATER": return latest(holding);
    case "EARLIER": return [...holding].sort(byStart)[0];
    default: return holding[0];
  }
};

/** The current period of every policy a person has, in the order the policies are listed. */
export const currentPeriods = <P extends Period>(balances: P[], today: string, screen: Exclude<PeriodScreen, "request">): P[] =>
  pickFromEach(balances, "policyId", (periods) => currentPeriod(periods, today, screen));

/** The period a request would start from, for every assignment that still has one: the earliest first. */
export const requestPeriods = <P extends Period>(balances: P[], today: string): P[] =>
  pickFromEach(
    balances.filter((one) => notOver(one, today)).sort(byStart),
    "assignmentId",
    (periods) => currentPeriod(periods, today, "request"),
  );

const pickFromEach = <P extends Period>(balances: P[], by: "policyId" | "assignmentId", pick: (periods: P[]) => P | undefined): P[] => {
  const groups = new Map<string, P[]>();
  for (const one of balances) groups.set(one[by], [...(groups.get(one[by]) ?? []), one]);
  return [...groups.values()].flatMap((periods) => pick(periods) ?? []);
};

type Amounts = Pick<EmployeeTimeOffBalance, "availableBalance" | "currentBalance">;

/**
 * What is left: the balance less everything that waits for approval. With `asked`, the days of the request on show, a
 * balance that comes without that number is counted from them.
 */
export const leftOf = (balance: Amounts, asked?: number): number =>
  asked === undefined ? balance.availableBalance : balance.availableBalance ?? balance.currentBalance - asked;

/**
 * What is left after a filed request. A waiting one is not in the balance yet, an approved one is; while its cancel is
 * answered, its days are given back.
 */
export const leftAfterRequest = (balance: Amounts, asked: number, at: { pending: boolean; answeringCancel: boolean }): number =>
  at.pending ? leftOf(balance, asked) : at.answeringCancel ? balance.currentBalance + asked : balance.currentBalance;
