import { fireEvent, render, screen } from "@testing-library/react";
import { AlsoOff } from "./AlsoOff";
import type { TimeOffOverlap } from "@/models/timeOff/TimeOffOverlap";
import { partialMock } from "@/test/types";

let mockAway: TimeOffOverlap[] = [];
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffOverlaps", () => ({
  useTimeOffOverlaps: () => ({ data: mockAway }),
}));

const away = (over: Partial<TimeOffOverlap>) =>
  partialMock<TimeOffOverlap>({ lastName: "Brown", avatarUrl: null, startDate: "2026-12-09", endDate: "2026-12-10", ...over });
const emma = away({ userId: "1", firstName: "Emma", teammate: true, teamName: "Design" });
const boss = away({ userId: "2", firstName: "Meryem", manager: true, teamName: "Product" });
const other = away({ userId: "3", firstName: "Omar", teamName: "Research" });
const show = (forOther = false) =>
  render(<AlsoOff userId="u" startDate="2026-12-09" endDate="2026-12-11" forOther={forOther} />);

describe("AlsoOff", () => {
  it("shows nothing while nobody is off", () => {
    mockAway = [];
    const { container } = show();
    expect(container.innerHTML).toBe("");
  });

  it("opens on the team and the manager, and widens to the department", () => {
    mockAway = [boss, emma, other];
    show();
    expect(screen.getByText("Emma Brown")).toBeTruthy();
    expect(screen.getByText("Your manager")).toBeTruthy();
    expect(screen.queryByText("Omar Brown")).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Department" }));
    expect(screen.getByText("Omar Brown")).toBeTruthy();
    expect(screen.getByText("Research")).toBeTruthy();
  });

  it("opens on the department when nobody in the team is off", () => {
    mockAway = [other];
    show();
    expect(screen.getByText("Omar Brown")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Team" }));
    expect(screen.getByText("Nobody in the team is off")).toBeTruthy();
  });

  it("calls the manager theirs when the request is for somebody else", () => {
    mockAway = [boss];
    show(true);
    expect(screen.getByText("Their manager")).toBeTruthy();
  });
});
