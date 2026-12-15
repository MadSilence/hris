import { chartViewHref, parseChartView, unitPeopleHref } from "./chartView";
import {
  decodeTableState,
  encodeTableState,
} from "@/components/modules/organization/components/PeopleViews/utils/tableUrlState";

describe("the chart's view in the address", () => {
  it("reads the two unit views and falls back to people for anything else", () => {
    expect(parseChartView("departments")).toBe("departments");
    expect(parseChartView("teams")).toBe("teams");
    expect(parseChartView(null)).toBe("people");
    expect(parseChartView("people")).toBe("people");
    expect(parseChartView("offices")).toBe("people");
    expect(parseChartView("Departments")).toBe("people");
  });

  it("writes a unit view and keeps the picked person", () => {
    const params = new URLSearchParams("person=u-1");
    expect(chartViewHref("/organization/chart", params, "teams")).toBe("/organization/chart?person=u-1&view=teams");
  });

  it("leaves the parameter out for people, so the plain address is the people view", () => {
    expect(chartViewHref("/organization/chart", new URLSearchParams("view=teams"), "people")).toBe("/organization/chart");
    expect(chartViewHref("/organization/chart", new URLSearchParams("view=teams&person=u-1"), "people")).toBe(
      "/organization/chart?person=u-1",
    );
  });

  it("round-trips: what it writes, it reads back", () => {
    for (const view of ["people", "departments", "teams"] as const) {
      const href = chartViewHref("/organization/chart", new URLSearchParams(), view);
      const query = href.includes("?") ? href.slice(href.indexOf("?") + 1) : "";
      expect(parseChartView(new URLSearchParams(query).get("view"))).toBe(view);
    }
  });
});

describe("See all on a unit card", () => {
  it("opens People on the unit, the units under it and Active, in a link People reads back unchanged", () => {
    const href = unitPeopleHref("sys:department", "d-1");
    const params = new URLSearchParams(href.slice(href.indexOf("?") + 1));
    const filters = [
      { field: "sys:department", op: "in_subtree", values: ["d-1"] },
      { field: "sys:status", op: "eq", value: "ACTIVE" },
    ];

    expect(decodeTableState(params).filters).toEqual(filters);
    const again = encodeTableState(
      { columns: ["sys:first_name"], filters: decodeTableState(params).filters, sort: null, q: "", drafts: false },
      { columns: ["sys:first_name"], sort: null },
    );
    expect(decodeTableState(new URLSearchParams(again)).filters).toEqual(filters);
  });

  it("does the same for a team", () => {
    const href = unitPeopleHref("sys:team", "t-1");
    expect(decodeTableState(new URLSearchParams(href.slice(href.indexOf("?") + 1))).filters).toEqual([
      { field: "sys:team", op: "in_subtree", values: ["t-1"] },
      { field: "sys:status", op: "eq", value: "ACTIVE" },
    ]);
  });
});
