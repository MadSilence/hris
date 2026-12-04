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

// Walk 2026-12-02 (3.1): the role page's Assign gave Admin with no "confirm it is you" — the server did not ask, and
// the dialog did not answer the question when it was asked. It asks now, and the apply runs once more.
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
});
