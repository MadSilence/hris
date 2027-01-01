import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { comingUp } from "./comingUp";

const leave = (id: string, status: TimeOffRequestStatus, startDate: string, endDate = startDate) => ({ id, status, startDate, endDate });
const { Approved, CancellationPending, Cancelled, Pending, Rejected } = TimeOffRequestStatus;

it("keeps leave that still stands, from the one running today on, the soonest first", () => {
  const all = [
    leave("asked back", CancellationPending, "2026-09-01"),
    leave("waiting", Pending, "2026-08-01"),
    leave("running", Approved, "2026-06-10", "2026-06-15"),
    leave("over", Approved, "2026-06-10", "2026-06-14"),
    leave("declined", Rejected, "2026-08-02"),
    leave("canceled", Cancelled, "2026-08-03"),
  ];
  expect(comingUp(all, "2026-06-15").map((one) => one.id)).toEqual(["running", "waiting", "asked back"]);
});
