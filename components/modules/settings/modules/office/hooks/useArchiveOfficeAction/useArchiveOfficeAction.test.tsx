import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { archiveOfficeAction } from "@/components/modules/settings/modules/office/actions/archiveOfficeAction";
import { OFFICES_QUERY_KEY } from "@/components/modules/settings/modules/office/hooks/useOffice";
import { getHolidayCalendarBindingQueryKey } from "@/components/modules/settings/modules/time/publicHolidays/utils";
import { useArchiveOfficeAction } from "./useArchiveOfficeAction";

jest.mock("@/components/modules/settings/modules/office/actions/archiveOfficeAction", () => ({
  archiveOfficeAction: jest.fn(),
  restoreOfficeAction: jest.fn(),
}));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: {} }) }));

describe("useArchiveOfficeAction", () => {
  it("has the office's holiday calendar read again with the list: the archive ended it", async () => {
    (archiveOfficeAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    const client = new QueryClient();
    const calendar = getHolidayCalendarBindingQueryKey("OFFICE", "x1");
    client.setQueryData([OFFICES_QUERY_KEY], []);
    client.setQueryData(calendar, { calendarId: "c1" });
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
