import { render, screen } from "@testing-library/react";

import OrganizationPeoplePage from "./page";

let accessState = { loading: false, unavailable: false };
let canView = false;

jest.mock("@/components/auth/useAccess", () => ({
  useAccess: () => accessState,
  useCanAccess: () => canView,
}));
jest.mock("@/components/modules/organization/components/PeopleTableContainer/PeopleTableContainer", () => ({
  __esModule: true,
  default: () => <div>people table</div>,
}));
jest.mock("@/components/modules/organization/components/OrganizationFrame/OrganizationFrame", () => ({
  OrganizationFrame: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));

describe("Organization › People page", () => {
  // Walk 2026-12-02: with the backend stopped the page said "Not available to you" — a failure read as a refusal.
  it("says the page failed to load, not that it is refused, when access could not be read", () => {
    accessState = { loading: false, unavailable: true };
    canView = false;
    render(<OrganizationPeoplePage />);
    expect(screen.queryByText("Not available to you")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument();
  });

  it("refuses somebody who may not see people", () => {
    accessState = { loading: false, unavailable: false };
    canView = false;
    render(<OrganizationPeoplePage />);
    expect(screen.getByText("Not available to you")).toBeInTheDocument();
  });
});
