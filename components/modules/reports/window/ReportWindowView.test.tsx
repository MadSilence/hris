import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { headcountByDepartment, peopleTable } from "@/test/fixtures/reportResults";
import { buildChart } from "../charts";
import { ReportWindowDialog, ReportWindowView, type ReportWindowViewProps, type WindowBody } from "./ReportWindowView";

const chartBody = (result = headcountByDepartment()): WindowBody => ({
  state: "chart",
  chart: buildChart({}, result, "window"),
  result,
});

const renderWindow = (props: Partial<ReportWindowViewProps> = {}) =>
  render(
    <ReportWindowDialog open onOpenChange={() => undefined}>
      <ReportWindowView
        title="Headcount by department"
        line="A third of us are engineers · today"
        body={chartBody()}
        measure={{ id: "headcount", name: "Headcount" }}
        onClose={() => undefined}
        {...props}
      />
    </ReportWindowDialog>,
  );

describe("ReportWindow", () => {
  it("shows the name, Live, the line, the chart and its numbers, and the footer", () => {
    renderWindow();
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Headcount by department")).toBeInTheDocument();
    expect(within(dialog).getByText("Live")).toBeInTheDocument();
    expect(within(dialog).getByText("A third of us are engineers · today")).toBeInTheDocument();
    expect(dialog.querySelector("[data-chart='BARS']")).not.toBeNull();
    expect(dialog.querySelector("[data-slot='report-window-table']")).not.toBeNull();
    expect(within(dialog).getByText("You see the people you have access to.")).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "How it is counted" })).toBeInTheDocument();
  });

  it("opens the people behind a number from the table, and keeps a hidden small group out of reach", () => {
    const onDrill = jest.fn();
    renderWindow({ onDrill });
    const table = screen.getByRole("dialog").querySelector("[data-slot='report-window-table']") as HTMLElement;
    fireEvent.click(within(table).getByRole("button", { name: "40" }));
    expect(onDrill).toHaveBeenCalledWith({ key: ["Team 1"], group: "Team 1", count: null });
    // Team 4 is under five: its figure is a dash, not a link.
    const hidden = within(table).getByText("Team 4").closest("tr") as HTMLElement;
    expect(within(hidden).queryByRole("button")).not.toBeInTheDocument();
    expect(within(hidden).getAllByText("—").length).toBeGreaterThan(0);
  });

  it("writes a share the report carries as a share, once, in whole per cents", () => {
    const base = headcountByDepartment();
    const result = {
      ...base,
      columns: [...base.columns, { key: "share", label: "Share", kind: "MEASURE" as const, type: "NUMBER", percent: true }],
      rows: base.rows.map((r) => ({ ...r, values: { ...r.values, share: 33.3 } })),
    };
    renderWindow({ body: chartBody(result) });
    const table = screen.getByRole("dialog").querySelector("[data-slot='report-window-table']") as HTMLElement;
    expect(within(table).getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
      "Department",
      "People",
      "Share",
    ]);
    expect(within(table).getAllByText("33%").length).toBeGreaterThan(0);
  });

  it("names noddo's own measure from the catalogue, whatever label the server sent", () => {
    const base = headcountByDepartment();
    const result = { ...base, columns: base.columns.map((c) => (c.key === "headcount" ? { ...c, label: "Headcount (server)" } : c)) };
    renderWindow({ body: chartBody(result) });
    const table = screen.getByRole("dialog").querySelector("[data-slot='report-window-table']") as HTMLElement;
    const headers = within(table).getAllByRole("columnheader").map((h) => h.textContent);
    expect(headers).toContain("People");
    expect(headers).not.toContain("Headcount (server)");
  });

  it("pins the total of a long table at the bottom", () => {
    renderWindow();
    const total = screen.getByRole("dialog").querySelector("[data-slot='report-total']") as HTMLElement;
    expect(within(total).getByText("Total · 4 groups")).toBeInTheDocument();
    expect(within(total).getByText("120")).toBeInTheDocument();
    // Outside the scrolling body: it never floats over the table's last rows.
    expect(total.closest("[data-slot='report-window-table']")).toBeNull();
    expect(total.closest(".overflow-y-auto")).toBeNull();
  });

  it("explains how the measure is counted when pointed at", () => {
    renderWindow();
    fireEvent.mouseEnter(screen.getByRole("button", { name: "How it is counted" }));
    expect(screen.getByText("How many people work here on that day.")).toBeInTheDocument();
    expect(screen.getByText("Counted the same way in every report.")).toBeInTheDocument();
  });

  it("has no How it is counted on a list of people", () => {
    renderWindow({ body: chartBody(peopleTable()) });
    expect(screen.queryByRole("button", { name: "How it is counted" })).not.toBeInTheDocument();
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
  });

  it("waits two seconds before drawing skeletons while it loads", () => {
    jest.useFakeTimers();
    renderWindow({ body: { state: "loading" } });
    expect(screen.getByText("Headcount by department")).toBeInTheDocument();
    expect(document.querySelectorAll("[data-slot='skeleton']").length).toBe(0);
    act(() => {
      jest.advanceTimersByTime(2100);
    });
    expect(document.querySelectorAll("[data-slot='skeleton']").length).toBeGreaterThan(0);
    jest.useRealTimers();
  });

  it("fails in its body, keeps the header and offers to try again", () => {
    const onRetry = jest.fn();
    renderWindow({ body: { state: "error", error: new Error("x"), onRetry } });
    expect(screen.getByText("We couldn’t load this report")).toBeInTheDocument();
    expect(screen.getByText("Headcount by department")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "How it is counted" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("says there is nothing yet, with the way to fill it in", () => {
    renderWindow({
      body: { state: "noData", reason: "Nobody has logged hours in this period.", scene: "attendance-s", action: { label: "Open Attendance", href: "/attendance" } },
    });
    expect(screen.getByText("Nothing to show yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open Attendance" })).toHaveAttribute("href", "/attendance");
  });

  it("says nobody matches a changed view, and resets it", () => {
    const onReset = jest.fn();
    renderWindow({ body: { state: "nobody", onReset } });
    expect(screen.getByText("Nobody matches this view")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(onReset).toHaveBeenCalled();
  });

  it("says a report is too big to count, with Edit report only where it can be edited", () => {
    const onEdit = jest.fn();
    const { unmount } = renderWindow({ body: { state: "tooBig", onEdit } });
    expect(screen.getByText("This report is too big to count")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit report" }));
    expect(onEdit).toHaveBeenCalled();
    unmount();
    renderWindow({ body: { state: "tooBig" } });
    expect(screen.queryByRole("button", { name: "Edit report" })).not.toBeInTheDocument();
  });

  it("says a report's field was deleted, and who can put it right", () => {
    const onEdit = jest.fn();
    const { unmount } = renderWindow({ body: { state: "goneField", onEdit } });
    expect(screen.getByText("This report uses a deleted field")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit report" }));
    expect(onEdit).toHaveBeenCalled();
    unmount();
    renderWindow({ body: { state: "goneField" } });
    expect(screen.getByText(/^Its owner can/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it("shows a report shared to view with who shared it and Save a copy in place of Edit", () => {
    const onSaveCopy = jest.fn();
    renderWindow({ viewOnly: { sharedBy: "Anna Lee", onSaveCopy }, onEdit: jest.fn() });
    expect(screen.getByText("Shared by Anna Lee · You can view")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save a copy" }));
    expect(onSaveCopy).toHaveBeenCalled();
  });

  it("keeps the quick changes hidden at rest and out while the view is changed", () => {
    const { unmount } = renderWindow({ quick: <button type="button">Split by department</button> });
    const quick = document.querySelector("[data-slot='report-quick']");
    expect(quick?.closest("[data-slot='report-window-header']")).not.toBeNull();
    expect(quick).toHaveClass("hidden", "group-hover/header:block", "group-has-[:focus-visible]/header:block", "pointer-coarse:block");
    // The window focuses Edit as it opens; any focus would bring the chips out before anyone points at the header.
    expect(quick).not.toHaveClass("group-focus-within/header:block");
    unmount();
    renderWindow({ quick: <button type="button">Split by department</button>, quickPinned: true });
    expect(document.querySelector("[data-slot='report-quick']")).not.toHaveClass("hidden");
  });

  it("writes the people's part and days late in the table: one row per person", () => {
    const result = {
      shape: "AGGREGATE" as const,
      columns: [
        { key: "lifecycle:doer", label: "Who does it", kind: "DIMENSION" as const, type: "REF" },
        { key: "overdue_tasks", label: "Overdue tasks", kind: "MEASURE" as const, type: "NUMBER" },
        { key: "max_days_overdue", label: "Oldest overdue, days", kind: "MEASURE" as const, type: "NUMBER" },
      ],
      rows: [
        { key: ["u1"], dimensions: [{ value: "u1", label: "John Lee", detail: ["LINE_MANAGER"] }], values: { overdue_tasks: 8, max_days_overdue: 12 }, people: 3 },
        { key: ["u2"], dimensions: [{ value: "u2", label: "Mia Clark", detail: ["ONBOARDING_MANAGER"] }], values: { overdue_tasks: 6, max_days_overdue: 1 }, people: 2 },
      ],
      totals: { values: { overdue_tasks: 14, max_days_overdue: 12 }, people: 5 },
    };
    renderWindow({ body: chartBody(result) });
    const table = document.querySelector("[data-slot='report-window-table']") as HTMLElement;
    expect(within(table).getByText("Who does it")).toBeInTheDocument();
    expect(within(table).getByText("Oldest")).toBeInTheDocument();
    expect(within(table).getByText("· Manager")).toHaveClass("text-secondary");
    expect(within(table).getByText("12 days")).toBeInTheDocument();
    expect(within(table).getByText("1 day")).toBeInTheDocument();
    expect(within(table).queryByText("Share")).not.toBeInTheDocument();
  });

  it("writes the engine's lines under the header", () => {
    renderWindow({
      notes: [
        { kind: "NARROWED", field: "Salary", count: 12 },
        { kind: "LEFT_OUT", field: "Gender" },
      ],
    });
    expect(screen.getByText("Narrowed to the 12 people whose Salary you can see.")).toBeInTheDocument();
    expect(screen.getByText("Gender is left out. You don’t have access to it.")).toBeInTheDocument();
  });

  it("shows the people behind a number in place of the report", () => {
    renderWindow({ people: <p>the people</p> });
    expect(screen.getByText("the people")).toBeInTheDocument();
    expect(screen.getByRole("dialog").querySelector("[data-slot='report-window-table']")).toBeNull();
  });

  it("closes from its × button", () => {
    const onClose = jest.fn();
    renderWindow({ onClose });
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });
});
