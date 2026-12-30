import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/timeOff/utils";
import { useCreateTimeOffPolicyAssignment } from "./useCreateTimeOffPolicyAssignment";
import { useEndTimeOffPolicyAssignment } from "./useEndTimeOffPolicyAssignment";

const done = () => Promise.resolve({ status: ActionStatus.SUCCESS });
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/actions/createTimeOffPolicyAssignmentAction", () => ({
  createTimeOffPolicyAssignmentAction: () => done(),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/actions/endTimeOffPolicyAssignmentAction", () => ({
  endTimeOffPolicyAssignmentAction: () => done(),
}));

type Given = () => { mutateAsync: (input: { policyId: string }) => Promise<unknown> };

it.each([
  ["given", useCreateTimeOffPolicyAssignment as unknown as Given],
  ["ended", useEndTimeOffPolicyAssignment as unknown as Given],
])("reads a person's leave again when a policy is %s: requests can change policy with it", async (_, useIt) => {
  const client = new QueryClient();
  const keys = [[TIME_OFF_QUERY_KEY, "requests", "u1"], [TIME_OFF_QUERY_KEY, "balances", "u1"]];
  keys.forEach((key) => client.setQueryData(key, {}));
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => useIt(), { wrapper });

  await act(async () => { await result.current.mutateAsync({ policyId: "p1" }); });

  await waitFor(() => keys.forEach((key) => expect(client.getQueryState(key)?.isInvalidated).toBe(true)));
});
