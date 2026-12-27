import type { WorkSchedule } from "@/models/attendance";
import { scheduleInForce, weeklyMinutes } from "@/components/modules/attendance/schedule/WorkSchedulePanel";

// The panel's hooks reach the app providers; the rule under test needs none of them.
jest.mock("@/components/modules/attendance/hooks", () => ({}));

const schedule = (id: string, effectiveFrom: string): WorkSchedule => ({
  id,
  userId: "u-1",
  effectiveFrom,
  mondayHours: 8,
  tuesdayHours: 8,
  wednesdayHours: 8,
  thursdayHours: 8,
  fridayHours: 8,
  saturdayHours: 0,
  sundayHours: 0,
  upcoming: false,
});

it("sums a week of whole minutes: 7:20 a day is stored as 7.33 hours", () => {
  const days = { mondayHours: 7.33, tuesdayHours: 7.33, wednesdayHours: 7.33, thursdayHours: 7.33, fridayHours: 7.33 };
  expect(weeklyMinutes({ ...schedule("s", "2026-01-01"), ...days })).toBe(36 * 60 + 40);
});

describe("scheduleInForce", () => {
  // Rows arrive newest first, as the backend sorts them.
  const rows = [schedule("future", "2026-12-01"), schedule("current", "2026-07-01"), schedule("old", "2025-01-01")];

  it("is the latest schedule not after today", () => {
    expect(scheduleInForce(rows, "2026-09-21")?.id).toBe("current");
    expect(scheduleInForce(rows, "2026-07-01")?.id).toBe("current");
  });

  it("is none before the first one, and none without a today to compare with", () => {
    expect(scheduleInForce(rows, "2024-12-31")).toBeNull();
    expect(scheduleInForce(rows)).toBeNull();
  });
});
