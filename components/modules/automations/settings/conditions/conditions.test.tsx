import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

import type { Segment } from "@/models/segment/Segment";
import type { EventCondition } from "@/models/automations";
import { ConditionBuilder } from "./ConditionBuilder";
import { blankRow, rowComplete, type ConditionRow } from "@/components/audience/conditionRow";
import { segmentFromRows, rowsFromSegment, segmentFromTree, treeFromSegment } from "./segmentRows";
import { fromTree, toTree, isFlatAnd, comparisons, eventFromTree, treeFromEvent, type EventLeaf } from "./eventConditionModel";
import { emptyTree } from "./conditionTree";

jest.mock("@/components/modules/automations/settings/conditions/chrome", () => jest.requireActual("@/test/automationPickersMock"));
jest.mock("@/components/modules/organization/hooks/useUserFields", () => jest.requireActual("@/test/automationSettingsMocks").userFields);
jest.mock("@/components/auth/useAccess", () => jest.requireActual("@/test/automationSettingsMocks").access);
jest.mock("@/components/audience/hooks/useAudienceFieldOptions", () => jest.requireActual("@/test/automationSettingsMocks").audienceFieldOptions);
jest.mock("@/components/hooks/useUser/useUser", () => jest.requireActual("@/test/automationSettingsMocks").user);
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => jest.requireActual("@/test/automationSettingsMocks").userPicker);

const row = (patch: Partial<ConditionRow>): ConditionRow => ({ ...blankRow(), ...patch });

describe("segment rows", () => {
  it("a row is a filter only once it is complete, by its operator's shape", () => {
    expect(rowComplete(row({ key: "sys:office", op: "eq" }))).toBe(false);
    expect(rowComplete(row({ key: "sys:office", op: "eq", value: "o-vil" }))).toBe(true);
    expect(rowComplete(row({ key: "sys:office", op: "in", values: [] }))).toBe(false);
    expect(rowComplete(row({ key: "sys:hire_date", op: "between", value: "2026-01-01" }))).toBe(false);
  });

  it("writes the Segment DSL: flat filters, values for a list, includeEmpty only on an exclusion", () => {
    const segment = segmentFromRows(
      [
        row({ key: "sys:office", op: "in", values: ["o-vil", "o-war"] }),
        row({ key: "sys:office", op: "neq", value: "o-war" }),
        row({ key: "sys:hire_date", op: "between", value: "2026-01-01", valueTo: "2026-06-30" }),
        row({ key: "sys:hire_date", op: "eq" }),
      ],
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
    expect(segmentFromRows([row({})], null)).toBeNull();
    const segment: Segment = { filters: [{ field: "sys:office", op: "eq", value: "o-vil" }], excludeUserIds: [] };
    expect(segmentFromRows(rowsFromSegment(segment), segment)).toEqual(segment);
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
    expect(treeFromSegment(deep).exact).toBe(false);
    expect(rowsFromSegment(deep).map((r) => r.value)).toEqual(["a", "b", "c"]);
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
    expect(toTree([leaf("days", "gt", "10"), leaf("leaveType", "eq", "Vacation"), leaf("days", "lt", "")])).toEqual({
      kind: "ALL",
      children: [
        { kind: "MATCH", field: "days", op: "gt", value: "10" },
        { kind: "MATCH", field: "leaveType", op: "eq", value: "Vacation" },
      ],
    });
    expect(toTree([leaf("days", "gt", "")])).toBeNull();
  });

  it("reads a stored tree back as its comparisons, a NOT over one comparison as its opposite, and says when OR was in it", () => {
    const tree: EventCondition = {
      kind: "ANY",
      children: [
        { kind: "NOT", children: [{ kind: "MATCH", field: "days", op: "gt", value: "5" }] },
        { kind: "MATCH", field: "leaveType", op: "eq", value: "Sick" },
      ],
    };
    expect(fromTree(tree).map((l) => `${l.field} ${l.op} ${l.value}`)).toEqual(["days lte 5", "leaveType eq Sick"]);
    expect(isFlatAnd(tree)).toBe(false);
    expect(isFlatAnd({ kind: "ALL", children: [{ kind: "MATCH", field: "days", op: "gt", value: "5" }] })).toBe(true);
    expect(isFlatAnd(null)).toBe(true);
    expect(comparisons(tree).map((l) => `${l.field} ${l.op} ${l.value}`)).toEqual(["days lte 5", "leaveType eq Sick"]);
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
