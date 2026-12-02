import React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { partialMock } from "@/test/types";
import type { EffectiveAccess } from "@/models/access";
import { PERMISSIONS_STORAGE_KEY } from "./permissionsStorage";
import { useAccess } from "./useAccess";

const fetchAccess = jest.fn();
jest.mock("@/components/providers/AppDataProvider/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { fetch: (...args: unknown[]) => fetchAccess(...args) } }),
}));

const cached = partialMock<EffectiveAccess>({ admin: true });

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
);

describe("useAccess (HARDENING_PLAN 5.1)", () => {
  afterEach(() => localStorage.clear());

  it("draws from the last answer this browser had while /me/access is asked again", () => {
    localStorage.setItem(PERMISSIONS_STORAGE_KEY, JSON.stringify({ version: 3, etag: "e1", payload: cached }));
    fetchAccess.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useAccess(), { wrapper });

    expect(result.current.loading).toBe(false);
    expect(result.current.access).toEqual(cached);
    expect(fetchAccess).toHaveBeenCalledWith("/me/access", { headers: { "If-None-Match": "e1" } });
  });

  it("with nothing kept it waits for the answer, and then uses it", async () => {
    const fresh = partialMock<EffectiveAccess>({ admin: false });
    fetchAccess.mockResolvedValue({ status: 200, json: async () => fresh, headers: new Headers({ ETag: "e2" }) });

    const { result } = renderHook(() => useAccess(), { wrapper });

    expect(result.current.loading).toBe(true);
    expect(result.current.access).toBeNull();
    await waitFor(() => expect(result.current.access).toEqual(fresh));
  });
});
