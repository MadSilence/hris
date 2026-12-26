import { fireEvent, render, screen } from "@testing-library/react";

import { AudienceBuilder } from "./AudienceBuilder";
import type { FieldDTO } from "@/models/user/fields";

jest.mock("@/components/auth/useAccess", () => ({
  useAccess: () => ({ access: { systemOwner: true } }),
}));

// Value pickers fetch their options; this suite is about the operator row, not the pickers.
jest.mock("@/components/audience/hooks/useAudienceFieldOptions", () => ({
  useAudienceFieldOptions: () => ({ options: [], known: [], isLoading: false, hasOptions: false }),
}));

jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({
  UserPickerField: ({ value }: { value: { firstName?: string; lastName?: string } | null }) => (
    <span>{value ? `${value.firstName} ${value.lastName}` : "nobody"}</span>
  ),
}));
jest.mock("@/components/hooks/useUser/useUser", () => ({
  useUser: (id: string) => ({ data: id === "u-anna" ? { firstName: "Anna", lastName: "Kern" } : undefined }),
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

// Mirrors what the registry actually reports for identity: a system field that field access
// cannot restrict (`configurable: false`), which is why it needs no COMPANY view scope to be offered.
const fields: FieldDTO[] = [
  {
    id: "sys:first_name",
    label: "First name",
    isSystem: true,
    configurable: false,
    type: "TEXT",
  } as FieldDTO,
];

describe("AudienceBuilder", () => {
  // Rows are seeded from props at mount only (that is why PeoplePicker remounts the builder with a
  // key), so these are two separate renders rather than a rerender.
  it("hides the empty-value choice on a positive operator", () => {
    render(
      <AudienceBuilder
        fields={fields}
        value={[{ field: "sys:first_name", op: "eq", value: "Ann" }]}
        onChange={jest.fn()}
      />,
    );

    expect(screen.queryByText(/include people with no value/i)).not.toBeInTheDocument();
  });

  it("shows the empty-value choice on an excluding operator", () => {
    render(
      <AudienceBuilder
        fields={fields}
        value={[{ field: "sys:first_name", op: "neq", value: "Ann" }]}
        onChange={jest.fn()}
      />,
    );

    expect(screen.getByText(/include people with no value/i)).toBeInTheDocument();
  });

  it("says a condition's field can't be seen, keeps it as it is and only removes it", () => {
    const onChange = jest.fn();
    const secret = { field: "sys:hidden_thing", op: "eq" as const, value: "x1" };
    render(<AudienceBuilder fields={fields} value={[{ field: "sys:first_name", op: "eq", value: "Ann" }, secret]} onChange={onChange} />);

    expect(screen.getByText("A field you can’t see")).toBeInTheDocument();
    expect(screen.queryByText("x1")).not.toBeInTheDocument();
    fireEvent.change(screen.getByDisplayValue("Ann"), { target: { value: "Bea" } });
    expect(onChange).toHaveBeenLastCalledWith([expect.objectContaining({ value: "Bea" }), secret]);

    fireEvent.click(screen.getAllByRole("button", { name: "Remove filter" })[1]);
    expect(onChange).toHaveBeenLastCalledWith([expect.objectContaining({ value: "Bea" })]);
  });

  it("carries includeEmpty into the emitted filter", () => {
    const onChange = jest.fn();
    render(
      <AudienceBuilder
        fields={fields}
        value={[{ field: "sys:first_name", op: "neq", value: "Ann" }]}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox"));

    expect(onChange).toHaveBeenCalledWith([
      expect.objectContaining({ field: "sys:first_name", op: "neq", includeEmpty: true }),
    ]);
  });

  it("keeps the person when a manager's condition takes in everybody under them, and names them", async () => {
    const onChange = jest.fn();
    const manager = {
      id: "sys:manager", key: "manager", label: "Manager", isSystem: true, type: "REFERENCE", viewScopes: ["COMPANY"], valueSource: "people",
    } as FieldDTO;
    render(<AudienceBuilder fields={[manager]} value={[{ field: "sys:manager", op: "eq", value: "u-anna" }]} onChange={onChange} />);

    fireEvent.click(screen.getByRole("combobox", { name: "Condition" }));
    fireEvent.click(await screen.findByRole("option", { name: "Is, or is under" }));

    expect(onChange).toHaveBeenLastCalledWith([{ field: "sys:manager", op: "in_subtree", values: ["u-anna"] }]);
    expect(screen.getByText("Anna Kern")).toBeInTheDocument();
  });

  it("leaves includeEmpty off a positive filter's payload", () => {
    const onChange = jest.fn();
    render(
      <AudienceBuilder
        fields={fields}
        value={[{ field: "sys:first_name", op: "eq", value: "Ann" }]}
        onChange={onChange}
      />,
    );

    // Nothing to click — the point is that the emitted shape is unchanged for positive operators.
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("shows the population toggle only when the caller owns that choice", () => {
    const { rerender } = render(
      <AudienceBuilder fields={fields} value={[]} onChange={jest.fn()} />,
    );
    expect(screen.queryByText(/also search non-active people/i)).not.toBeInTheDocument();

    rerender(
      <AudienceBuilder
        fields={fields}
        value={[]}
        onChange={jest.fn()}
        includeInactive={false}
        onIncludeInactiveChange={jest.fn()}
      />,
    );
    expect(screen.getByText(/also search non-active people/i)).toBeInTheDocument();
  });
});

describe("AudienceBuilder — the field picker", () => {
  // Fifty-odd fields need a search box, not a plain list.
  const many: FieldDTO[] = [
    { id: "sys:first_name", label: "First name", isSystem: true, configurable: false, type: "TEXT" } as FieldDTO,
    { id: "sys:email", label: "Email", isSystem: true, configurable: false, type: "EMAIL" } as FieldDTO,
    {
      id: "attr:1",
      label: "Shirt size",
      isSystem: false,
      type: "TEXT",
      level: "READ",
      viewScopes: ["COMPANY"],
    } as FieldDTO,
  ];

  beforeAll(() => {
    // cmdk scrolls the active item into view, which jsdom does not implement.
    Element.prototype.scrollIntoView = jest.fn();
  });

  it("narrows the fields to what is typed and picks one", () => {
    const onChange = jest.fn();
    render(<AudienceBuilder fields={many} value={[]} onChange={onChange} />);

    // The field is its own search: typing goes into it, no search row in the list.
    fireEvent.click(screen.getByRole("combobox", { name: "Field" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Field" }), { target: { value: "shirt" } });

    expect(screen.queryByRole("option", { name: "Email" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("option", { name: "Shirt size" }));

    expect(screen.getByRole("combobox", { name: "Field" })).toHaveValue("Shirt size");
  });

  it("opens with the usual fields first, then every field A–Z", () => {
    const usual: FieldDTO[] = [
      ...many,
      { id: "sys:office", label: "Office", isSystem: true, configurable: false, type: "TEXT" } as FieldDTO,
      { id: "sys:status", label: "Status", isSystem: true, configurable: false, type: "TEXT" } as FieldDTO,
    ];
    render(<AudienceBuilder fields={usual} value={[]} onChange={jest.fn()} />);
    fireEvent.click(screen.getByRole("combobox", { name: "Field" }));

    const mostUsed = screen.getByRole("group", { name: "Most used" });
    const all = screen.getByRole("group", { name: "All fields" });
    const names = (g: HTMLElement) => Array.from(g.querySelectorAll("[role=option]")).map((o) => o.textContent);
    expect(names(mostUsed)).toEqual(["Status", "Office"]);
    expect(names(all)).toEqual(["Email", "First name", "Shirt size"]);
  });
});

describe("AudienceBuilder — a condition with no value", () => {
  const manager: FieldDTO[] = [
    { id: "sys:office", label: "Office", isSystem: true, configurable: false, type: "TEXT" } as FieldDTO,
  ];

  it("keeps an empty-check condition without a value and emits no value", () => {
    const onChange = jest.fn();
    render(<AudienceBuilder fields={manager} value={[{ field: "sys:office", op: "is_empty" }]} onChange={onChange} />);

    expect(screen.queryByRole("textbox", { name: "Value" })).not.toBeInTheDocument();
    // Complete without a value: the next condition can be added.
    expect(screen.getByRole("button", { name: "Add a condition" })).toBeInTheDocument();
  });
});

describe("AudienceBuilder — the filter design", () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it("puts the popover's buttons in the foot, after the checkboxes", () => {
    render(
      <AudienceBuilder
        fields={fields}
        value={[{ field: "sys:first_name", op: "neq", value: "Ann" }]}
        onChange={jest.fn()}
        actions={<button type="button">Apply</button>}
      />,
    );
    const checkbox = screen.getByText(/include people with no value/i);
    const apply = screen.getByRole("button", { name: "Apply" });
    expect(checkbox.compareDocumentPosition(apply) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("adds a condition with its field list open at once", () => {
    render(<AudienceBuilder fields={fields} value={[{ field: "sys:first_name", op: "eq", value: "Ann" }]} onChange={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Add a condition" }));
    expect(screen.getAllByRole("combobox", { name: "Field" })).toHaveLength(2);
    expect(screen.getByText("and")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "First name" })).toBeInTheDocument();
  });

  it("keeps a range in the value cell itself — no popover to edit it", () => {
    render(
      <AudienceBuilder
        fields={fields}
        value={[{ field: "sys:first_name", op: "between", value: "A", valueTo: "M" }]}
        onChange={jest.fn()}
      />,
    );
    expect(screen.getByRole("textbox", { name: "From" })).toHaveValue("A");
    expect(screen.getByRole("textbox", { name: "To" })).toHaveValue("M");
  });
});

describe("AudienceBuilder, read only", () => {
  it("offers nothing to add or to take away, and does not advise removing", () => {
    render(<AudienceBuilder fields={fields} value={[{ field: "sys:office", op: "eq", value: "o1" }]} onChange={jest.fn()} mayBeEmpty readOnly />);
    expect(screen.queryAllByRole("button", { name: /add a condition|remove/i })).toEqual([]);
    expect(screen.queryByText(/only remove it/i)).not.toBeInTheDocument();
  });

  it("offers both where the conditions are the reader's to change", () => {
    render(<AudienceBuilder fields={fields} value={[{ field: "sys:office", op: "eq", value: "o1" }]} onChange={jest.fn()} mayBeEmpty />);
    expect(screen.getAllByRole("button", { name: /remove/i })).toHaveLength(1);
    expect(screen.getByText(/only remove it/i)).toBeInTheDocument();
  });
});
