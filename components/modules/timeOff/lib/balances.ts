import type { EmployeeTimeOffBalance } from "@/models/timeOff";

type Period = Pick<EmployeeTimeOffBalance, "policyId" | "periodStart" | "periodEnd" | "ended" | "switched">;

const byStart = (a: Period, b: Period) => a.periodStart.localeCompare(b.periodStart);
const notOver = (p: Period, today: string) => !p.periodEnd || p.periodEnd >= today;
const latest = <P extends Period>(periods: P[]): P | undefined =>
  periods.reduce<P | undefined>((kept, one) => (kept && one.periodStart <= kept.periodStart ? kept : one), undefined);

const holdingToday = <P extends Period>(periods: P[], today: string): P | undefined =>
  latest(periods.filter((one) => one.periodStart <= today && notOver(one, today)));

/**
 * The period a policy is on today. Two can hold at once, when a policy was given again before the first period ended:
 * the later one counts, on every screen. When none holds today it is the latest there is.
 */
export const currentPeriod = <P extends Period>(periods: P[], today: string): P | undefined =>
  holdingToday(periods, today) ?? latest(periods);

/**
 * The current period of every policy a person has, in the order the policies are listed. One they switched from is left
 * out: what they had there is counted on the new one.
 */
export const currentPeriods = <P extends Period>(balances: P[], today: string): P[] =>
  pickFromEachPolicy(balances.filter((one) => !one.switched), (periods) => currentPeriod(periods, today));

/**
 * The period a request would start from, for every policy that still has one. It asks for days still to come: when none
 * holds today it is the next to start, and a policy whose periods are all over is left out.
 */
export const requestPeriods = <P extends Period>(balances: P[], today: string): P[] =>
  pickFromEachPolicy(balances.filter((one) => notOver(one, today)).sort(byStart),
    (periods) => holdingToday(periods, today) ?? periods[0]);

const pickFromEachPolicy = <P extends Period>(balances: P[], pick: (periods: P[]) => P | undefined): P[] => {
  const groups = new Map<string, P[]>();
  for (const one of balances) groups.set(one.policyId, [...(groups.get(one.policyId) ?? []), one]);
  return [...groups.values()].flatMap((periods) => pick(periods) ?? []);
};

/**
 * The year a period is named by; null for one that is named by its dates. A period with no end is its first year: it has
 * no last date to name.
 */
export const calendarYearOf = ({ periodStart, periodEnd }: { periodStart: string; periodEnd?: string | null }): string | null => {
  const year = periodStart.slice(0, 4);
  return !periodEnd || (periodStart === `${year}-01-01` && periodEnd === `${year}-12-31`) ? year : null;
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
