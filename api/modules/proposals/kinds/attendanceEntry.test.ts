import { partialMock } from "@/test/types";
import type { AttendanceEntry, AttendanceLog, AttendanceLogDay } from "@/models/attendance";

const log = jest.fn();
const logEntries = jest.fn();
jest.mock("@/api/modules/attendance/services", () => ({
  hrisApiAttendanceService: {
    log: (...a: unknown[]) => log(...a),
    logEntries: (...a: unknown[]) => logEntries(...a),
  },
}));

import { attendanceEntryKind } from "./attendanceEntry";

const entry = partialMock<AttendanceEntry>({ id: "e1", startTime: "09:00", endTime: "12:00", description: null });
const day = (entries: AttendanceEntry[]) =>
  partialMock<AttendanceLog>({
    days: [partialMock<AttendanceLogDay>({ date: "2026-12-09", loggedMinutes: entries.length * 180, entries })],
  });

const args = { personId: "me", date: "2026-12-09", startTime: "13:00", endTime: "17:30" };

beforeEach(() => jest.clearAllMocks());

describe("propose_attendance_entry", () => {
  it("shows the span and the day's total before and after, with what the day already holds", async () => {
    log.mockResolvedValue(day([entry]));
    const card = await attendanceEntryKind.preview(args);
    expect(log).toHaveBeenCalledWith("me", { from: "2026-12-09", to: "2026-12-09" });
    expect(card.title).toBe("Log 4:30 of work on 2026-12-09");
    expect(card.changes).toEqual([
      { name: "Time", from: "", to: "13:00–17:30" },
      { name: "Logged on 2026-12-09", from: "3:00", to: "7:30" },
    ]);
    expect(card.warnings).toEqual(["Already logged: 09:00–12:00."]);
    expect(card.blocked).toBeUndefined();
  });

  it("is blocked over time already logged, and for a span that is not one", async () => {
    log.mockResolvedValue(day([entry]));
    expect((await attendanceEntryKind.preview({ ...args, startTime: "11:00" })).blocked).toBe(
      "This overlaps 09:00–12:00, already logged on 2026-12-09.",
    );
    expect((await attendanceEntryKind.preview({ ...args, endTime: "12:00" })).blocked).toMatch(/HH:mm/);
  });

  it("goes stale when the day's entries changed", async () => {
    log.mockResolvedValue(day([]));
    const before = (await attendanceEntryKind.preview(args)).fingerprint;
    log.mockResolvedValue(day([entry]));
    expect((await attendanceEntryKind.preview(args)).fingerprint).not.toBe(before);
  });

  it("applies through the attendance create", async () => {
    await attendanceEntryKind.apply({ ...args, description: "Review" });
    expect(logEntries).toHaveBeenCalledWith("me", {
      dates: ["2026-12-09"],
      startTime: "13:00",
      endTime: "17:30",
      description: "Review",
    });
  });
});
