import { hrisLeaveLawService } from "@/api/modules/timeOff/leaveLaw/services";
import { LeaveTypeCategory, LeaveTypeStatus } from "@/api/modules/timeOff/leaveTypes/dto";
import { hrisLeaveTypesService } from "@/api/modules/timeOff/leaveTypes/services";
import type { Operation, OperationError } from "../operation";
import { compareWithLaw, type LawComparison } from "./policyLaw";

const CATEGORIES = Object.values(LeaveTypeCategory);
const PERIODS = ["YEAR", "HALF_YEAR", "QUARTER", "MONTH"] as const;
const COUNTINGS = ["WORKING_DAYS", "CALENDAR_DAYS"] as const;
const GIVEN = ["AT_ONCE", "MONTHLY"] as const;
const CARRY = ["NONE", "ALL", "SOME"] as const;
const NAME_MAX = 100;
const DESCRIPTION_MAX = 300;

/** A leave policy as the chat drafts it: amounts in days, `null` where there is no limit or no such rule. */
export type PolicyDraft = {
  name: string;
  description: string | null;
  category: LeaveTypeCategory;
  days: number | null;
  per: (typeof PERIODS)[number];
  counting: (typeof COUNTINGS)[number];
  given: (typeof GIVEN)[number];
  /** The years start with each person's start date rather than on one day. */
  fromStartDate: boolean;
  yearStart: { day: number; month: number } | null;
  /** `days` null: everything left moves. */
  carryOver: { days: number | null; months: number | null } | null;
  waitMonths: number | null;
  /** Null when nothing was said about it. */
  noticeDays: number | null;
  noteFromDay: number | null;
  paid: boolean;
  paidFirstDays: number | null;
  belowZeroDays: number | null;
};

export type PolicyDraftCard = { policy: PolicyDraft; categoryId: string; law: LawComparison[] };

type DraftPolicyArgs = {
  name: string;
  category: string;
  description?: string;
  days?: string;
  unlimited?: boolean;
  per?: string;
  counting?: string;
  given?: string;
  yearStart?: string;
  carryOver?: string;
  carryOverDays?: string;
  carryOverMonths?: number;
  waitMonths?: number;
  noticeDays?: number;
  noteFromDay?: number;
  paid?: boolean;
  paidFirstDays?: number;
  belowZeroDays?: number;
  countryCode?: string;
  lawKey?: string;
};

const refused = (message: string): OperationError => ({ error: { code: "INVALID_ARGUMENTS", message } });

const amount = (text: string | undefined): number | null => {
  const n = text?.trim() ? Number(text.trim().replace(",", ".")) : NaN;
  return Number.isFinite(n) && n > 0 && n <= 2000 ? n : null;
};

const START_DATE = "START_DATE";

const yearStartOf = (text: string | undefined): PolicyDraft["yearStart"] => {
  const [month, day] = (/^(\d{2})-(\d{2})$/.exec(text ?? "") ?? []).slice(1).map(Number);
  // A leap year, so 29 February is a day.
  return month >= 1 && month <= 12 && day >= 1 && day <= new Date(2024, month, 0).getDate() ? { day, month } : null;
};

export const normalisePolicyDraft = (args: DraftPolicyArgs): PolicyDraft | OperationError => {
  const name = args.name.replace(/\s+/g, " ").trim();
  if (name.length < 2) return refused("The policy needs a name.");
  const days = args.unlimited ? null : amount(args.days);
  if (!args.unlimited && days === null) return refused("Ask how many days the policy gives, or whether there is no limit; it is not guessed.");
  const carryOverDays = amount(args.carryOverDays);
  if (args.carryOver === "SOME" && carryOverDays === null) return refused("Ask how many unused days move to the next period (carryOverDays).");
  const fromStartDate = args.yearStart === START_DATE;
  const yearStart = yearStartOf(args.yearStart);
  if (args.yearStart && !fromStartDate && !yearStart) return refused(`yearStart must be MM-DD, a real day, or ${START_DATE}.`);
  const category = args.category as LeaveTypeCategory;
  const paid = args.paid ?? category !== LeaveTypeCategory.Unpaid;
  return {
    name,
    description: args.description?.trim() || null,
    category,
    days,
    per: (args.per as PolicyDraft["per"]) ?? "YEAR",
    counting: (args.counting as PolicyDraft["counting"]) ?? "WORKING_DAYS",
    given: days !== null && args.given === "MONTHLY" ? "MONTHLY" : "AT_ONCE",
    fromStartDate,
    yearStart,
    carryOver: days === null || !args.carryOver || args.carryOver === "NONE"
      ? null
      : { days: args.carryOver === "SOME" ? carryOverDays : null, months: args.carryOverMonths ?? null },
    waitMonths: args.waitMonths || null,
    noticeDays: args.noticeDays ?? null,
    noteFromDay: args.noteFromDay ?? null,
    paid,
    paidFirstDays: paid ? args.paidFirstDays ?? null : null,
    belowZeroDays: days === null ? null : args.belowZeroDays || null,
  };
};

