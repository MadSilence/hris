import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { PositionHistory } from "@/models/user/PositionHistory";
import { PositionHistoryWindow } from "./PositionHistoryWindow";

let mockQuery: { data?: PositionHistory; error?: unknown; isFetching?: boolean };
const mockRefetch = jest.fn();
jest.mock("@/components/modules/organization/modules/profile/hooks/useUserEmployments", () => ({
  usePositionHistory: () => ({ ...mockQuery, refetch: mockRefetch }),
}));

const history: PositionHistory = {
  startedOn: "2023-06-12",
  startValues: ["Product designer", "Middle", "Product"],
  jobName: "Product designer",
  jobSince: "2023-06-12",
  changes: [
    { on: "2025-01-01", kind: "PROMOTION", byUserId: "m", byName: "Mary Johnson", fields: [{ field: "LEVEL", from: ["Middle"], to: ["Senior"] }] },
    {
      on: "2024-03-01", kind: "NEW_TEAM", byUserId: null, byName: null,
      fields: [{ field: "TEAM", from: [null], to: ["Design"] }, { field: "MANAGER", from: [], to: ["Mary Johnson"] }],
    },
  ],
};

const draw = () => render(<PositionHistoryWindow open userId="u" firstName="Kate" onCloseAction={jest.fn()}/>);

describe("PositionHistoryWindow", () => {
  it("lists the changes newest first, down to the start", () => {
    mockQuery = { data: history };
    draw();
    expect(screen.getByText("Kate’s job history")).toBeInTheDocument();
    expect(screen.getByText(/^Product designer since 12 Jun 2023 \(/)).toBeInTheDocument();
    const rows = screen.getAllByRole("listitem").map((row) => row.textContent ?? "");
    expect(rows).toHaveLength(3);
    expect(rows[0]).toContain("Promotion1 Jan 2025 · by Mary Johnson");
    expect(rows[1]).toContain("Moved to another team1 Mar 2024Team · Manager");
    expect(rows[1]).toContain("Deleted · None");
    expect(rows[1]).toContain("Design · Mary Johnson");
    expect(rows[2]).toBe("Started12 Jun 2023Product designer · Middle · Product");
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("says a level was closed, with the name it had", () => {
    mockQuery = {
      data: { ...history, changes: [{ on: "2025-02-01", kind: "LEVEL_CLOSED", byUserId: null, byName: null, fields: [{ field: "LEVEL", from: ["Middle"], to: [] }] }] },
    };
    draw();
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent(/Level closed.*Level.*Middle.*None/);
  });

  it("shows the title while it loads", () => {
    mockQuery = { isFetching: true };
    draw();
    expect(screen.getByText("Kate’s job history")).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("offers to try again when it could not load", async () => {
    mockQuery = { error: new Error("down") };
    draw();
    expect(screen.getByRole("alert")).toHaveTextContent("We couldn’t load the history");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(mockRefetch).toHaveBeenCalled();
  });
});
