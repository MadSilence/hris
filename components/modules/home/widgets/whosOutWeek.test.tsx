import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WhosOutWidget } from "./WhosOutWidget";
import { homeQueryKeys } from "@/components/modules/home/hooks";
import type { WhosOut, WhosOutPerson } from "@/models/home";

jest.mock("@/components/providers/AppDataProvider/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => new Promise(() => undefined) } }),
}));
jest.mock("@/components/modules/firstRun/actions", () => ({ updateUserSettingsAction: jest.fn() }));

const away = (firstName: string, startDate: string, endDate: string, over: Partial<WhosOutPerson> = {}): WhosOutPerson => ({
  userId: firstName,
  firstName,
  lastName: "B",
  avatarUrl: null,
  startDate,
  endDate,
  firstDay: startDate,
  lastDay: endDate,
  status: "APPROVED",
  ...over,
});

const renderWeek = (week: string[], people: WhosOutPerson[]) => {
  const answer: WhosOut = {
    range: "WEEK", audience: "TEAM", from: "2026-11-16", to: "2026-11-21", week, hasTeam: true, people, more: 0, upcoming: [],
  };
  const client = new QueryClient();
  client.setQueryData(homeQueryKeys.whosOut("WEEK", "TEAM"), answer);
  client.setQueryData(homeQueryKeys.whosOut("WEEK", "EVERYONE"), answer);
  return render(
    <QueryClientProvider client={client}>
      <WhosOutWidget size="L" />
    </QueryClientProvider>,
  );
};

const barOf = (name: string) => screen.getByText(name, { exact: false, selector: "a span" }).closest("a");

describe("Who's out: the week", () => {
  // The week begins on Sunday the 15th and the company works Monday to Friday.
  const MONDAY_TO_FRIDAY = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"];

  it("draws the days the company works, so Friday's leave is there", () => {
    renderWeek(MONDAY_TO_FRIDAY, [away("Ann", "2026-11-20", "2026-11-20")]);
    expect(screen.getByText("20")).toBeInTheDocument();
    expect(screen.queryByText("15")).toBeNull();
    expect(barOf("Ann")).toHaveStyle({ gridColumn: "5 / 6" });
  });

  it("draws as many columns as there are working days", () => {
    renderWeek(["2026-11-16", "2026-11-18", "2026-11-19"], [away("Ann", "2026-11-18", "2026-11-19")]);
    expect(barOf("Ann")).toHaveStyle({ gridColumn: "2 / 4" });
  });

  it("carries leave that goes on to the edge", () => {
    renderWeek(MONDAY_TO_FRIDAY, [away("Ann", "2026-11-18", "2026-11-19", { lastDay: "2026-11-24" })]);
    expect(barOf("Ann")).toHaveStyle({ gridColumn: "3 / 6" });
  });
});
