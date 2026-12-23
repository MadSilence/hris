import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { archiveOfficeAction } from "@/components/modules/settings/modules/office/actions/archiveOfficeAction";
import { OFFICES_QUERY_KEY } from "@/components/modules/settings/modules/office/hooks/useOffice";
import { holidayKeys } from "@/components/modules/publicHolidays/data";
import { useArchiveOfficeAction } from "./useArchiveOfficeAction";

jest.mock("@/components/modules/settings/modules/office/actions/archiveOfficeAction", () => ({
  archiveOfficeAction: jest.fn(),
  restoreOfficeAction: jest.fn(),
}));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: {} }) }));

describe("useArchiveOfficeAction", () => {
  it("has who gets which calendar read again with the list: the archive ended the office's line", async () => {
    (archiveOfficeAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    const client = new QueryClient();
    const calendar = holidayKeys.way();
    client.setQueryData([OFFICES_QUERY_KEY], []);
    client.setQueryData(calendar, { way: "BY_OFFICE" });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useArchiveOfficeAction(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ id: "x1" });
    });

    expect(client.getQueryState([OFFICES_QUERY_KEY])?.isInvalidated).toBe(true);
    expect(client.getQueryState(calendar)?.isInvalidated).toBe(true);
  });
});
