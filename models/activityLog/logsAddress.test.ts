import { resetDisplayPreferences, setDisplayPreferences } from "@/lib/date";
import { byReadersDays, logsFiltersIn, logsHref } from "./logsAddress";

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

describe("the days of the filter", () => {
  afterEach(() => resetDisplayPreferences());

  it("are the reader's, whatever the company's zone is", () => {
    setDisplayPreferences({ timeZone: "Pacific/Auckland", companyTimeZone: "Europe/Warsaw" });
    expect(byReadersDays({ from: "2026-12-05T00:00:00", to: "2026-12-05T23:59:59", module: "PEOPLE" })).toEqual({
      from: "2026-12-04T11:00:00.000Z",
      to: "2026-12-05T10:59:59.000Z",
      module: "PEOPLE",
    });
    expect(byReadersDays({ search: "desk" })).toEqual({ search: "desk" });
  });
});
