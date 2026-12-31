import { fireEvent, render, screen } from "@testing-library/react";
import type { ReportSummaryDTO } from "@/api/modules/reports/dto";
import { savedReportsOf, SavedReportsTab } from "./SavedReportsTab";

// Saving a pin is a server action; these views never save one.
jest.mock("@/components/modules/userSettings/actions", () => ({ updateUserSettingsAction: jest.fn() }));
jest.mock("./readyCards", () => ({
  SavedReportCard: ({ id, deletable }: { id: string; deletable?: boolean }) => (
    <div data-test="card" data-deletable={deletable ? "yes" : "no"}>
      {id}
    </div>
  ),
}));

const summary = (id: string, level: ReportSummaryDTO["level"], name: string, updatedAt: string): ReportSummaryDTO => ({
  id,
  name,
  level,
  updatedAt,
});

const reports = [
  summary("a", "OWNER", "Headcount by office", "2026-12-01T10:00:00Z"),
  summary("b", "VIEW", "Board pack", "2026-12-05T10:00:00Z"),
  summary("c", "OWNER", "Hires this year", "2026-12-08T10:00:00Z"),
  summary("d", "EDIT", "Turnover by team", "2026-11-01T10:00:00Z"),
];

const renderTab = (tab: "mine" | "shared", list: ReportSummaryDTO[] | undefined, extra: { query?: string; onNewReport?: () => void } = {}) =>
  render(
    <SavedReportsTab
      tab={tab}
      reports={list}
      isLoading={false}
      error={null}
      query={extra.query ?? ""}
      onClearSearch={() => undefined}
      onNewReport={extra.onNewReport}
    />,
  );

describe("Mine and Shared with me", () => {
  it("puts the reader's own reports in Mine and the rest in Shared with me, newest change first", () => {
    expect(savedReportsOf(reports, "mine", "").map((r) => r.id)).toEqual(["c", "a"]);
    expect(savedReportsOf(reports, "shared", "").map((r) => r.id)).toEqual(["b", "d"]);
    expect(savedReportsOf(reports, "mine", "office").map((r) => r.id)).toEqual(["a"]);
  });

  it("lists Mine as cards that may be deleted, and Shared with me as cards that may not", () => {
    const { unmount } = renderTab("mine", reports);
    expect(screen.getAllByTestId("card").map((c) => [c.textContent, c.dataset.deletable])).toEqual([
      ["c", "yes"],
      ["a", "yes"],
    ]);
    unmount();
    renderTab("shared", reports);
    expect(screen.getAllByTestId("card").map((c) => c.dataset.deletable)).toEqual(["no", "no"]);
  });

  it("invites a copy when the reader has no reports of their own, and a new one once reports can be made", () => {
    const { unmount } = renderTab("mine", [reports[1]]);
    expect(screen.getByText("No reports of your own yet")).toBeInTheDocument();
    expect(screen.getByText("Save a copy of any report.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "New report" })).not.toBeInTheDocument();
    unmount();
    const onNewReport = jest.fn();
    renderTab("mine", [], { onNewReport });
    fireEvent.click(screen.getByRole("button", { name: "New report" }));
    expect(onNewReport).toHaveBeenCalled();
  });

  it("only says where shared reports will appear, with no button", () => {
    renderTab("shared", [reports[0]]);
    expect(screen.getByText("Nothing shared with you yet")).toBeInTheDocument();
    expect(screen.getByText("Reports shared with you show up here.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("tells a search that found nothing apart from an empty tab", () => {
    renderTab("mine", reports, { query: "payroll" });
    expect(screen.getByText("No reports match “payroll”")).toBeInTheDocument();
    expect(screen.queryByText("No reports of your own yet")).not.toBeInTheDocument();
  });
});
