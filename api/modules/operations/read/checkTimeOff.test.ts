/**
 * @jest-environment node
 */
const previewDuration = jest.fn();
const listOverlaps = jest.fn();
jest.mock("@/api/modules/timeOff/timeOffRequests/services", () => ({
  hrisTimeOffRequestsService: { previewDuration: (...a: unknown[]) => previewDuration(...a), listOverlaps: (...a: unknown[]) => listOverlaps(...a) },
}));

import { runOperation } from "../registry";

const ANN = "11111111-1111-4111-8111-111111111111";
const ASSIGNMENT = "22222222-2222-4222-8222-222222222222";
const day = (date: string, charged: number, why: string, holiday: string | null = null) => ({ date, charged, why, holiday });

describe("check_time_off", () => {
  it("says the days as runs whose shares add up to the charge", async () => {
    const days = [
      day("2026-12-21", 0.5, "PART"),
      day("2026-12-22", 1, "COUNTED"), day("2026-12-23", 1, "COUNTED"),
      day("2026-12-24", 0.5, "HALF_DAY_HOLIDAY", "Christmas Eve"),
      day("2026-12-25", 0, "HOLIDAY", "Christmas"),
      day("2026-12-26", 0, "DAY_OFF"), day("2026-12-27", 0, "DAY_OFF"),
      day("2026-12-28", 1, "COUNTED"),
    ];
    previewDuration.mockResolvedValue({ amount: 4, unit: "DAYS", days });
    listOverlaps.mockResolvedValue([]);
    const out = (await runOperation("panel", "check_time_off", {
      personId: ANN, assignmentId: ASSIGNMENT, startDate: "2026-12-21", endDate: "2026-12-28", startPart: "SECOND_HALF",
    })) as { duration: { amount: number; days?: unknown }; days: { items: { days: number; chargedEach: number }[] } };

    expect(previewDuration).toHaveBeenCalledWith(ASSIGNMENT, "2026-12-21", "2026-12-28", { startPart: "SECOND_HALF" });
    expect(out.days.items).toEqual([
      { from: "2026-12-21", to: "2026-12-21", days: 1, chargedEach: 0.5, why: "PART" },
      { from: "2026-12-22", to: "2026-12-23", days: 2, chargedEach: 1, why: "COUNTED" },
      { from: "2026-12-24", to: "2026-12-24", days: 1, chargedEach: 0.5, why: "HALF_DAY_HOLIDAY", holiday: "Christmas Eve" },
      { from: "2026-12-25", to: "2026-12-25", days: 1, chargedEach: 0, why: "HOLIDAY", holiday: "Christmas" },
      { from: "2026-12-26", to: "2026-12-27", days: 2, chargedEach: 0, why: "DAY_OFF" },
      { from: "2026-12-28", to: "2026-12-28", days: 1, chargedEach: 1, why: "COUNTED" },
    ]);
    expect(out.days.items.reduce((sum, run) => sum + run.days * run.chargedEach, 0)).toBe(out.duration.amount);
    expect(out.duration).not.toHaveProperty("days");
  });

  it("passes the hours of a stretch by the clock, midnight included", async () => {
    previewDuration.mockResolvedValue({ amount: 2, unit: "HOURS", days: [] });
    listOverlaps.mockResolvedValue([]);
    await runOperation("panel", "check_time_off", {
      personId: ANN, assignmentId: ASSIGNMENT, startDate: "2026-12-21", endDate: "2026-12-21", startPart: "HOURS", endPart: "HOURS", fromHour: 0, toHour: 2,
    });

    expect(previewDuration).toHaveBeenLastCalledWith(ASSIGNMENT, "2026-12-21", "2026-12-21", { startPart: "HOURS", endPart: "HOURS", fromHour: 0, toHour: 2 });
  });
});
