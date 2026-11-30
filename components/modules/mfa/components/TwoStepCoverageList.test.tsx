import { render as rtlRender, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";

const render = (ui: ReactElement) =>
  rtlRender(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);

import { TwoStepCoverageList } from "./TwoStepCoverageList";
import { useSecurityCoverage } from "@/components/modules/mfa/hooks";
import type { TwoStepCoveredPersonDTO } from "@/api/modules/mfa/dto";

jest.mock("@/components/modules/mfa/hooks", () => ({ useSecurityCoverage: jest.fn() }));
jest.mock("@/components/modules/settings/shared/UserChip/UserChip", () => ({
  __esModule: true,
  default: ({ name }: { name: string }) => <span>{name}</span>,
}));

const person = (id: string, firstName: string, twoStep: TwoStepCoveredPersonDTO["twoStep"]): TwoStepCoveredPersonDTO => ({
  id, firstName, lastName: "Smith", email: `${id}@x.test`, status: "ACTIVE", twoStep,
});

const coverage = (items: TwoStepCoveredPersonDTO[], total = items.length) =>
  (useSecurityCoverage as jest.Mock).mockReturnValue({
    items, total, limited: false, isLoading: false, error: null,
    hasNextPage: false, isFetchingNextPage: false, fetchNextPage: jest.fn(),
  });

describe("TwoStepCoverageList (B3)", () => {
  it("lists the people the requirement covers, each with whether they have a factor", () => {
    coverage([person("a", "Anna", "ON_REQUIRED"), person("b", "Boris", "OFF_REQUIRED")]);
    render(<TwoStepCoverageList />);

    expect(screen.getByText("Who it covers")).toBeInTheDocument();
    expect(screen.getByText("(2)")).toBeInTheDocument();
    expect(screen.getByText("Anna Smith")).toBeInTheDocument();
    expect(screen.getByText("On, required")).toBeInTheDocument();
    expect(screen.getByText("Required, not set up")).toBeInTheDocument();
  });

  it("says nobody is covered rather than that nobody was assigned", () => {
    coverage([]);
    render(<TwoStepCoverageList />);
    expect(screen.getByText("Nobody is covered")).toBeInTheDocument();
    expect(screen.queryByText("No people assigned yet")).toBeNull();
  });
});
