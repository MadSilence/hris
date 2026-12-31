import { act, renderHook } from "@testing-library/react";
import { useArchivedView, useViewInAddress } from "./useViewInAddress";

let mockAsked = "";
jest.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(mockAsked) }));

const at = (address: string) => {
  window.history.replaceState(null, "", address);
  mockAsked = window.location.search;
};

it("opens the archive an address asks for, and nothing else", () => {
  at("/forms?view=archived");
  expect(renderHook(() => useArchivedView()).result.current[0]).toBe(true);
  at("/forms?view=trash");
  expect(renderHook(() => useArchivedView()).result.current[0]).toBe(false);
  expect(renderHook(() => useViewInAddress(["archived", "trash"])).result.current[0]).toBe("trash");
});

it("writes the switch into the address and leaves the rest of it", () => {
  at("/forms?category=SURVEY#top");
  const { result } = renderHook(() => useArchivedView());
  act(() => result.current[1](true));
  expect(result.current[0]).toBe(true);
  expect(window.location.search + window.location.hash).toBe("?category=SURVEY&view=archived#top");
  act(() => result.current[1](false));
  expect(result.current[0]).toBe(false);
  expect(window.location.search).toBe("?category=SURVEY");
});

it("follows a link opened while the list is on the screen", () => {
  at("/forms");
  const { result, rerender } = renderHook(() => useArchivedView());
  at("/forms?view=archived");
  rerender();
  expect(result.current[0]).toBe(true);
  at("/forms");
  rerender();
  expect(result.current[0]).toBe(false);
});
