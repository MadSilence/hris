import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useReorderViews } from "./useReorderViews";

it("moves the pill before the answer and puts it back on a refusal", async () => {
  const client = new QueryClient();
  const [a, b, c] = ["a", "b", "c"].map((id) => ({ id }));
  client.setQueryData(["views"], [a, b, c]);
  let refuse!: (error: Error) => void;
  const save = () => new Promise<{ id: string }[]>((_resolve, reject) => { refuse = reject; });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => useReorderViews(["views"], save), { wrapper });

  act(() => result.current.mutate(["c", "a"]));
  await waitFor(() => expect(client.getQueryData(["views"])).toEqual([c, a, b]));
  act(() => refuse(new Error("no")));
  await waitFor(() => expect(client.getQueryData(["views"])).toEqual([a, b, c]));
});
