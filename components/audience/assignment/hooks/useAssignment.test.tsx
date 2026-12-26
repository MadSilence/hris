import * as React from "react";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { registerStepUpDialog } from "@/components/modules/mfa/stepUp";
import { assignmentApplyAction } from "@/components/audience/assignment/actions/assignmentActions";
import { useApplyAssignment } from "./useAssignment";

jest.mock("@/components/audience/assignment/actions/assignmentActions", () => ({
  assignmentApplyAction: jest.fn(),
}));

const apply = assignmentApplyAction as jest.MockedFunction<typeof assignmentApplyAction>;

// Assigning an Admin role asks "confirm it is you", then the apply runs once more.
describe("useApplyAssignment", () => {
  afterEach(() => registerStepUpDialog(null));

  it("asks to confirm it is you and replays the apply", async () => {
    const opened = jest.fn((resolve: (proved: boolean) => void) => resolve(true));
    registerStepUpDialog(opened);
    const done = { summary: { created: 1, skipped: 0, failed: 0 } };
    apply
      .mockResolvedValueOnce({ status: ActionStatus.ERROR, code: "AUTH00009", errorMessage: "Confirm it is you" })
      .mockResolvedValueOnce({ status: ActionStatus.SUCCESS, data: done as never });

    const client = new QueryClient();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useApplyAssignment("/roles", "admin"), { wrapper });

    let answer: unknown;
    await act(async () => {
      answer = await result.current.mutateAsync({ targetType: "USER", targetPayload: { userIds: ["u"] } } as never);
    });

    expect(opened).toHaveBeenCalledTimes(1);
    expect(apply).toHaveBeenCalledTimes(2);
    expect(answer).toBe(done);
  });

  it("refreshes every list of the same kind and the history: a move leaves the place a person came from", async () => {
    apply.mockResolvedValueOnce({ status: ActionStatus.SUCCESS, data: { summary: { created: 1, skipped: 0, failed: 0 } } as never });
    const client = new QueryClient();
    const kept = [["assignedUsers", "/offices", "old", "", false], ["ASSIGNMENT_HISTORY", "OFFICE", "new"]];
    kept.forEach((key) => client.setQueryData(key, []));
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useApplyAssignment("/offices", "new"), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({ targetType: "USER", targetPayload: { userIds: ["u"] } });
    });
    expect(kept.map((key) => client.getQueryState(key)?.isInvalidated)).toEqual([true, true]);
  });
});
