import * as React from "react";
import { render, screen } from "@testing-library/react";
import { PublicReportPage } from "./PublicReportPage";
import type { ReportPublicDTO, ReportResult } from "@/api/modules/reports/dto";
import { partialMock } from "@/test/types";

// The charts are the report window's own; here only what the page puts around them is under test.
jest.mock("@/components/modules/reports/charts", () => ({
  buildChart: () => ({ kind: "BARS" }),
  tableOf: () => ({ columns: [], rows: [], total: 0 }),
  ReportChart: () => <div data-test="chart" />,
  ReportTable: () => <div data-test="table" />,
}));

const brand = { companyName: "Acme", logoUrl: null };

const live: ReportPublicDTO = {
  state: "LIVE",
  title: "Headcount by department",
  asOf: "2026-12-10",
  publishedAt: "2026-12-10T09:00:00",
  expiresAt: "2027-01-08T09:00:00",
  result: partialMock<ReportResult>({ shape: "AGGREGATE", columns: [], rows: [] }),
};

describe("A report's public page", () => {
  it("shows the snapshot in the company's shell: its name, the date of the numbers, how long the link works", () => {
    render(<PublicReportPage report={live} brand={brand} />);
    expect(screen.getAllByText("Acme").length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: "Headcount by department" })).toBeInTheDocument();
    expect(screen.getByText("Numbers as of 10 Dec 2026")).toBeInTheDocument();
    expect(screen.getByText("Link works until 8 Jan 2027")).toBeInTheDocument();
    expect(screen.getByTestId("chart")).toBeInTheDocument();
    expect(screen.getByTestId("table")).toBeInTheDocument();
    expect(screen.getByText("Groups of fewer than 5 people are not shown.")).toBeInTheDocument();
    expect(screen.getByText("Made with")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "noddo" })).toBeInTheDocument();
  });

  it("says when the link has expired", () => {
    render(<PublicReportPage report={{ ...live, state: "EXPIRED", result: null }} brand={brand} />);
    expect(screen.getByRole("heading", { name: "This link has expired" })).toBeInTheDocument();
    expect(screen.getByText("Ask the person who sent it for a new link.")).toBeInTheDocument();
  });

  it.each([
    ["turned off", { ...live, state: "REVOKED" as const, result: null }],
    ["never there", { ...live, state: "NOT_FOUND" as const, result: null }],
    ["unreadable", null],
  ])("has one page for a link %s", (_case, report) => {
    render(<PublicReportPage report={report} brand={brand} />);
    expect(screen.getByRole("heading", { name: "This link doesn’t work" })).toBeInTheDocument();
    expect(screen.queryByTestId("chart")).not.toBeInTheDocument();
  });
});
