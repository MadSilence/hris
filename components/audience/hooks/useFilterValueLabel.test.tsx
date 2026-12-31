import { renderHook } from "@testing-library/react";
import { useFilterValueLabel } from "./useFilterValueLabel";
import type { AudienceField } from "@/components/audience/fieldCatalog";
import { partialMock } from "@/test/types";

type Options = { known: { id: string; label: string }[]; isLoading: boolean; hasOptions: boolean };
let optionsState: Options = { known: [], isLoading: false, hasOptions: false };

jest.mock("@/components/audience/hooks/useAudienceFieldOptions", () => ({
  useAudienceFieldOptions: () => optionsState,
}));
jest.mock("@/components/hooks/useUser/useUser", () => ({
  useUser: (id: string) => ({ data: id === "u1" ? { firstName: "Ada", lastName: "Byron" } : undefined }),
}));

const department = partialMock<AudienceField>({ key: "sys:department", label: "Department", valueSource: "departments" });
const filter = { field: "sys:department", op: "in" as const, values: ["6cecf04d-a92c-49ee-b63e-c1b20784cb4d"] };

describe("useFilterValueLabel", () => {
  it("never shows an id while the names are loading", () => {
    optionsState = { known: [], isLoading: true, hasOptions: false };
    const { result } = renderHook(() => useFilterValueLabel(department, null, filter));
    expect(result.current).toBe("…");
  });

  it("shows the name once it has loaded", () => {
    optionsState = {
      known: [{ id: "6cecf04d-a92c-49ee-b63e-c1b20784cb4d", label: "Engineering" }],
      isLoading: false,
      hasOptions: true,
    };
    const { result } = renderHook(() => useFilterValueLabel(department, null, filter));
    expect(result.current).toBe("Engineering");
  });

  it("says nothing of a record the reader may not see, rather than its id", () => {
    optionsState = { known: [], isLoading: false, hasOptions: true };
    const { result } = renderHook(() => useFilterValueLabel(department, null, filter));
    expect(result.current).toBe("");
  });

  it("joins several values with a comma on a chip and with “or” inside a sentence", () => {
    optionsState = { known: [{ id: "a", label: "Poland" }, { id: "b", label: "Lithuania" }], isLoading: false, hasOptions: true };
    const two = { field: "sys:department", op: "in" as const, values: ["a", "b"] };
    expect(renderHook(() => useFilterValueLabel(department, null, two)).result.current).toBe("Poland, Lithuania");
    expect(renderHook(() => useFilterValueLabel(department, null, two, { joining: "or" })).result.current).toBe("Poland or Lithuania");
  });

  it.each([{ value: "u1" }, { values: ["u1"] }])("names the person a branch condition is about, kept as %j", (operand) => {
    const manager = partialMock<AudienceField>({ key: "sys:manager", label: "Manager", valueSource: "people" });
    const { result } = renderHook(() => useFilterValueLabel(manager, null, { field: "sys:manager", op: "in_subtree", ...operand }));
    expect(result.current).toBe("Ada Byron");
  });
});
