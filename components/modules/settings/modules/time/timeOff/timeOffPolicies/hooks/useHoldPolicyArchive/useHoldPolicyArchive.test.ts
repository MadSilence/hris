import { act, renderHook } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { useHoldPolicyArchive } from "./useHoldPolicyArchive";

jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies", () => ({
  useInvalidateTimeOffPoliciesQuery: () => jest.fn(),
}));

const hold = jest.mocked(holdWithUndo);

describe("useHoldPolicyArchive", () => {
  beforeEach(() => hold.mockReset());

  it("holds the archive on the server with Undo", async () => {
    hold.mockResolvedValue(true);
    const { result } = renderHook(() => useHoldPolicyArchive());
    await act(async () => { expect(await result.current.archive({ id: "p1", name: "Annual leave" })).toBe(true); });

    expect(hold).toHaveBeenCalledWith(expect.objectContaining({ kind: "TIME_OFF_POLICY_ARCHIVE", targetId: "p1" }));
  });

  it("gives a refusal to the dialog", async () => {
    hold.mockImplementation(async ({ onRefused }) => {
      onRefused?.({ status: ActionStatus.ERROR, errorMessage: "Not yours to archive" });
      return false;
    });
    const { result } = renderHook(() => useHoldPolicyArchive());
    await act(async () => { expect(await result.current.archive({ id: "p1", name: "Annual leave" })).toBe(false); });

    expect(result.current.errorMessage).toBe("Not yours to archive");
  });
});
