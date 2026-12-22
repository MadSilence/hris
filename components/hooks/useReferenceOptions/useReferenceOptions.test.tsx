import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { useReferenceOptions, withHeld } from "./useReferenceOptions";

jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({
    internalApiClient: {
      get: () => Promise.resolve([{ id: "o1", name: "Vilnius", archived: false }, { id: "o2", name: "Warsaw", archived: true }]),
    },
  }),
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

describe("useReferenceOptions", () => {
  it("does not offer an archived office, but can still name it", async () => {
    const { result } = renderHook(() => useReferenceOptions("offices"), { wrapper });

    await waitFor(() => expect(result.current.options).toEqual([{ id: "o1", label: "Vilnius" }]));
    expect(result.current.known).toContainEqual({ id: "o2", label: "Warsaw" });
  });

  it("keeps an archived office in the list of a field that holds it", () => {
    const live = [{ id: "o1", label: "Vilnius" }];
    const known = [...live, { id: "o2", label: "Warsaw" }];

    expect(withHeld(live, known, ["o2"])).toEqual(known);
    expect(withHeld(live, known, ["o1", null])).toEqual(live);
  });
});
