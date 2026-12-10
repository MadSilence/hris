import { firstReportSize, isSavedReportId, reportIdOf, reportWidgetId, reportWidgetSizes, storedReportWidgets } from "./reportWidgets";

describe("a report on Home", () => {
  it("is named by its report, ready or saved", () => {
    expect(reportWidgetId("headcount-by-department")).toBe("report-headcount-by-department");
    expect(reportIdOf("report-0b6c3f9e-8f0a-4c43-9a55-3c1d0f3e2a11")).toBe("0b6c3f9e-8f0a-4c43-9a55-3c1d0f3e2a11");
    expect(reportIdOf("my-time-off")).toBeNull();
    expect(reportIdOf("report-")).toBeNull();
    expect(isSavedReportId("0b6c3f9e-8f0a-4c43-9a55-3c1d0f3e2a11")).toBe(true);
    expect(isSavedReportId("headcount-by-department")).toBe(false);
  });

  it("has the sizes its chart has", () => {
    expect(reportWidgetSizes("NUMBER", false)).toEqual(["S", "M", "L"]);
    expect(reportWidgetSizes("MULTI_LINE", false)).toEqual(["M", "L"]);
    expect(reportWidgetSizes("STACKED_BARS", false)).toEqual(["M", "L"]);
    expect(reportWidgetSizes("HEAT_MAP", false)).toEqual(["L"]);
    expect(reportWidgetSizes("TABLE", false)).toEqual(["M", "L"]);
    expect(reportWidgetSizes("TABLE", true)).toEqual(["S", "M", "L"]);
    expect(firstReportSize(["S", "M", "L"])).toBe("M");
    expect(firstReportSize(["L"])).toBe("L");
  });

  it("reads several from the saved arrangement, without the ones taken off", () => {
    expect(
      storedReportWidgets([
        { id: "report-a", hidden: false, size: "L" },
        { id: "report-b", hidden: true, size: "M" },
        { id: "my-tasks", hidden: false, size: "M" },
        { id: "report-c", hidden: false, size: null },
      ]),
    ).toEqual([
      { reportId: "a", size: "L" },
      { reportId: "c", size: "M" },
    ]);
  });
});
