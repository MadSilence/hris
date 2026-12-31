import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { listTimeOffRequests } from "./listTimeOffRequests";

jest.mock("@/api/modules/timeOff/timeOffRequests/services", () => ({
  hrisTimeOffRequestsService: { listByUserId: jest.fn() },
}));
jest.mock("./names", () => ({ policyNames: async () => () => null }));

describe("list_time_off_requests", () => {
  it("offers every status, leave that waits for its cancellation too, and asks for it", async () => {
    expect(listTimeOffRequests.inputSchema.properties?.status).toEqual({
      type: "string",
      enum: ["PENDING", "APPROVED", "CANCELLATION_PENDING", "REJECTED", "CANCELLED"],
    });

    jest.mocked(hrisTimeOffRequestsService.listByUserId).mockResolvedValue([]);
    await listTimeOffRequests.handler({ personId: "ann", status: "CANCELLATION_PENDING" });

    expect(hrisTimeOffRequestsService.listByUserId).toHaveBeenCalledWith("ann", { year: null, status: "CANCELLATION_PENDING" });
  });
});
