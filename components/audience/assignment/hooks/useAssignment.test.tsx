import * as React from "react";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { assignmentApplyAction } from "@/components/audience/assignment/actions/assignmentActions";
import { useApplyAssignment } from "./useAssignment";

jest.mock("@/components/audience/assignment/actions/assignmentActions", () => ({
  assignmentApplyAction: jest.fn(),
}));

const apply = assignmentApplyAction as jest.MockedFunction<typeof assignmentApplyAction>;

describe("useApplyAssignment", () => {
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
