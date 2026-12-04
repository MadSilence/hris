import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";

import { usePeopleGroups } from "./PeopleGroupedRows";

const get = jest.fn();
const post = jest.fn();

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get, post } }),
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {children}
  </QueryClientProvider>
);

/** A count per band: two in Engineering, one in Sales, nobody without a department. */
const countFor = (_url: string, body: { filters: { op: string; values: string[] }[] | null }) => {
  const band = body.filters?.[body.filters.length - 1];
  if (band?.op === "in") return Promise.resolve({ count: band.values[0] === "d-eng" ? 2 : 1 });
  return Promise.resolve({ count: 0 });
};

describe("usePeopleGroups — what a band is named from", () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset().mockImplementation(countFor);
  });

  // Walk 2026-12-02: a Default User may not read /departments (a settings read); the 403 was swallowed and all twelve
  // people were banded under "No department" while each row showed its department.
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

  it("reports a failed read of the values as the list's error and draws no band", async () => {
    get.mockRejectedValue(new Error("403"));

    const { result } = renderHook(() => usePeopleGroups("DEPARTMENT", { filters: [] }), { wrapper });

    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.groups).toEqual([]);
    expect(post).not.toHaveBeenCalled();
  });
});
