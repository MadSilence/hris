import { headWidthKey } from "@/components/ui/FittedColumns";
import { columnTrack, gridMinWidth, gridTemplate } from "./peopleColumns";

describe("peopleColumns", () => {
  it("never takes Name under 240", () => {
    expect(columnTrack("sys:first_name").min).toBe(240);
  });

  it("never takes a column under its whole title", () => {
    const widths = new Map([[headWidthKey("attr:x"), 172], ["attr:x", 90]]);
    expect(columnTrack("attr:x", widths).min).toBe(172);
    expect(columnTrack("attr:x").min).toBe(100);
  });

  it("never cuts a date", () => {
    const widths = new Map([["sys:hire_date", 131], [headWidthKey("sys:hire_date"), 96]]);
    expect(columnTrack("sys:hire_date", widths).min).toBe(131);
  });

  it("scrolls sideways under the sum of the least widths", () => {
    const widths = new Map([[headWidthKey("sys:job"), 160]]);
    expect(gridMinWidth(["sys:first_name", "sys:job"], true, widths)).toBe(40 + 240 + 160);
  });

  it("keeps no place for the checkbox where nobody can be picked", () => {
    const ids = ["sys:first_name", "sys:job"];
    expect(gridTemplate(ids, true)).toBe(`40px ${gridTemplate(ids, false)}`);
    expect(gridMinWidth(ids, false)).toBe(gridMinWidth(ids, true) - 40);
  });
});
