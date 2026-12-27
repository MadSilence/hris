import { act, renderHook } from "@testing-library/react";
import { useGrantsDraft } from "./useGrantsDraft";

type Boxes = Record<string, number>;
const same = (a: Boxes, b: Boxes) => JSON.stringify(a) === JSON.stringify(b);
const start = { saved: { people: 1, salary: 1 } as Boxes, version: 1 };

describe("useGrantsDraft", () => {
  it("keeps the boxes changed here over what somebody else saved, once a save is refused for it", () => {
    const { result, rerender } = renderHook(({ saved, version }) => useGrantsDraft(saved, version, same), { initialProps: start });
    act(() => result.current.change({ people: 3, salary: 1 }));
    act(() => result.current.refused({ code: "E00409" }));
    expect(result.current).toMatchObject({ savedElsewhere: true, version: 1 });
    rerender({ saved: { people: 1, salary: 2 }, version: 2 });
    expect(result.current).toMatchObject({ savedElsewhere: true, version: 2, value: { people: 3, salary: 2 }, saved: { people: 1, salary: 2 } });
  });

  it("does not move a draft nobody refused", () => {
    const { result, rerender } = renderHook(({ saved, version }) => useGrantsDraft(saved, version, same), { initialProps: start });
    act(() => result.current.change({ people: 3, salary: 1 }));
    rerender({ saved: { people: 1, salary: 2 }, version: 2 });
    expect(result.current).toMatchObject({ savedElsewhere: false, version: 1, value: { people: 3, salary: 1 } });
  });
});
