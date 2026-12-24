import React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePeopleSearchInfinite } from "./usePeopleSearchInfinite";

const post = jest.fn();

jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { query: (...args: unknown[]) => post(...args) } }),
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
);

const params = { limit: 50 };

describe("usePeopleSearchInfinite", () => {
  // A grouped People list hands each group's ids up from an effect keyed on this array: a fresh array every render
  // loops until React gives up ("Maximum update depth exceeded").
  it("returns the same items array across renders while the answer is unchanged", async () => {
    post.mockResolvedValue({ items: [{ id: "a" }, { id: "b" }], nextCursor: null });
    const { result, rerender } = renderHook(() => usePeopleSearchInfinite(params), { wrapper });
    await waitFor(() => expect(result.current.items).toHaveLength(2));
    const first = result.current.items;
    rerender();
    expect(result.current.items).toBe(first);
  });

  it("returns the same empty array while nothing has loaded", () => {
    const { result, rerender } = renderHook(() => usePeopleSearchInfinite(params, false), { wrapper });
    const first = result.current.items;
    rerender();
    expect(result.current.items).toBe(first);
  });
});
