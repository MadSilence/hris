import { render, screen } from "@testing-library/react";
import { dateToISO } from "@/lib/date";
import { CelebrationStrip } from "./CelebrationStrip";

const today = dateToISO(new Date());
let items: unknown[] = [];
jest.mock("@/components/hooks/useCelebrations", () => ({
  useCelebrations: () => ({ isLoading: false, isError: false, data: { items } }),
}));

const flags = { enabled: true, birthdays: true, anniversaries: true, joiners: true };

// A tile reads "Today · {team}"; "Today" alone when there is no team to name.
describe("CelebrationStrip", () => {
  it("names the person's team under a birthday", () => {
    items = [{ kind: "BIRTHDAY", userId: "u1", firstName: "Ana", lastName: "Ruiz", avatarUrl: null, date: today, teamName: "Design" }];
    render(<CelebrationStrip flags={flags} />);
    expect(screen.getByText("Today · Design")).toBeInTheDocument();
  });

  it("says Today alone without a team", () => {
    items = [{ kind: "BIRTHDAY", userId: "u1", firstName: "Ana", lastName: "Ruiz", avatarUrl: null, date: today }];
    render(<CelebrationStrip flags={flags} />);
    expect(screen.getByText("Today")).toBeInTheDocument();
  });
});
