import { act, render, screen, waitFor } from "@testing-library/react";
import { focusManager, useQuery } from "@tanstack/react-query";
import QueryClientProviderWrapper from "./QueryClientProviderWrapper";

let visibility: DocumentVisibilityState = "visible";
Object.defineProperty(document, "visibilityState", { configurable: true, get: () => visibility });
const turnTo = (state: DocumentVisibilityState) => act(async () => {
  visibility = state;
  document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
});

const asking = jest.fn();
const ordinary = jest.fn();
beforeEach(() => {
  asking.mockResolvedValue("a");
  ordinary.mockResolvedValue("b");
});
const Reads = () => {
  const a = useQuery({ queryKey: ["a"], queryFn: asking, staleTime: 0, refetchOnWindowFocus: true });
  const b = useQuery({ queryKey: ["b"], queryFn: ordinary, staleTime: 0 });
  return <p>{a.data}{b.data}</p>;
};

describe("QueryClientProviderWrapper", () => {
  it("reads again on coming back to the tab what asks for it, and never counts as unfocused", async () => {
    render(<QueryClientProviderWrapper><Reads /></QueryClientProviderWrapper>);
    await screen.findByText("ab");

    await turnTo("hidden");
    expect(focusManager.isFocused()).toBe(true);
    expect(asking).toHaveBeenCalledTimes(1);

    await turnTo("visible");
    await waitFor(() => expect(asking).toHaveBeenCalledTimes(2));
    expect(ordinary).toHaveBeenCalledTimes(1);
  });
});
