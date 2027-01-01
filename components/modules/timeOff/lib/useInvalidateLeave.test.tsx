import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { homeQueryKeys } from "@/components/modules/home/hooks/useHomeQueries";
import { personAbsenceSummaryQueryKey } from "@/components/modules/organization/modules/profile/hooks/usePersonAbsenceSummary";
import { useCreateTimeOffRequest } from "@/components/modules/timeOff/requests/hooks/useCreateTimeOffRequest";
import { timeOffDecisionQueryKey } from "@/components/modules/timeOff/lib/requestQuery";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/timeOff/utils";

const mockCreate = jest.fn();
jest.mock("@/components/modules/timeOff/requests/actions/createTimeOffRequestAction", () => ({
  createTimeOffRequestAction: () => mockCreate(),
}));
jest.mock("@/components/modules/userSettings/actions", () => ({ updateUserSettingsAction: jest.fn() }));

it("a request filed is seen everywhere leave is shown", async () => {
  mockCreate.mockResolvedValue({ status: ActionStatus.SUCCESS });
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const keys = [
    [TIME_OFF_QUERY_KEY, "requests", "u1"],
    [TIME_OFF_QUERY_KEY, "balances", "u1"],
    timeOffDecisionQueryKey("r1"),
    ["company-calendar-absences", "2026-12-01", "2026-12-31", ""],
    ["company-calendar-view-count", "off", "2026-12-21", "", "[]"],
    ["company-calendar-people", "", "[]", "flat", "2026-12-21"],
    homeQueryKeys.whosOut("TODAY", "EVERYONE"),
    personAbsenceSummaryQueryKey("u1"),
  ];
  keys.forEach((key) => client.setQueryData(key, {}));
  const { result } = renderHook(() => useCreateTimeOffRequest(), { wrapper });

  await act(async () => { await result.current.mutateAsync({} as Parameters<typeof result.current.mutateAsync>[0]); });

  await waitFor(() => keys.forEach((key) => expect(client.getQueryState(key)?.isInvalidated).toBe(true)));
});
