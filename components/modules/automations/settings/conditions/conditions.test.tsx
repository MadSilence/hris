import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

import type { Segment } from "@/models/segment/Segment";
import type { EventCondition } from "@/models/automations";
import { ConditionBuilder } from "./ConditionBuilder";
import { blankRow, rowComplete, type ConditionRow } from "@/components/audience/conditionRow";
import { segmentFromTree, treeFromSegment } from "./segmentRows";
import { eventFromTree, treeFromEvent, type EventLeaf } from "./eventConditionModel";
import { emptyTree, treeOfRows, treeRows } from "./conditionTree";

jest.mock("@/components/modules/automations/settings/conditions/chrome", () => jest.requireActual("@/test/automationPickersMock"));
jest.mock("@/components/ui/Combobox", () => jest.requireActual("@/test/automationPickersMock"));
jest.mock("@/components/hooks/useUserFields", () => jest.requireActual("@/test/automationSettingsMocks").userFields);
jest.mock("@/components/auth/useAccess", () => jest.requireActual("@/test/automationSettingsMocks").access);
jest.mock("@/components/audience/hooks/useAudienceFieldOptions", () => jest.requireActual("@/test/automationSettingsMocks").audienceFieldOptions);
jest.mock("@/components/hooks/useUser/useUser", () => jest.requireActual("@/test/automationSettingsMocks").user);
jest.mock("@/components/ui/UserPickerField/UserPickerField", () => jest.requireActual("@/test/automationSettingsMocks").userPicker);

const row = (patch: Partial<ConditionRow>): ConditionRow => ({ ...blankRow(), ...patch });

describe("segment rows", () => {
  it("a row is a filter only once it is complete, by its operator's shape", () => {
    expect(rowComplete(row({ key: "sys:office", op: "eq" }))).toBe(false);
    expect(rowComplete(row({ key: "sys:office", op: "eq", value: "o-vil" }))).toBe(true);
    expect(rowComplete(row({ key: "sys:office", op: "in", values: [] }))).toBe(false);
    expect(rowComplete(row({ key: "sys:hire_date", op: "between", value: "2026-01-01" }))).toBe(false);
  });

  it("writes the Segment DSL: flat filters, values for a list, includeEmpty only on an exclusion", () => {
    const segment = segmentFromTree(
      treeOfRows([
        row({ key: "sys:office", op: "in", values: ["o-vil", "o-war"] }),
        row({ key: "sys:office", op: "neq", value: "o-war" }),
        row({ key: "sys:hire_date", op: "between", value: "2026-01-01", valueTo: "2026-06-30" }),
        row({ key: "sys:hire_date", op: "eq" }),
      ]),
      { filters: [], excludeUserIds: ["u-1"], includeInactive: true },
    );
    expect(segment).toEqual({
      filters: [
        { field: "sys:office", op: "in", values: ["o-vil", "o-war"] },
        { field: "sys:office", op: "neq", value: "o-war", includeEmpty: false },
        { field: "sys:hire_date", op: "between", value: "2026-01-01", valueTo: "2026-06-30" },
      ],
      excludeUserIds: ["u-1"],
      includeInactive: true,
    });
  });

  it("no condition is null, and reads back what it wrote", () => {
    expect(segmentFromTree(treeOfRows([row({})]), null)).toBeNull();
    const segment: Segment = { filters: [{ field: "sys:office", op: "eq", value: "o-vil" }], excludeUserIds: [] };
    expect(segmentFromTree(treeFromSegment(segment).tree, segment)).toEqual(segment);
  });
});

