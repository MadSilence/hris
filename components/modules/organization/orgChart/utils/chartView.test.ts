import { chartTeamHref, chartViewHref, parseChartView } from "./chartView";
import { unitPeopleHref } from "@/lib/navigation/peopleTableHref";
import {
  decodeTableState,
  encodeTableState,
} from "@/components/modules/organization/components/PeopleViews/utils/tableUrlState";

describe("the chart's view in the address", () => {
  it("reads the departments view and falls back to people for anything else", () => {
    expect(parseChartView("departments")).toBe("departments");
    expect(parseChartView("teams")).toBe("people");
    expect(parseChartView(null)).toBe("people");
    expect(parseChartView("people")).toBe("people");
    expect(parseChartView("offices")).toBe("people");
    expect(parseChartView("Departments")).toBe("people");
  });

  it("writes a unit view and keeps the picked person", () => {
    const params = new URLSearchParams("person=u-1");
    expect(chartViewHref("/organization/chart", params, "departments")).toBe("/organization/chart?person=u-1&view=departments");
  });

  it("leaves the parameter out for people, so the plain address is the people view", () => {
    expect(chartViewHref("/organization/chart", new URLSearchParams("view=departments"), "people")).toBe("/organization/chart");
    expect(chartViewHref("/organization/chart", new URLSearchParams("view=departments&person=u-1"), "people")).toBe(
      "/organization/chart?person=u-1",
    );
  });

  it("lights a team and puts it out again, the rest of the address kept", () => {
    const lit = chartTeamHref("/organization/chart", new URLSearchParams("person=u-1"), "t-1");
    expect(lit).toBe("/organization/chart?person=u-1&team=t-1");
    expect(chartTeamHref("/organization/chart", new URLSearchParams("team=t-1"), null)).toBe("/organization/chart");
  });

  it("round-trips: what it writes, it reads back", () => {
    for (const view of ["people", "departments"] as const) {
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

  it("opens People on the team itself: nothing sits inside a team", () => {
    const href = unitPeopleHref("sys:team", "t-1");
    expect(decodeTableState(new URLSearchParams(href.slice(href.indexOf("?") + 1))).filters).toEqual([
      { field: "sys:team", op: "in", values: ["t-1"] },
      { field: "sys:status", op: "eq", value: "ACTIVE" },
    ]);
  });
});
