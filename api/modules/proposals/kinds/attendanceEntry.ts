import { hrisApiAttendanceService } from "@/api/modules/attendance/services";
import { formatMinutes } from "@/models/attendance";
import type { ProposalKind } from "./proposalKind";

export type AttendanceEntryArgs = {
  personId: string;
  date: string;
  startTime: string;
  endTime: string;
  description?: string;
};

const minuteOf = (time: string): number | null => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time.trim());
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

/** One span of worked time on one day, logged through Attendance's own create. */
export const attendanceEntryKind: ProposalKind<AttendanceEntryArgs> = {
  operation: "propose_attendance_entry",
  preview: async ({ personId, date, startTime, endTime }) => {
    const log = await hrisApiAttendanceService.log(personId, { from: date, to: date });
    const day = log.days.find((d) => d.date === date);
    const entries = day?.entries ?? [];
    const start = minuteOf(startTime);
    const end = minuteOf(endTime);
    const minutes = start !== null && end !== null ? end - start : 0;
    // The schema cannot say HH:mm; Java would refuse the same span at Apply, so the card never offers it.
    const invalid = start === null || end === null || minutes <= 0;
    const clash = invalid
      ? undefined
      : entries.find((e) => {
          const s = minuteOf(e.startTime);
          const f = minuteOf(e.endTime);
          return s !== null && f !== null && start < f && s < end;
        });
    const logged = day?.loggedMinutes ?? 0;
    const blocked = invalid
      ? "Times are HH:mm, and the end comes after the start on the same day."
      : clash
        ? `This overlaps ${clash.startTime}–${clash.endTime}, already logged on ${date}.`
        : undefined;
    return {
      title: `Log ${formatMinutes(Math.max(0, minutes))} of work on ${date}`,
      changes: [
        { name: "Time", from: "", to: `${startTime}–${endTime}` },
        { name: `Logged on ${date}`, from: formatMinutes(logged), to: formatMinutes(logged + Math.max(0, minutes)) },
      ],
      warnings: entries.map((e) => `Already logged: ${e.startTime}–${e.endTime}${e.description ? ` (${e.description})` : ""}.`),
      ...(blocked ? { blocked } : {}),
      fingerprint: JSON.stringify(entries.map((e) => `${e.id}:${e.startTime}:${e.endTime}`).sort()),
    };
  },
  apply: ({ personId, date, startTime, endTime, description }) =>
    hrisApiAttendanceService.logEntries(personId, { dates: [date], startTime, endTime, description: description ?? null }),
};
