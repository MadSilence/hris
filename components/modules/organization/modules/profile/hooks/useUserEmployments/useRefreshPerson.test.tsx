import { renderHook, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { attendanceQueryKeys } from "@/components/modules/attendance/hooks";
import { assignmentProvenanceQueryKeys } from "@/components/modules/automations/hooks/automationQueryKeys";
import { holidayKeys } from "@/components/modules/publicHolidays/data/keys";
import { personAbsenceSummaryQueryKey } from "@/components/modules/organization/modules/profile/hooks/usePersonAbsenceSummary";
import { salaryQueryKeys } from "@/components/modules/salary/hooks";
import { useRefreshPerson } from "./useUserEmployments";

jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: {} }) }));

describe("useRefreshPerson", () => {
  it("reads the person's pay and hours again: both count the days they are employed", async () => {
    const client = new QueryClient();
    const salary = salaryQueryKeys.overview("u1");
    const log = attendanceQueryKeys.log("u1", { from: "2026-12-01", to: "2026-12-31" });
    client.setQueryData(salary, {});
    client.setQueryData(log, {});
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useRefreshPerson(), { wrapper });

    await act(async () => {
      await result.current("u1");
    });

    expect(client.getQueryState(salary)?.isInvalidated).toBe(true);
    expect(client.getQueryState(log)?.isInvalidated).toBe(true);
  });

  it("reads again what a rule gave them, the absence beside their name and their holidays", async () => {
    const client = new QueryClient();
    const keys = [assignmentProvenanceQueryKeys.provenance("u1"), personAbsenceSummaryQueryKey("u1"), holidayKeys.person("u1")];
    const others = personAbsenceSummaryQueryKey("u2");
    [...keys, others].forEach((key) => client.setQueryData(key, {}));
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useRefreshPerson(), { wrapper });

    await act(async () => {
      await result.current("u1");
    });

    keys.forEach((key) => expect(client.getQueryState(key)?.isInvalidated).toBe(true));
    expect(client.getQueryState(others)?.isInvalidated).toBe(false);
  });
});
