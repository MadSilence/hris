import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import { deleteOfficeAction } from "@/components/modules/settings/modules/office/actions/deleteOfficeAction";
import { OFFICES_QUERY_KEY } from "@/components/modules/settings/modules/office/hooks/useOffice";
import { holidayKeys } from "@/components/modules/publicHolidays/data";
import { useDeleteOfficeAction } from "./useDeleteOfficeAction";

jest.mock("@/components/modules/settings/modules/office/actions/deleteOfficeAction", () => ({ deleteOfficeAction: jest.fn() }));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: {} }) }));

const setup = () => {
  const client = new QueryClient();
  client.setQueryData([OFFICES_QUERY_KEY], []);
  client.setQueryData([REFERENCE_OPTIONS_QK, "offices", null], []);
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { client, ...renderHook(() => useDeleteOfficeAction(), { wrapper }) };
};

describe("useDeleteOfficeAction", () => {
  it("hands a refusal back as an answer with its words, not as an exception", async () => {
    (deleteOfficeAction as jest.Mock).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Not now." });
    const { result } = setup();

    let answer: unknown;
    await act(async () => {
      answer = await result.current.mutateAsync({ id: "x1" });
    });

    expect(answer).toEqual({ status: ActionStatus.ERROR, errorMessage: "Not now." });
  });

  it("has the list and the pickers read the office again once it is gone", async () => {
    (deleteOfficeAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    const { client, result } = setup();

    await act(async () => {
      await result.current.mutateAsync({ id: "x1" });
    });

    expect(client.getQueryState([OFFICES_QUERY_KEY])?.isInvalidated).toBe(true);
    expect(client.getQueryState([REFERENCE_OPTIONS_QK, "offices", null])?.isInvalidated).toBe(true);
  });

  it("has who gets which calendar read again: the office's line went with it", async () => {
    (deleteOfficeAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    const { client, result } = setup();
    client.setQueryData(holidayKeys.way(), { way: "BY_OFFICE" });
    await act(async () => {
      await result.current.mutateAsync({ id: "x1" });
    });
    expect(client.getQueryState(holidayKeys.way())?.isInvalidated).toBe(true);
  });
});