/** A policy a draft tool returned: drawn as its card, stored nowhere until the person saves it in the policy window. */
export const policyDraftOf = (value: unknown): PolicyDraftCard | null => {
  if (typeof value !== "object" || value === null || !("policy" in value)) return null;
  const { policy, categoryId, law } = value as Partial<PolicyDraftCard>;
  const known = policy && typeof policy.name === "string" && CATEGORIES.includes(policy.category) && "carryOver" in policy;
  return known && typeof categoryId === "string" && Array.isArray(law) ? { policy, categoryId, law } : null;
};

const COMPARED_NOTE =
  "Its numbers were compared with the law in code; the card lists every difference. Repeat only those, say which are below the law, and add no legal claim of your own.";
const NOT_COMPARED_NOTE = "The numbers were not compared with any law: say so, and make no legal claim.";

export const draftTimeOffPolicy: Operation<DraftPolicyArgs> = {
  name: "draft_time_off_policy",
  description:
    "Drafts a time off policy from what the person said or attached. Shown as a card the person opens in the policy window, filled in; nothing is stored until they save it there. Fill in only what was said: the rest starts with noddo's usual choices. Ask when the number of days is missing. The numbers are compared with the country's law where noddo holds a checked one.",
  kind: "propose",
  doors: ["panel"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: {
      name: { type: "string", maxLength: NAME_MAX },
      category: { type: "string", enum: CATEGORIES },
      description: { type: "string", maxLength: DESCRIPTION_MAX },
      days: { type: "string", maxLength: 8, description: "A number: 20, 2.5" },
      unlimited: { type: "boolean" },
      per: { type: "string", enum: PERIODS },
      counting: { type: "string", enum: COUNTINGS },
      given: { type: "string", enum: GIVEN },
      yearStart: { type: "string", maxLength: 10, description: "MM-DD, or START_DATE for each person's own year" },
      carryOver: { type: "string", enum: CARRY },
      carryOverDays: { type: "string", maxLength: 8 },
      carryOverMonths: { type: "integer", minimum: 1, maximum: 60, description: "How long moved days can be used" },
      waitMonths: { type: "integer", minimum: 0, maximum: 60 },
      noticeDays: { type: "integer", minimum: 0, maximum: 365 },
      noteFromDay: { type: "integer", minimum: 0, maximum: 365, description: "Doctor's note from this day of leave; 0 always" },
      paid: { type: "boolean" },
      paidFirstDays: { type: "integer", minimum: 1, maximum: 365, description: "Only these first days are paid by the company" },
      belowZeroDays: { type: "integer", minimum: 0, maximum: 365 },
      countryCode: { type: "string", maxLength: 2, description: "ISO, only when they named a country" },
      lawKey: { type: "string", maxLength: 60, description: "Only when the answer asked which law policy is meant" },
    },
    required: ["name", "category"],
    additionalProperties: false,
  },
  handler: async (args) => {
    const policy = normalisePolicyDraft(args);
    if ("error" in policy) return policy;
    const [countries, types] = await Promise.all([hrisLeaveLawService.countries(), hrisLeaveTypesService.list(false)]);
    const category = types
      .filter((one) => one.category === policy.category && one.status !== LeaveTypeStatus.Archived)
      .sort((a, b) => a.position - b.position)[0];
    if (!category) {
      return refused("The company has no category of this kind. The person adds one in Settings, Time off, Categories (/settings/time/leave-type) first.");
    }
    const law = compareWithLaw(policy, countries, args);
    if ("choose" in law) {
      const { countryCode, policies } = law.choose;
      return refused(
        `The law of ${countryCode} has several policies of this kind. Call again with the lawKey of the one meant, asking the person if it is not clear, or NONE: ${policies.map((p) => `${p.key} (${p.name})`).join(", ")}.`,
      );
    }
    const card: PolicyDraftCard = { policy, categoryId: category.id, law };
    return {
      ...card,
      note: `Shown to the person as a card. Nothing is stored until they save it in the policy window. ${law.some((one) => one.policy) ? COMPARED_NOTE : NOT_COMPARED_NOTE}`,
    };
  },
};
