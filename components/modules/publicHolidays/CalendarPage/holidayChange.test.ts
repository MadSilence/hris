import type { Notification } from "@/models/notifications";
import { partialMock } from "@/test/types";
import { holidayChangeOf } from "./holidayChange";

const update = (over: Partial<Notification> = {}) =>
  partialMock<Notification>({
    type: "PUBLIC_HOLIDAYS_CHANGED",
    createdAt: "2026-05-04T08:00:00Z",
    params: { calendarId: "cal", added: 1, moved: 2, removed: 0, fewer: 3, marked: ["2026-06-24"] },
    ...over,
  });

describe("holidayChangeOf", () => {
  it("reads the change an update tells of", () => {
    expect(holidayChangeOf(update(), "cal")).toEqual({
      added: 1, moved: 2, removed: 0, fewer: 3, marked: ["2026-06-24"], on: "2026-05-04T08:00:00Z",
    });
  });

  it("is nothing for another calendar or another kind of update", () => {
    expect(holidayChangeOf(update(), "other")).toBeNull();
    expect(holidayChangeOf(update({ type: "MANAGER_CHANGED" }), "cal")).toBeNull();
  });

  it("reads what is missing as none", () => {
    expect(holidayChangeOf(update({ params: { calendarId: "cal", added: 1 } }), "cal")).toMatchObject({
      added: 1, moved: 0, removed: 0, fewer: 0, marked: [],
    });
  });
});
