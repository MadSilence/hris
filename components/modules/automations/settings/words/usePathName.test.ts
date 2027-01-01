import { renderHook } from "@testing-library/react";
import { usePathName } from "./usePathName";

it("names a path of a split by its own name, else by its place, and the last way by who takes it", () => {
  const { result } = renderHook(() => usePathName());
  expect(result.current("Vilnius", 0)).toBe("Vilnius");
  expect(result.current("  ", 1)).toBe("Path 2");
  expect(result.current(null, null)).toBe("Anyone else");
});
