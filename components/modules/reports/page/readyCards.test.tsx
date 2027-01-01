import { render, screen } from "@testing-library/react";
import type { ReportResult } from "@/api/modules/reports/dto";
import type { ReadyReport } from "../ready";
import { ReadyReportCard } from "./readyCards";

let run: { data?: ReportResult } = {};

jest.mock("@/components/auth", () => ({ useAccess: () => ({ access: null }) }));
jest.mock("@/components/modules/userSettings/actions", () => ({ updateUserSettingsAction: jest.fn() }));
jest.mock("../components/ReportShare", () => ({ ReportShareDialog: () => null }));
jest.mock("../window", () => ({ useReportWindow: () => null }));
jest.mock("@/components/hooks/useInView", () => ({ useInView: () => ({ ref: () => undefined, seen: true }) }));
jest.mock("../hooks", () => ({
  downloadReportExport: jest.fn(),
  useCopyReadyReport: () => ({ mutate: jest.fn() }),
  useReportRun: () => ({ data: run.data, isLoading: false, error: null, refetch: jest.fn() }),
}));
jest.mock("./ReportCardContainer", () => ({
  ReportCardContainer: ({ finding }: { finding?: string | null }) => <p>{finding ?? "the period alone"}</p>,
}));

const report: ReadyReport = {
  key: "report.headcount-by-office",
  name: "Headcount by office",
  description: "How many people work in each office.",
  category: "PEOPLE",
  order: 6,
  definition: { dataset: "PEOPLE", shape: "AGGREGATE", groupBy: [{ field: "sys:office" }], measures: [{ id: "headcount" }] },
  noData: false,
  fillAt: null,
};

const offices = (vilnius: number, london: number): ReportResult => ({
  shape: "AGGREGATE",
  columns: [
    { key: "sys:office", label: "Office", kind: "DIMENSION" },
    { key: "headcount", label: "People", kind: "MEASURE", additive: true },
  ],
  rows: [
    { dimensions: [{ value: "v", label: "Vilnius" }], values: { headcount: vilnius } },
    { dimensions: [{ value: "l", label: "London" }], values: { headcount: london } },
  ],
  totals: { values: { headcount: vilnius + london } },
});

describe("a ready report's card", () => {
  it("says what the numbers show under the name", () => {
    run = { data: offices(30, 10) };
    render(<ReadyReportCard report={report} />);
    expect(screen.getByText("The biggest group is Vilnius, 75% of people")).toBeInTheDocument();
  });

  it("keeps its line when there is nothing to say, or nothing counted yet", () => {
    run = { data: offices(20, 20) };
    const { unmount } = render(<ReadyReportCard report={report} />);
    expect(screen.getByText("the period alone")).toBeInTheDocument();
    unmount();
    run = {};
    render(<ReadyReportCard report={report} />);
    expect(screen.getByText("the period alone")).toBeInTheDocument();
  });
});
