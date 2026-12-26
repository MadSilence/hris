import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import OrgChartContainer from "./OrgChartContainer";

const mockPeople = jest.fn();
const mockUnits = jest.fn();
let mockSearch = "";
jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: jest.fn() }),
  usePathname: () => "/organization/chart",
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock("@/components/layout/AppFrame/AppFrameContext", () => ({ useAppFrame: () => undefined }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({ useCompanyData: () => ({ company: { name: "Acme" } }) }));
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/components/auth/PermissionGate", () => ({ PermissionGate: () => null }));
jest.mock("@/models/access", () => ({ ...jest.requireActual("@/models/access"), canAccess: () => true }));
jest.mock("@/components/modules/organization/components/AddPerson", () => ({ AddPersonModal: () => null }));
jest.mock("@/components/modules/organization/components/OrganizationFrame", () => ({
  OrganizationFrame: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
jest.mock("@/components/modules/organization/orgChart/hooks/useOrgChart", () => ({ ORG_CHART_QK: "chart", useOrgChart: () => mockPeople() }));
jest.mock("@/components/modules/organization/orgChart/hooks/useOrgChartUnits", () => ({
  ORG_CHART_UNITS_QK: "units",
  useOrgChartUnits: (type: string | null) => (type ? mockUnits(type) : { data: undefined }),
}));

const show = () =>
  render(<QueryClientProvider client={new QueryClient()}><OrgChartContainer /></QueryClientProvider>);

describe("the org chart", () => {
  it("asks again for the people when it is they who failed on the departments chart", () => {
    mockSearch = "view=departments";
    const people = { error: new Error("Broken"), isLoading: false, refetch: jest.fn() };
    const units = { data: [], error: null, isLoading: false, refetch: jest.fn() };
    mockPeople.mockReturnValue(people);
    mockUnits.mockReturnValue(units);
    show();
    fireEvent.click(screen.getByRole("button", { name: /Try again/ }));
    expect(people.refetch).toHaveBeenCalled();
    expect(units.refetch).not.toHaveBeenCalled();
  });
});
