import { render } from "@testing-library/react";
import { Checkbox } from "@/components/desact/checkbox";
import { TableBody, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { CHECKBOX_COLUMN, DataTable, NAME_COLUMN_MIN } from "./DataTable";

// Pins the checkbox column at Desact's 40: at 32 the least width came 8 short and the sticky Name sat under the checkbox.
describe("DataTable", () => {
  const table = (checkbox: boolean) =>
    render(
      <DataTable checkbox={checkbox} fixedWidths={[144, 184, 120]}>
        <TableHeader>
          <TableRow>
            {checkbox && (
              <TableHead>
                <Checkbox aria-label="Select all" />
              </TableHead>
            )}
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody />
      </DataTable>,
    ).container;

  it("counts the checkbox column at the width Desact draws it", () => {
    const head = table(true).querySelector("th");
    expect(head?.className).toContain(`[&:has([role=checkbox])]:w-10`);
    expect(CHECKBOX_COLUMN).toBe(40);
  });

  it("holds Name at 240 beside a checkbox, and puts the sticky Name right after it", () => {
    const frame = table(true).querySelector<HTMLElement>("[data-slot=table-container]");
    expect(frame?.querySelector("table")?.style.minWidth).toBe(`${40 + 144 + 184 + 120 + NAME_COLUMN_MIN}px`);
    expect(frame?.style.getPropertyValue("--data-table-check")).toBe("40px");
  });

  it("has no checkbox width without one", () => {
    const frame = table(false).querySelector<HTMLElement>("[data-slot=table-container]");
    expect(frame?.querySelector("table")?.style.minWidth).toBe(`${144 + 184 + 120 + NAME_COLUMN_MIN}px`);
    expect(frame?.style.getPropertyValue("--data-table-check")).toBe("0px");
  });
});
