import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import { ActionStatus } from "@/components/models/ActionStatus";
import { holidayKeys } from "@/components/modules/publicHolidays/data";
import type { CompanyUnitKind } from "@/models/placement";
import { useArchiveUnit, useDeleteUnit, useRestoreUnit, useUnitMutation } from ".";
import { UNIT_LIST } from "@/lib/queryKeys/units";

const mockAnswer = jest.fn();
jest.mock("./unitLifecycleActions", () => ({
  archiveUnitAction: (...sent: unknown[]) => mockAnswer(...sent),
  deleteUnitAction: (...sent: unknown[]) => mockAnswer(...sent),
  restoreUnitAction: (...sent: unknown[]) => mockAnswer(...sent),
}));

const kinds: [CompanyUnitKind, string][] = [
  ["departments", "departments"], ["teams", "teams"], ["offices", "offices"], ["legal-entities", "legalEntities"],
];

const setUp = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const reread = (key: readonly unknown[]) => client.getQueryState(key)?.isInvalidated;
  return { client, wrapper, reread };
};

beforeEach(() => mockAnswer.mockReset().mockResolvedValue({ status: ActionStatus.SUCCESS }));

describe.each(kinds)("one of the %s", (kind, options) => {
  it.each([["archived", useArchiveUnit], ["deleted", useDeleteUnit], ["restored", useRestoreUnit]] as const)(
    "%s: its own list and pickers are read again, nobody else's", async (_what, useHook) => {
      const { client, wrapper, reread } = setUp();
      const others = kinds.filter(([one]) => one !== kind).map(([one]) => [UNIT_LIST[one], "list"]);
      const own = [[UNIT_LIST[kind], "list"], [REFERENCE_OPTIONS_QK, options]];
      [...own, ...others].forEach((key) => client.setQueryData(key, []));
      const { result } = renderHook(() => useHook(kind), { wrapper });
      await act(async () => { await result.current.mutateAsync({ id: "u1" }); });

      expect(mockAnswer.mock.calls[0][0]).toBe(kind);
      own.forEach((key) => expect(reread(key)).toBe(true));
      others.forEach((key) => expect(reread(key)).toBe(false));
    });

  it("a refusal is a rejected mutation", async () => {
    mockAnswer.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No", code: "X1" });
    const { wrapper } = setUp();
    const { result } = renderHook(() => useArchiveUnit(kind), { wrapper });
    await act(async () => { await expect(result.current.mutateAsync({ id: "u1" })).rejects.toMatchObject({ code: "X1" }); });
  });

  it("a deletion leaves the list its page stands on, and the next page to open it reads it", async () => {
    const { wrapper } = setUp();
    const read = jest.fn().mockResolvedValue([]);
    const useList = () => useQuery({ queryKey: [UNIT_LIST[kind], "list"], queryFn: read });
    const page = renderHook(() => { useList(); return useDeleteUnit(kind); }, { wrapper });
    await waitFor(() => expect(read).toHaveBeenCalledTimes(1));
    await act(async () => { await page.result.current.mutateAsync({ id: "u1" }); });
    expect(read).toHaveBeenCalledTimes(1);

    page.unmount();
    renderHook(useList, { wrapper });
    await waitFor(() => expect(read).toHaveBeenCalledTimes(2));
  });

  it.each([[true, true], [undefined, false]])("after a refusal the list is read again when asked to: %s", async (rereadOnRefusal, expected) => {
    const { client, wrapper, reread } = setUp();
    client.setQueryData([UNIT_LIST[kind], "list"], []);
    const send = async () => ({ status: ActionStatus.ERROR, errorMessage: "No" });
    const { result } = renderHook(() => useUnitMutation(kind, { send, rereadOnRefusal }), { wrapper });
    await act(async () => { await result.current.mutateAsync({}).catch(() => {}); });
    expect(reread([UNIT_LIST[kind], "list"])).toBe(expected);
  });
});

it.each([
  ["office", "archived", "offices", useArchiveUnit], ["office", "deleted", "offices", useDeleteUnit],
  ["team", "archived", "teams", useArchiveUnit], ["team", "deleted", "teams", useDeleteUnit],
] as const)(
  "%s that is %s has who gets which calendar read again", async (_one, _what, kind, useHook) => {
    const { client, wrapper, reread } = setUp();
    client.setQueryData(holidayKeys.way(), { way: "BY_OFFICE" });
    const { result } = renderHook(() => useHook(kind), { wrapper });
    await act(async () => { await result.current.mutateAsync({ id: "u1" }); });
    expect(reread(holidayKeys.way())).toBe(true);
  });
