import { act, renderHook } from "@testing-library/react";
import { useUrlState } from "./useUrlState";

const replace = jest.fn();
let current = new URLSearchParams("group=team&q=an&view=v1");

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/attendance",
  useSearchParams: () => current,
}));

beforeEach(() => {
  replace.mockClear();
  current = new URLSearchParams("group=team&q=an&view=v1");
});

describe("useUrlState", () => {
  it("builds a second write on the first while the URL has not caught up", () => {
    const { result } = renderHook(() => useUrlState());

    act(() => result.current.setParams({ group: null, q: null, view: null }));
    act(() => result.current.setParams({ q: null }));

    expect(replace).toHaveBeenLastCalledWith("/attendance", { scroll: false });
  });

  it("reads the URL again once it has moved — to the write, or anywhere else", () => {
    const { result, rerender } = renderHook(() => useUrlState());

    act(() => result.current.setParams({ view: null }));
    current = new URLSearchParams("tab=missing");
    rerender();
    act(() => result.current.setParams({ q: "x" }));

    expect(replace).toHaveBeenLastCalledWith("/attendance?tab=missing&q=x", { scroll: false });
  });

  it("builds on the latest URL when the write comes from a render held over from before a navigation", () => {
    const old = renderHook(() => useUrlState());
    const stale = old.result.current.setParams;
    current = new URLSearchParams("group=team&q=an&view=v2");
    renderHook(() => useUrlState());

    act(() => stale({ q: "b" }));

    expect(replace).toHaveBeenLastCalledWith("/attendance?group=team&q=b&view=v2", { scroll: false });
  });
});
