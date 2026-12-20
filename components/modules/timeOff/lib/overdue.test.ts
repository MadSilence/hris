import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { isOverdueRequest } from "./overdue";

describe("isOverdueRequest", () => {
  const on = (startDate: string, status = TimeOffRequestStatus.Pending) => isOverdueRequest({ status, startDate }, "2026-12-18");

  it("is overdue from the first day on, while it waits", () => {
    expect(on("2026-12-19")).toBe(false);
    expect(on("2026-12-18")).toBe(true);
    expect(on("2026-12-01")).toBe(true);
  });

  it("is never overdue once answered", () => {
    expect(on("2026-12-01", TimeOffRequestStatus.Approved)).toBe(false);
    expect(on("2026-12-01", TimeOffRequestStatus.CancellationPending)).toBe(false);
  });
});
