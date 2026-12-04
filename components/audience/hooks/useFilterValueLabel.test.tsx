import { renderHook } from "@testing-library/react";
import { useFilterValueLabel } from "./useFilterValueLabel";
import type { AudienceField } from "@/components/audience/fieldCatalog";
import { partialMock } from "@/test/types";

type Options = { options: { id: string; label: string }[]; isLoading: boolean; hasOptions: boolean };
let optionsState: Options = { options: [], isLoading: false, hasOptions: false };

jest.mock("@/components/audience/hooks/useAudienceFieldOptions", () => ({
  useAudienceFieldOptions: () => optionsState,
}));
jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: () => ({ data: undefined }) }));

const department = partialMock<AudienceField>({ key: "sys:department", label: "Department", valueSource: "departments" });
const filter = { field: "sys:department", op: "in" as const, values: ["6cecf04d-a92c-49ee-b63e-c1b20784cb4d"] };

describe("useFilterValueLabel", () => {
  // Walk 2026-12-02: a department chip read its UUID until the departments arrived.
  it("never shows an id while the names are loading", () => {
    optionsState = { options: [], isLoading: true, hasOptions: false };
    const { result } = renderHook(() => useFilterValueLabel(department, null, filter));
    expect(result.current).toBe("…");
  });

  it("shows the name once it has loaded", () => {
    optionsState = {
      options: [{ id: "6cecf04d-a92c-49ee-b63e-c1b20784cb4d", label: "Engineering" }],
      isLoading: false,
      hasOptions: true,
    };
    const { result } = renderHook(() => useFilterValueLabel(department, null, filter));
    expect(result.current).toBe("Engineering");
  });
});