describe("segment tree", () => {
  const f = (value: string) => ({ field: "sys:office", op: "eq" as const, value });

  it("reads back what it wrote, groups included", () => {
    const segment: Segment = {
      filters: [],
      excludeUserIds: ["u-1"],
      group: { kind: "ANY", children: [{ kind: "MATCH", filter: f("a") }, { kind: "ALL", children: [{ kind: "MATCH", filter: f("b") }, { kind: "MATCH", filter: f("c") }] }] },
    };
    const { tree, exact } = treeFromSegment(segment);
    expect(exact).toBe(true);
    expect(tree.joiner).toBe("OR");
    expect(segmentFromTree(tree, segment)).toEqual(segment);
  });

  it("a group inside a group is not something it can draw: read with its conditions, and said so", () => {
    const deep: Segment = {
      filters: [],
      excludeUserIds: [],
      group: { kind: "ANY", children: [{ kind: "MATCH", filter: f("a") }, { kind: "ALL", children: [{ kind: "ANY", children: [{ kind: "MATCH", filter: f("b") }, { kind: "MATCH", filter: f("c") }] }] }] },
    };
    const { tree, exact } = treeFromSegment(deep);
    expect(exact).toBe(false);
    expect(treeRows(tree).map((r) => r.value)).toEqual(["a", "b", "c"]);
  });

  it("flat filters beside a group are read as “and” with the group nested", () => {
    const both: Segment = { filters: [f("a")], excludeUserIds: [], group: { kind: "ANY", children: [{ kind: "MATCH", filter: f("b") }, { kind: "MATCH", filter: f("c") }] } };
    const { tree, exact } = treeFromSegment(both);
    expect(exact).toBe(true);
    expect(tree.joiner).toBe("AND");
    expect(tree.items.map((i) => i.kind)).toEqual(["row", "group"]);
  });
});

describe("event condition groups", () => {
  it("reads an OR with a nested group exactly and writes it back", () => {
    const stored: EventCondition = {
      kind: "ANY",
      children: [
        { kind: "MATCH", field: "days", op: "gt", value: "10" },
        { kind: "ALL", children: [{ kind: "MATCH", field: "leaveType", op: "eq", value: "Sick" }, { kind: "MATCH", field: "days", op: "gt", value: "3" }] },
      ],
    };
    const { tree, exact } = treeFromEvent(stored);
    expect(exact).toBe(true);
    expect(eventFromTree(tree)).toEqual(stored);
  });

  it("a NOT over one comparison is its opposite; deeper trees are not exact", () => {
    const { tree, exact } = treeFromEvent({ kind: "ALL", children: [{ kind: "NOT", children: [{ kind: "MATCH", field: "days", op: "gt", value: "5" }] }] });
    expect(exact).toBe(true);
    expect(eventFromTree(tree)).toEqual({ kind: "ALL", children: [{ kind: "MATCH", field: "days", op: "lte", value: "5" }] });
    expect(
      treeFromEvent({ kind: "ALL", children: [{ kind: "ANY", children: [{ kind: "ALL", children: [{ kind: "MATCH", field: "days", op: "gt", value: "5" }] }] }] }).exact,
    ).toBe(false);
    expect(eventFromTree(emptyTree())).toBeNull();
  });
});

describe("event condition tree", () => {
  const leaf = (field: string, op: EventLeaf["op"], value: string): EventLeaf => ({ kind: "leaf", id: Math.random(), field, op, value });

  it("writes one ALL over the complete comparisons — a flat list joined by AND — and nothing for none", () => {
    expect(eventFromTree(treeOfRows([leaf("days", "gt", "10"), leaf("leaveType", "eq", "Vacation"), leaf("days", "lt", "")]))).toEqual({
      kind: "ALL",
      children: [
        { kind: "MATCH", field: "days", op: "gt", value: "10" },
        { kind: "MATCH", field: "leaveType", op: "eq", value: "Vacation" },
      ],
    });
    expect(eventFromTree(treeOfRows([leaf("days", "gt", "")]))).toBeNull();
  });

});

