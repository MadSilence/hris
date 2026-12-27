import { renderHook, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { attendanceQueryKeys } from "@/components/modules/attendance/hooks";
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
});
