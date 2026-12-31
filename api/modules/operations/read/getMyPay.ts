import { callerId } from "@/api/clients/hrisApiClient/callerId";
import { hrisApiSalaryService } from "@/api/modules/salary/services";
import type { PayLineDTO, PayPeriodDTO } from "@/models/salary";
import type { Operation } from "../operation";
import { hours } from "./attendancePeriod";

type Args = { periods?: number; year?: number };

const DEFAULT_PERIODS = 2;
const MAX_PERIODS = 6;

const line = (l: PayLineDTO) => ({
  kind: l.kind,
  amount: l.amount,
  ...(l.label ? { label: l.label } : {}),
  ...(l.detail ? { detail: l.detail } : {}),
  ...(l.dates?.length ? { dates: l.dates } : {}),
  ...(l.days == null ? {} : { days: l.days }),
  ...(l.minutes == null ? {} : { hours: hours(l.minutes) }),
  ...(l.rate == null ? {} : { rate: l.rate }),
  ...(l.correctsPeriodStart ? { correctsPeriodFrom: l.correctsPeriodStart, corrects: l.correctsKind } : {}),
  ...(l.segments?.length ? { salaries: l.segments } : {}),
});

const period = (p: PayPeriodDTO) => ({
  from: p.periodStart,
  to: p.periodEnd,
  status: p.status,
  currency: p.currency,
  basis: p.basis,
  salary: p.salary,
  takenOff: p.takenOff,
  added: p.added,
  toBePaid: p.toBePaid,
  lines: p.lines.map(line),
});

/** The reader's own pay. Whose it is comes from the session, so no question can name another person. */
export const getMyPay: Operation<Args> = {
  name: "get_my_pay",
  description:
    "Your own pay, the latest finished pay periods first: the salary, what was taken off, what was added, what is to be paid, and the lines each number is made of (days not logged, unpaid leave, overtime, bonuses, corrections). Compare two periods to say why one is less. Only ever the reader's; nobody else's pay can be read here.",
  kind: "read",
  doors: ["panel"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: {
      periods: { type: "integer", minimum: 1, maximum: MAX_PERIODS, description: `How many periods back; ${DEFAULT_PERIODS} when left out.` },
      year: { type: "integer", minimum: 2000, maximum: 2100 },
    },
    additionalProperties: false,
  },
  handler: async ({ periods = DEFAULT_PERIODS, year }) => {
    const me = await callerId();
    if (!me) return { error: { code: "CANNOT_ANSWER", message: "It is not known who is asking." } };
    const pay = await hrisApiSalaryService.payPeriods(me, year ?? null);
    // A person paid in two currencies has two rows in one period.
    const starts = [...new Set(pay.items.map((p) => p.periodStart))];
    const kept = new Set(starts.slice(0, periods));
    return {
      periods: pay.items.filter((p) => kept.has(p.periodStart)).map(period),
      total: starts.length,
      truncated: starts.length > kept.size,
      years: pay.years,
      ...(starts.length === 0 && pay.firstPeriodEnd ? { firstPeriodEnds: pay.firstPeriodEnd } : {}),
      link: `/organization/people/${me}/salary`,
    };
  },
};
