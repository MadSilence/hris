import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReportOverviewDTO } from "@/api/modules/reports/dto";
import { partialMock } from "@/test/types";
import { useChooseOverviewNumbers, useReportOverview } from "../hooks";
import { useReportWindow } from "../window";
import { ReportNumbers } from "./ReportNumbers";

jest.mock("../hooks", () => ({ useReportOverview: jest.fn(), useChooseOverviewNumbers: jest.fn() }));
jest.mock("../window", () => ({ useReportWindow: jest.fn() }));

const overview: ReportOverviewDTO = {
  choice: ["HEADCOUNT", "HIRES_AND_LEAVERS", "PEOPLE_AWAY_TODAY", "ABSENCE_RATE"],
  offered: ["HEADCOUNT", "HIRES_AND_LEAVERS", "TURNOVER", "ABSENCE_RATE", "PEOPLE_AWAY_TODAY", "AVERAGE_TENURE"],
  numbers: [
    { id: "HEADCOUNT", values: { headcount: 248 }, previous: { headcount: 226 }, report: "report.headcount-by-month" },
    { id: "HIRES_AND_LEAVERS", values: { hires: 14, leavers: 8 }, previous: { hires: 11, leavers: 10 } },
    { id: "PEOPLE_AWAY_TODAY", values: { people_away: 7 }, previous: null },
    { id: "ABSENCE_RATE", unavailable: "NO_ACCESS" },
  ],
  countedOn: "2026-12-10",
};

const mutate = jest.fn();
const open = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useReportOverview).mockReturnValue(
    partialMock<ReturnType<typeof useReportOverview>>({ data: overview, isLoading: false }),
  );
  jest.mocked(useChooseOverviewNumbers).mockReturnValue(
    partialMock<ReturnType<typeof useChooseOverviewNumbers>>({ mutate, isPending: false }),
  );
  jest.mocked(useReportWindow).mockReturnValue({ openId: null, open, close: jest.fn() });
});

describe("the numbers plaque", () => {
  it("shows the server's four, in the reader's order, with the quarter it counted", () => {
    render(<ReportNumbers />);
    const plaque = screen.getByRole("region", { name: "Numbers on top" });
    expect(within(plaque).getByText("Headcount")).toBeInTheDocument();
    expect(within(plaque).getByText("248")).toBeInTheDocument();
    expect(within(plaque).getByText("Hires / leavers, Q4")).toBeInTheDocument();
    expect(within(plaque).getByText("People away today")).toBeInTheDocument();
    expect(within(plaque).getByText("7")).toBeInTheDocument();
    // A number the reader may not count stands as a dash, never a zero.
    expect(within(plaque).getByText("—")).toBeInTheDocument();
  });

  it("sends the choice once four are ticked again", () => {
    render(<ReportNumbers />);
    fireEvent.click(screen.getByRole("button", { name: "Numbers on top" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "People away today" }));
    expect(mutate).not.toHaveBeenCalled();
    expect(screen.getByRole("checkbox", { name: "Turnover" })).toBeEnabled();
    fireEvent.click(screen.getByRole("checkbox", { name: "Turnover" }));
    expect(mutate).toHaveBeenCalledWith(
      { choice: ["HEADCOUNT", "HIRES_AND_LEAVERS", "ABSENCE_RATE", "TURNOVER"] },
      expect.anything(),
    );
  });

  it("captions each number with its change since a year ago, only where the server counted one", () => {
    render(<ReportNumbers />);
    const plaque = screen.getByRole("region", { name: "Numbers on top" });
    expect(within(plaque).getByText("+22 vs a year ago")).toHaveClass("text-tertiary");
    expect(within(plaque).getByText("+3 / −2 vs a year ago")).toBeInTheDocument();
    // No year-ago value, no caption: never "+7".
    expect(within(plaque).queryByText(/\+7/)).not.toBeInTheDocument();
  });

  it("marks a fall with the down colour and keeps the sign in the words", () => {
    jest.mocked(useReportOverview).mockReturnValue(
      partialMock<ReturnType<typeof useReportOverview>>({
        data: {
          ...overview,
          numbers: [{ id: "ABSENCE_RATE", values: { absence_rate: 2.1 }, previous: { absence_rate: 3.3 } }],
        },
        isLoading: false,
      }),
    );
    render(<ReportNumbers />);
    expect(screen.getByText("−1.2 pt vs a year ago")).toHaveClass("text-chart-down");
  });

  it("opens the number's report in the window, and a number without one is not a control", () => {
    render(<ReportNumbers />);
    fireEvent.click(screen.getByRole("button", { name: /Headcount/ }));
    expect(open).toHaveBeenCalledWith("report.headcount-by-month");
    expect(screen.queryByRole("button", { name: /People away today/ })).not.toBeInTheDocument();
  });
});
