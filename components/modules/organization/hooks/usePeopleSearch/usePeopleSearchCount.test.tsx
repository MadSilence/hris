import React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePeopleSearchCount } from "./usePeopleSearchCount";

const post = jest.fn();

jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { post: (...args: unknown[]) => post(...args) } }),
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
);

describe("usePeopleSearchCount", () => {
  // DEMO_PLAN D1: the N of "Select all N matching" is the rows shown — with samples hidden, without them.
  it("counts with the table's Hide samples", async () => {
    post.mockResolvedValue({ count: 12 });
    const { result } = renderHook(
      () => usePeopleSearchCount({ q: "an", filters: null, drafts: null, samples: "EXCLUDE" }, true),
      { wrapper },
    );
    await waitFor(() => expect(result.current.data).toEqual({ count: 12 }));
    expect(post).toHaveBeenCalledWith("/users/search/count", {
      q: "an",
      filters: null,
      drafts: null,
      samples: "EXCLUDE",
    });
  });
});
