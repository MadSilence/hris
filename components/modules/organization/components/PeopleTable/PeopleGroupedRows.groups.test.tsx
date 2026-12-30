import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";

import { usePeopleGroups } from "./PeopleGroupedRows";

const get = jest.fn();
const query = jest.fn();

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get, query } }),
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {children}
  </QueryClientProvider>
);

/** Two in Engineering, one in Sales, nobody without a department. */
const counted = [
  { id: "d-eng", count: 2 },
  { id: "d-sales", count: 1 },
];

describe("usePeopleGroups — what a band is named from", () => {
  beforeEach(() => {
    get.mockReset();
    query.mockReset().mockResolvedValue(counted);
  });

  // Somebody with All employees alone may not read /departments (a settings read): the bands must not all fall under "No department".
  it("names the bands from the values of the field the reader may see, not from the settings catalogue", async () => {
    get.mockResolvedValue([
      { id: "d-sales", name: "Sales" },
      { id: "d-eng", name: "Engineering" },
    ]);

    const { result } = renderHook(() => usePeopleGroups("DEPARTMENT", { filters: [] }), { wrapper });

    await waitFor(() => expect(result.current.groups).toHaveLength(2));
    expect(get).toHaveBeenCalledWith("/users/group-options?by=DEPARTMENT");
    expect(get).not.toHaveBeenCalledWith("/departments");
    expect(result.current.groups.map((g) => [g.name, g.count])).toEqual([
      ["Engineering", 2],
      ["Sales", 1],
    ]);
  });

  it("asks for every band's count at once, under the table's own search", async () => {
    get.mockResolvedValue([
      { id: "d-sales", name: "Sales" },
      { id: "d-eng", name: "Engineering" },
    ]);
    query.mockResolvedValue([{ id: "d-eng", count: 2 }, { id: null, count: 3 }]);

    const { result } = renderHook(() => usePeopleGroups("DEPARTMENT", { q: "ada", filters: [] }), { wrapper });

    await waitFor(() => expect(result.current.groups.map((g) => [g.name, g.count])).toEqual([["Engineering", 2], [null, 3]]));
    expect(query).toHaveBeenCalledTimes(1);
    expect(query).toHaveBeenCalledWith("/users/search/group-counts?by=DEPARTMENT", expect.objectContaining({ q: "ada" }));
  });

  it("reports a failed read of the values as the list's error and draws no band", async () => {
    get.mockRejectedValue(new Error("403"));

    const { result } = renderHook(() => usePeopleGroups("DEPARTMENT", { filters: [] }), { wrapper });

    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.groups).toEqual([]);
  });

  it("keeps the bands while a new search is counted", async () => {
    get.mockResolvedValue([{ id: "d-eng", name: "Engineering" }]);
    query.mockResolvedValue([{ id: "d-eng", count: 2 }]);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result, rerender } = renderHook(({ q }: { q: string }) => usePeopleGroups("DEPARTMENT", { q, filters: [] }), {
      wrapper: ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
      initialProps: { q: "" },
    });
    await waitFor(() => expect(result.current.groups).toHaveLength(1));

    query.mockImplementation(() => new Promise(() => {}));
    rerender({ q: "ada" });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.groups.map((g) => g.name)).toEqual(["Engineering"]);
  });
});
