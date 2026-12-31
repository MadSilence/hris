import type { TimeOffChargedDayDTO } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffRequestDurationDTO";
import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { cut, type Operation } from "../operation";

type Args = {
  personId: string;
  assignmentId: string;
  startDate: string;
  endDate: string;
  startPart?: `${TimeOffDayPart}`;
  endPart?: `${TimeOffDayPart}`;
  fromHour?: number;
  toHour?: number;
};

type Run = { from: string; to: string; days: number; chargedEach: number; why: TimeOffChargedDayDTO["why"]; holiday?: string };

const nextDay = (iso: string) => new Date(Date.parse(iso) + 86_400_000).toISOString().slice(0, 10);

/** Days in a row that cost the same for the same reason read as one line, so a long leave stays short to read. */
export const runsOf = (days: readonly TimeOffChargedDayDTO[]): Run[] => {
  const runs: Run[] = [];
  for (const day of days) {
    const last = runs.at(-1);
    if (last && last.why === day.why && last.chargedEach === day.charged && !day.holiday && !last.holiday && nextDay(last.to) === day.date) {
      last.to = day.date;
      last.days += 1;
    } else {
      runs.push({ from: day.date, to: day.date, days: 1, chargedEach: day.charged, why: day.why, ...(day.holiday ? { holiday: day.holiday } : {}) });
    }
  }
  return runs;
};

/** What a request would charge, day by day, and whom it overlaps. The model never counts working days itself. */
export const checkTimeOff: Operation<Args> = {
  name: "check_time_off",
  description:
    "Says how much a request for these dates would charge under a policy assignment, day by day and why — COUNTED, PART (half a day or some hours), DAY_OFF, HOLIDAY, HALF_DAY_HOLIDAY with the holiday's name — and which requests it overlaps. The days add up to the amount. Use it instead of counting days.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: {
      personId: { type: "string", format: "uuid" },
      assignmentId: { type: "string", format: "uuid", description: "The person's policy assignment, from get_time_off_balances." },
      startDate: { type: "string", format: "date" },
      endDate: { type: "string", format: "date" },
      startPart: { type: "string", enum: Object.values(TimeOffDayPart), description: "Half of the first day, when not all of it. HOURS, on both parts of one day, only for a policy counted in hours." },
      endPart: { type: "string", enum: Object.values(TimeOffDayPart) },
      fromHour: { type: "integer", minimum: 0, maximum: 23, description: "With both parts HOURS: the hour it starts." },
      toHour: { type: "integer", minimum: 1, maximum: 24, description: "With both parts HOURS: the hour it ends." },
    },
    required: ["personId", "assignmentId", "startDate", "endDate"],
    additionalProperties: false,
  },
  handler: async ({ personId, assignmentId, startDate, endDate, startPart, endPart, fromHour, toHour }) => {
    const [duration, overlaps] = await Promise.all([
      hrisTimeOffRequestsService.previewDuration(assignmentId, startDate, endDate, {
        ...(startPart ? { startPart: startPart as TimeOffDayPart } : {}),
        ...(endPart ? { endPart: endPart as TimeOffDayPart } : {}),
        ...(fromHour === undefined ? {} : { fromHour }),
        ...(toHour === undefined ? {} : { toHour }),
      }),
      hrisTimeOffRequestsService.listOverlaps(personId, startDate, endDate),
    ]);
    const { days, ...counted } = duration;
    return { duration: counted, days: cut(runsOf(days ?? [])), overlaps };
  },
};
