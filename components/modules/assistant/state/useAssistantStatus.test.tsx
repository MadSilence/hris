import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { useAssistantShown } from "./useAssistantStatus";

const get = jest.fn();
jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: (...args: unknown[]) => get(...args) } }));
let me: { userId: string; impersonating: boolean } = { userId: "u1", impersonating: false };
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => me }));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
);

beforeEach(() => {
  window.localStorage.clear();
  get.mockReset();
  me = { userId: "u1", impersonating: false };
});

describe("whether there is an assistant for the person", () => {
  it("is absent until the server answers, then follows it", async () => {
    let answer: (value: unknown) => void = () => undefined;
    get.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { result } = renderHook(() => useAssistantShown(), { wrapper });

    expect(result.current).toBe(false);
    answer({ available: true, reason: null });
    await waitFor(() => expect(result.current).toBe(true));
  });

  it("stands on the last answer for the same person while the server is asked again", async () => {
    get.mockResolvedValue({ available: true, reason: null });
    const first = renderHook(() => useAssistantShown(), { wrapper });
    await waitFor(() => expect(first.result.current).toBe(true));
    first.unmount();

    get.mockReturnValue(new Promise(() => undefined));
    const again = renderHook(() => useAssistantShown(), { wrapper });
    expect(again.result.current).toBe(true);

    me = { userId: "u2", impersonating: false };
    const other = renderHook(() => useAssistantShown(), { wrapper });
    expect(other.result.current).toBe(false);
  });

  it("is absent while acting as somebody else, whatever was stored", async () => {
    window.localStorage.setItem("hris_assistant_status_v1", JSON.stringify({ userId: "u1", available: true }));
    me = { userId: "u1", impersonating: true };
    get.mockResolvedValue({ available: true, reason: null });
    const { result } = renderHook(() => useAssistantShown(), { wrapper });

    await waitFor(() => expect(get).toHaveBeenCalled());
    expect(result.current).toBe(false);
  });
});
