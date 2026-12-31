import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WhosOutWidget } from "./WhosOutWidget";
import { homeQueryKeys } from "@/components/modules/home/hooks";
import type { WhosOut, WhosOutAudience } from "@/models/home";

jest.mock("@/components/providers/AppDataProvider/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => new Promise(() => undefined) } }),
}));

// Saving a setting is a server action; this widget never saves one.
jest.mock("@/components/modules/userSettings/actions", () => ({ updateUserSettingsAction: jest.fn() }));

const answer = (audience: WhosOutAudience, hasTeam: boolean): WhosOut => ({
  range: "TODAY",
  audience,
  from: "2026-11-19",
  to: "2026-11-19",
  week: [],
  hasTeam,
  people: [],
  more: 0,
  upcoming: [],
});

const renderWith = (team: boolean, everyone: boolean) => {
  const client = new QueryClient();
  client.setQueryData(homeQueryKeys.whosOut("TODAY", "TEAM"), answer("TEAM", team));
  client.setQueryData(homeQueryKeys.whosOut("TODAY", "EVERYONE"), answer("EVERYONE", everyone));
  return render(
    <QueryClientProvider client={client}>
      <WhosOutWidget size="M" />
    </QueryClientProvider>,
  );
};

describe("Who's out: whose", () => {
  beforeEach(() => window.localStorage.clear());

  it("settles when two cached answers disagree about having a team", () => {
    renderWith(false, true);
    expect(screen.queryByRole("radiogroup")).toBeNull();
    expect(screen.getByText("Who’s out")).toBeInTheDocument();
  });

  it("offers My team and Everyone to somebody with a team", () => {
    renderWith(true, true);
    expect(screen.getByText("My team")).toBeInTheDocument();
  });
});
