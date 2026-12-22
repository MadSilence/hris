import { fireEvent, render, screen } from "@testing-library/react";

import { FilterPopover } from "./FilterPopover";
import type { FieldDTO } from "@/models/user/fields";

jest.mock("@/components/auth/useAccess", () => ({
  useAccess: () => ({ access: { systemOwner: true } }),
}));

jest.mock("@/components/audience/hooks/useAudienceFieldOptions", () => ({
  useAudienceFieldOptions: () => ({ options: [], known: [], isLoading: false, hasOptions: false }),
}));

beforeAll(() => {
  Object.defineProperty(global, "ResizeObserver", {
    writable: true,
    configurable: true,
    value: class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  });
});

const fields: FieldDTO[] = [
  { id: "sys:first_name", label: "First name", isSystem: true, configurable: false, type: "TEXT" } as FieldDTO,
  { id: "sys:last_name", label: "Last name", isSystem: true, configurable: false, type: "TEXT" } as FieldDTO,
];

describe("FilterPopover", () => {
  // With conditions in force, opening the builder must not focus the first field and drop its list over them.
  it("opens onto the conditions in force without opening the first field's list", () => {
    render(
      <FilterPopover
        fields={fields}
        value={[{ field: "sys:first_name", op: "contains", value: "a" }]}
        onChange={jest.fn()}
        showChips={false}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /filter/i }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
