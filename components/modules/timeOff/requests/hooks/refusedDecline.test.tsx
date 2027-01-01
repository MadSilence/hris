import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/timeOff/utils";
import { useRejectAnyway } from "./useRejectAnyway";
import { useRejectTimeOffRequest } from "./useRejectTimeOffRequest";

const mockRefusal = async () => ({ status: "ERROR", code: "TORQ00057", errorMessage: "Changed" });
jest.mock("@/components/modules/timeOff/requests/actions/rejectTimeOffRequestAction", () => ({ rejectTimeOffRequestAction: () => mockRefusal() }));
jest.mock("@/components/modules/timeOff/requests/actions/rejectAnywayTimeOffRequestAction", () => ({
  rejectAnywayTimeOffRequestAction: () => mockRefusal(),
}));

it.each([
  ["the approver's own", useRejectTimeOffRequest],
  ["an administrator's", useRejectAnyway],
])("a refused decline, %s, reads the lists again: they still hold what was refused", async (_who, useDecline) => {
  expect((await mockRefusal()).status).toBe(ActionStatus.ERROR);
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const list = [TIME_OFF_QUERY_KEY, "requests", "u1"];
  client.setQueryData(list, {});
  const { result } = renderHook(() => useDecline(), { wrapper });
  await act(async () => {
    await expect(result.current.mutateAsync({ requestId: "r1", version: 2 })).rejects.toThrow();
  });
  expect(client.getQueryState(list)?.isInvalidated).toBe(true);
});
