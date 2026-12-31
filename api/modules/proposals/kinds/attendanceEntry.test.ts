import { partialMock } from "@/test/types";
import type { AttendanceEntry, AttendanceLog, AttendanceLogDay } from "@/models/attendance";

const log = jest.fn();
const logEntries = jest.fn();
const callerId = jest.fn();
jest.mock("@/api/clients/hrisApiClient/callerId", () => ({ callerId: () => callerId() }));
jest.mock("@/api/modules/attendance/services", () => ({
  hrisApiAttendanceService: {
    log: (...a: unknown[]) => log(...a),
    logEntries: (...a: unknown[]) => logEntries(...a),
  },
}));

import { attendanceEntryKind } from "./attendanceEntry";
import { summaryInEnglish } from "../english";
/** The card as its English reader sees it: the model, and an outside client. */
const shownPreview = async (args: Parameters<typeof attendanceEntryKind.preview>[0]) => {
  const preview = await attendanceEntryKind.preview(args);
  return { ...preview, ...summaryInEnglish(preview) };
};

const entry = partialMock<AttendanceEntry>({ id: "e1", startTime: "09:00", endTime: "12:00", description: null });
const day = (entries: AttendanceEntry[]) =>
  partialMock<AttendanceLog>({
    person: { id: "sam", firstName: "Sam", lastName: "Reed" } as AttendanceLog["person"],
    days: [partialMock<AttendanceLogDay>({ date: "2026-12-09", loggedMinutes: entries.length * 180, entries })],
  });

const args = { personId: "me", date: "2026-12-09", startTime: "13:00", endTime: "17:30" };

beforeEach(() => {
  jest.clearAllMocks();
  callerId.mockResolvedValue("me");
});

describe("propose_attendance_entry", () => {
  it("shows the span and the day's total before and after, with what the day already holds", async () => {
    log.mockResolvedValue(day([entry]));
    const card = await shownPreview(args);
    expect(log).toHaveBeenCalledWith("me", { from: "2026-12-09", to: "2026-12-09" });
    expect(card.title).toBe("Log 4:30 of work on 2026-12-09");
    expect(card.changes).toEqual([
      { name: "Time", from: "", to: "13:00–17:30" },
      { name: "Logged on 2026-12-09", from: "3:00", to: "7:30" },
    ]);
    expect(card.warnings).toEqual(["Already logged: 09:00–12:00."]);
    expect(card.blocked).toBeUndefined();
  });

  it("shows the note, and whose time it is when it is not the reader's own", async () => {
    log.mockResolvedValue(day([]));
    const own = await shownPreview({ ...args, description: "Client visit" });
    expect(own.changes.map((c) => c.name)).toEqual(["Time", "Logged on 2026-12-09", "Note"]);
    expect(own.changes.at(-1)).toEqual({ name: "Note", from: "", to: "Client visit" });

    const theirs = await shownPreview({ ...args, personId: "sam" });
    expect(theirs.changes[0]).toEqual({ name: "Person", from: "", to: "Sam Reed" });
    callerId.mockResolvedValue(null);
    expect((await shownPreview(args)).changes[0].name).toBe("Person");
  });

  it("is blocked over time already logged, and for a span that is not one", async () => {
    log.mockResolvedValue(day([entry]));
    expect((await shownPreview({ ...args, startTime: "11:00" })).blocked).toBe(
      "This overlaps 09:00–12:00, already logged on 2026-12-09.",
    );
    expect((await shownPreview({ ...args, endTime: "12:00" })).blocked).toMatch(/HH:mm/);
  });

  it("goes stale when the day's entries changed", async () => {
    log.mockResolvedValue(day([]));
    const before = (await shownPreview(args)).fingerprint;
    log.mockResolvedValue(day([entry]));
    expect((await shownPreview(args)).fingerprint).not.toBe(before);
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
