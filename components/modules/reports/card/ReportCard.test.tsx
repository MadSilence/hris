import { fireEvent, render, screen } from "@testing-library/react";
import { headcountByDepartment, headcountToday } from "@/test/fixtures/reportResults";
import { buildChart } from "../charts";
import { ReportCard } from "./ReportCard";
import { menuItemCount } from "./ReportCardMenu";
import { audienceOf } from "./cardSharing";

const chart = (result = headcountByDepartment()) => ({ state: "chart" as const, chart: buildChart({}, result) });

describe("ReportCard", () => {
  it("shows the name, its line and Live for live numbers", () => {
    render(<ReportCard title="Headcount by department" line="Today" body={chart()} />);
    expect(screen.getByText("Headcount by department")).toBeInTheDocument();
    expect(screen.getByText("Today")).toBeInTheDocument();
    expect(screen.getByText("Live")).toBeInTheDocument();
  });

  it("shows the day for numbers as of a date instead of Live", () => {
    render(<ReportCard title="Headcount" line="On 1 Dec 2026" asOf="2026-12-01" body={chart(headcountToday())} />);
    expect(screen.queryByText("Live")).not.toBeInTheDocument();
  });

  it("draws a hidden small group as hidden, never as a zero", () => {
    const { container } = render(<ReportCard title="By department" line="Today" body={chart()} />);
    expect(container.querySelector("[data-chart='BARS']")).not.toBeNull();
    expect(screen.getAllByText("Team 4").length).toBeGreaterThan(0);
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });

  it("says why there is nothing to show, with the way to fill it in when the reader may go there", () => {
    render(
      <ReportCard
        title="Hours by team"
        line="Last 30 days"
        body={{
          state: "noData",
          reason: "Nobody has logged hours in this period.",
          scene: "attendance-s",
          action: { label: "Open Attendance", href: "/attendance" },
        }}
      />,
    );
    expect(screen.getByText("Nothing to show yet")).toBeInTheDocument();
    expect(screen.getByText("Nobody has logged hours in this period.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open Attendance" })).toHaveAttribute("href", "/attendance");
  });

  it("offers no button when nothing was missing — nobody left is an answer", () => {
    render(
      <ReportCard
        title="Leavers"
        line="Last 12 months"
        body={{ state: "noData", reason: "Nobody left in this period.", scene: "offboarding" }}
      />,
    );
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("fails alone and tries again", () => {
    const onRetry = jest.fn();
    render(<ReportCard title="Turnover" line="Last 12 months" body={{ state: "failed", onRetry }} />);
    expect(screen.getByText("We couldn’t load this report")).toBeInTheDocument();
    expect(screen.getByText("The other reports are fine.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows its skeleton at once while loading, the title as soon as it is known", () => {
    const { container, rerender } = render(<ReportCard title="" line="Today" body={{ state: "loading" }} />);
    expect(container.querySelectorAll("[data-slot='skeleton']").length).toBeGreaterThan(5);
    rerender(<ReportCard title="Headcount" line="Today" body={{ state: "loading" }} />);
    expect(screen.getByText("Headcount")).toBeInTheDocument();
    expect(container.querySelectorAll("[data-slot='skeleton']")).toHaveLength(10);
  });

  it("marks a pinned report and has a bottom line only when shared", () => {
    const { container, rerender } = render(<ReportCard title="Headcount" line="Today" pinned body={chart()} />);
    expect(screen.getByRole("img", { name: "Pinned" })).toBeInTheDocument();
    expect(container.querySelector("[data-slot='report-card-sharing']")).toBeNull();
    rerender(
      <ReportCard
        title="Headcount"
        line="Today"
        body={chart()}
        sharing={{ audience: audienceOf([{ granteeType: "TEAM", granteeName: "People team" }]), names: [] }}
      />,
    );
    expect(screen.getByText("Shared with People team")).toBeInTheDocument();
  });

  it("opens the report on a click anywhere on it", () => {
    const onOpen = jest.fn();
    render(<ReportCard title="Headcount" line="Today" body={chart()} onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("link", { name: "Open Headcount" }));
    expect(onOpen).toHaveBeenCalled();
  });
});

describe("the card's menu", () => {
  it("is never a menu of one item", () => {
    expect(menuItemCount({ pinned: false, onPin: jest.fn() })).toBe(1);
    expect(menuItemCount({ pinned: false, onPin: jest.fn(), download: { CSV: jest.fn() } })).toBe(2);
  });
});

describe("who sees a report", () => {
  it("names one, counts several of a kind and mixes teams and people into one count", () => {
    expect(audienceOf([])).toEqual({ kind: "ONLY_YOU" });
    expect(audienceOf([{ granteeType: "PERSON", granteeName: "Ann" }, { granteeType: "PERSON", granteeName: "Bo" }])).toEqual({ kind: "PEOPLE", count: 2 });
    expect(audienceOf([{ granteeType: "TEAM", granteeName: "A" }, { granteeType: "PERSON", granteeName: "Bo" }])).toEqual({ kind: "MIXED", count: 2 });
  });
});