describe("ConditionBuilder", () => {
  const Harness: React.FC<{ initial: Segment | null; onChange: (s: Segment | null) => void; autoOpen?: boolean }> = ({ initial, onChange, autoOpen }) => {
    const [value, setValue] = React.useState(initial);
    return (
      <ConditionBuilder
        value={value}
        autoOpen={autoOpen}
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
      />
    );
  };

  it("a picked field and value make a valid Segment; before the field, the operator and value are not shown disabled", () => {
    const onChange = jest.fn();
    render(<Harness initial={null} onChange={onChange} autoOpen />);
    // Nothing is shown disabled: pressing them opens the field list.
    expect(screen.getByLabelText("Comparison")).not.toBeDisabled();
    expect(screen.getByLabelText("Value")).not.toBeDisabled();
    fireEvent.change(screen.getByLabelText("Field"), { target: { value: "sys:office" } });
    expect(screen.getByLabelText("Comparison")).not.toBeDisabled();
    fireEvent.change(screen.getByLabelText("Value"), { target: { value: "o-war" } });
    expect(onChange).toHaveBeenLastCalledWith({ filters: [{ field: "sys:office", op: "eq", value: "o-war" }], excludeUserIds: [] });
    fireEvent.change(screen.getByLabelText("Comparison"), { target: { value: "in" } });
    const values = screen.getByLabelText("Value") as HTMLSelectElement;
    Array.from(values.options).forEach((o) => (o.selected = true));
    fireEvent.change(values);
    expect(onChange).toHaveBeenLastCalledWith({ filters: [{ field: "sys:office", op: "in", values: ["o-vil", "o-war"] }], excludeUserIds: [] });
  });

  const twoOffices: Segment = {
    filters: [
      { field: "sys:office", op: "eq", value: "o-vil" },
      { field: "sys:hire_date", op: "after", value: "2026-01-01" },
    ],
    excludeUserIds: [],
  };

  it("joins conditions with “and” by default and writes the flat list; Or writes a group", () => {
    const onChange = jest.fn();
    render(<Harness initial={twoOffices} onChange={onChange} />);
    expect(screen.getByRole("radio", { name: "And" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "Or" }));
    expect(onChange).toHaveBeenLastCalledWith({
      filters: [],
      excludeUserIds: [],
      group: {
        kind: "ANY",
        children: [
          { kind: "MATCH", filter: { field: "sys:office", op: "eq", value: "o-vil" } },
          { kind: "MATCH", filter: { field: "sys:hire_date", op: "after", value: "2026-01-01" } },
        ],
      },
    });
    // Back to And is the flat list again — no group left behind.
    fireEvent.click(screen.getByRole("radio", { name: "And" }));
    expect(onChange).toHaveBeenLastCalledWith(twoOffices);
  });

  it("Add a group draws a nested group joined the other way; its conditions are written once two are complete", () => {
    const onChange = jest.fn();
    render(<Harness initial={{ filters: [{ field: "sys:office", op: "eq", value: "o-vil" }], excludeUserIds: [] }} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Add a group" }));
    const lastField = () => screen.getAllByLabelText("Field").at(-1) as HTMLElement;
    const lastValue = () => screen.getAllByLabelText("Value").at(-1) as HTMLElement;
    fireEvent.change(lastField(), { target: { value: "sys:office" } });
    fireEvent.change(lastValue(), { target: { value: "o-war" } });
    // One condition in a group says what a plain row says.
    expect(onChange).toHaveBeenLastCalledWith({
      filters: [
        { field: "sys:office", op: "eq", value: "o-vil" },
        { field: "sys:office", op: "eq", value: "o-war" },
      ],
      excludeUserIds: [],
    });
    // The group's own "Add a condition" comes before the top one.
    fireEvent.click(screen.getAllByRole("button", { name: "Add a condition" })[0]);
    fireEvent.change(lastField(), { target: { value: "sys:office" } });
    fireEvent.change(lastValue(), { target: { value: "o-vil" } });
    expect(onChange).toHaveBeenLastCalledWith({
      filters: [],
      excludeUserIds: [],
      group: {
        kind: "ALL",
        children: [
          { kind: "MATCH", filter: { field: "sys:office", op: "eq", value: "o-vil" } },
          {
            kind: "ANY",
            children: [
              { kind: "MATCH", filter: { field: "sys:office", op: "eq", value: "o-war" } },
              { kind: "MATCH", filter: { field: "sys:office", op: "eq", value: "o-vil" } },
            ],
          },
        ],
      },
    });
    expect(screen.getAllByRole("group")).toHaveLength(2);
    // No group inside a group: the nested one offers only a condition.
    expect(screen.getAllByRole("button", { name: "Add a group" })).toHaveLength(1);
  });

  it("read mode says “or” and draws the nested group", () => {
    render(
      <ConditionBuilder
        readOnly
        value={{
          filters: [],
          excludeUserIds: [],
          group: {
            kind: "ANY",
            children: [
              { kind: "MATCH", filter: { field: "sys:office", op: "eq", value: "o-vil" } },
              {
                kind: "ALL",
                children: [
                  { kind: "MATCH", filter: { field: "sys:office", op: "eq", value: "o-war" } },
                  { kind: "MATCH", filter: { field: "sys:hire_date", op: "after", value: "2026-01-01" } },
                ],
              },
            ],
          },
        }}
        onChange={jest.fn()}
      />,
    );
    expect(screen.getByText("or")).toBeInTheDocument();
    expect(screen.getByText("and")).toBeInTheDocument();
    expect(screen.getAllByRole("group")).toHaveLength(2);
  });

  const lastFilters = (onChange: jest.Mock) => (onChange.mock.calls.at(-1)?.[0] as Segment | null)?.filters;

  it("another comparison keeps the value already picked", () => {
    const onChange = jest.fn();
    render(<Harness initial={{ filters: [{ field: "sys:office", op: "eq", value: "o-vil" }], excludeUserIds: [] }} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Comparison"), { target: { value: "neq" } });
    expect(lastFilters(onChange)).toEqual([{ field: "sys:office", op: "neq", value: "o-vil", includeEmpty: false }]);
  });

  it("several typed values are written with commas", () => {
    const onChange = jest.fn();
    render(<Harness initial={{ filters: [{ field: "attr:TEXT", op: "in", values: ["S"] }], excludeUserIds: [] }} onChange={onChange} />);
    const typed = screen.getByLabelText("Values, separated by commas");
    fireEvent.change(typed, { target: { value: "S," } });
    expect(typed).toHaveValue("S,");
    fireEvent.change(typed, { target: { value: "S, M" } });
    expect(lastFilters(onChange)).toEqual([{ field: "attr:TEXT", op: "in", values: ["S", "M"] }]);
  });

  it("a number half typed is not a condition yet", () => {
    const onChange = jest.fn();
    render(<Harness initial={{ filters: [{ field: "attr:NUMBER", op: "eq", value: "1" }], excludeUserIds: [] }} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Value"), { target: { value: "-" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
    fireEvent.change(screen.getByLabelText("Value"), { target: { value: "-2" } });
    expect(lastFilters(onChange)).toEqual([{ field: "attr:NUMBER", op: "eq", value: "-2" }]);
  });

  it("a condition on a field the reader may not see is kept, and can only be removed", () => {
    const onChange = jest.fn();
    render(<Harness initial={{ filters: [{ field: "sys:hidden", op: "eq", value: "x" }], excludeUserIds: [] }} onChange={onChange} />);
    expect(screen.getByText("A field you can’t see")).toBeInTheDocument();
    expect(screen.queryByLabelText("Field")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove the condition" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("a date counted from today is said in words", () => {
    render(
      <ConditionBuilder readOnly value={{ filters: [{ field: "sys:hire_date", op: "after", value: "TODAY" }], excludeUserIds: [] }} onChange={jest.fn()} />,
    );
    expect(screen.getByText(/today/i)).toBeInTheDocument();
    expect(screen.queryByText(/TODAY/)).not.toBeInTheDocument();
  });

  it("removing the last condition leaves no condition", () => {
    const onChange = jest.fn();
    render(<Harness initial={{ filters: [{ field: "sys:office", op: "eq", value: "o-vil" }], excludeUserIds: [] }} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove the condition" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("read mode: the conditions in words and the count", () => {
    render(
      <ConditionBuilder
        readOnly
        value={{ filters: [{ field: "sys:office", op: "in", values: ["o-vil", "o-war"] }], excludeUserIds: [] }}
        onChange={jest.fn()}
        count={{ matching: 48, people: [{ id: "u1", name: "Lena Kowalska" }] }}
      />,
    );
    expect(screen.getByText("Vilnius or Warsaw")).toBeInTheDocument();
    // The count is bold: the line is split over two elements.
    expect(screen.getByText((_, el) => el?.tagName === "SPAN" && /^48.people match$/.test(el.textContent ?? ""))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "See who" })).toBeInTheDocument();
  });
});
