import { act, renderHook } from "@testing-library/react";
import { usePlaceDraft } from "./usePlaceDraft";

type Values = { name: string; lead: { id: string; firstName?: string; email?: string } | null };
const stored: Values = { name: "Sales", lead: { id: "mia", firstName: "Mia" } };

describe("usePlaceDraft", () => {
  it("is clean again once the same person is picked back, whatever else is known of them", () => {
    const { result } = renderHook(() => usePlaceDraft(stored, 1));
    act(() => result.current.change({ lead: null }));
    expect(result.current.dirty).toBe(true);
    act(() => result.current.change({ lead: { id: "mia", firstName: "Mia", email: "mia@x" } }));
    expect(result.current.dirty).toBe(false);
  });

  it("compares with what the change started from, not with what was read since", () => {
    const { result, rerender } = renderHook(({ now }) => usePlaceDraft(now, 1), { initialProps: { now: stored } });
    act(() => result.current.change({ name: "Trade" }));
    rerender({ now: { ...stored, name: "Commerce" } });
    act(() => result.current.change({ name: "Sales" }));
    expect(result.current.dirty).toBe(false);
    expect(result.current.values.name).toBe("Commerce");
  });

  it("moves onto what somebody else saved once refused for it, and not before", () => {
    const { result, rerender } = renderHook(({ now, version }) => usePlaceDraft(now, version), { initialProps: { now: stored, version: 1 } });
    act(() => result.current.change({ name: "Trade" }));
    rerender({ now: { name: "Commerce", lead: null }, version: 2 });
    expect(result.current).toMatchObject({ version: 1, savedElsewhere: false, values: { name: "Trade", lead: { id: "mia" } } });
    act(() => result.current.refused({ code: "E00409" }));
    expect(result.current).toMatchObject({ version: 2, savedElsewhere: true, changes: 1, values: { name: "Trade", lead: null } });
  });

  it("stays where it is for any other refusal", () => {
    const { result } = renderHook(() => usePlaceDraft(stored, 1));
    act(() => result.current.change({ name: "Trade" }));
    act(() => result.current.refused({ code: "E00400" }));
    expect(result.current).toMatchObject({ version: 1, savedElsewhere: false });
  });
});
