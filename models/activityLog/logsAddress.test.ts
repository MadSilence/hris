import { logsFiltersIn, logsHref } from "./logsAddress";

describe("the Logs page's address", () => {
  it("carries the filters there and back, and nothing empty", () => {
    const filters = { from: "2026-12-01T00:00:00", module: "PEOPLE", targetUserId: "u1", search: "a & b" };
    const href = logsHref({ ...filters, action: "" });
    expect(href.startsWith("/settings/admin/logs?")).toBe(true);
    expect(logsFiltersIn(new URLSearchParams(href.split("?")[1]))).toEqual(filters);
    expect(logsHref({})).toBe("/settings/admin/logs");
  });

  it("ignores what is not a filter", () => {
    expect(logsFiltersIn(new URLSearchParams("tab=x&verb=CREATED"))).toEqual({ verb: "CREATED" });
    expect(logsFiltersIn(null)).toEqual({});
  });
});
