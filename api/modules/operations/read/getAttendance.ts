import { hrisApiAttendanceService } from "@/api/modules/attendance/services";
import type { AttendanceLogDay } from "@/models/attendance";
import { displayName } from "@/models/user/personName";
import { WITHHELD } from "../healthScope";
import { cut, NOT_VISIBLE, type Operation } from "../operation";
import { attendancePeriod, hours, PERIOD_PROPERTIES } from "./attendancePeriod";
import { leaveNameWithheld } from "./names";

type Args = { personId: string; from?: string; to?: string };

const day = (d: AttendanceLogDay, withheld: (name: string) => boolean) => ({
  date: d.date,
  logged: hours(d.loggedMinutes),
  owed: d.expected ? hours(d.normMinutes) : 0,
  ...(d.overtimeMinutes > 0 ? { overtime: hours(d.overtimeMinutes) } : {}),
  ...(d.missing ? { missing: true } : {}),
  ...(d.onLeave ? { onLeave: d.leaveName ? (withheld(d.leaveName) ? WITHHELD : d.leaveName) : NOT_VISIBLE } : {}),
  ...(d.holiday ? { holiday: d.holiday } : {}),
  ...(d.employed ? {} : { notEmployed: true }),
});

/** One person's hours, as their Attendance tab counts them. */
export const getAttendance: Operation<Args> = {
  name: "get_attendance",
  description:
    "Says how one person's hours stand in a period: hours logged and owed, overtime, and the days with something to say — worked, missing, on leave, a public holiday. Days off with nothing logged are left out. All amounts are hours. At most 62 days.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "switched",
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid" }, ...PERIOD_PROPERTIES },
    required: ["personId"],
    additionalProperties: false,
  },
  handler: async ({ personId, from, to }) => {
    const period = await attendancePeriod(from, to);
    if ("error" in period) return period;
    const log = await hrisApiAttendanceService.log(personId, period);
    const withheld = log.days.some((d) => d.leaveName) ? await leaveNameWithheld() : () => false;
    const said = log.days.filter((d) => d.workingDay || d.loggedMinutes > 0 || d.onLeave || d.holiday);
    return {
      personId,
      personName: displayName(log.person),
      from: log.from,
      to: log.to,
      owedUntil: log.expectedUntil,
      hoursTracked: log.totals.tracked ?? true,
      logged: hours(log.totals.loggedMinutes),
      owed: hours(log.totals.expectedMinutes),
      overtime: hours(log.totals.overtimeMinutes),
      missingDays: log.totals.missingDays ?? 0,
      days: cut(said.map((d) => day(d, withheld))),
      link: `/organization/people/${personId}/attendance?${new URLSearchParams({ day: log.from }).toString()}`,
    };
  },
};
