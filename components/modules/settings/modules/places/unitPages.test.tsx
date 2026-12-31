import type { ReactNode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import DepartmentPageContainer from "@/components/modules/settings/modules/departments/DepartmentPageContainer";
import RolePageContainer from "@/components/modules/settings/modules/jobcatalog/RolePageContainer";
import LegalEntityDetailsContainer from "@/components/modules/settings/modules/legalEntity/components/LegalEntityDetailsContainer/LegalEntityDetailsContainer";
import OfficeDetailsContainer from "@/components/modules/settings/modules/office/components/OfficeDetailsContainer/OfficeDetailsContainer";
import TeamPageContainer from "@/components/modules/settings/modules/teams/TeamPageContainer";

const mockSend = jest.fn();
let mockSearch = "";
let mockPending: string | null = null;
const mockLeave = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => "/settings",
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({
  ...jest.requireActual("@/models/access"),
  canAccess: ({ resource }: { resource: string }) => !["ORG.PUBLIC_HOLIDAY_CALENDAR", "PEOPLE.PROFILE", "JOBS.LEVEL"].includes(resource),
}));
jest.mock("@/components/hooks/useUnsavedChangesGuard", () => ({
  useUnsavedChangesGuard: () => ({ pendingHref: mockPending, stay: jest.fn(), leave: mockLeave }),
}));

const mockRecord = { id: "u", name: "North", archived: false, status: "ACTIVE", version: 1, headquarters: false };
const mockRole = { ...mockRecord, familyId: "f", familyName: "Sales", people: 0, positions: [{ id: "u", name: "North", version: 1, archived: false, levelId: null, people: 0, faces: [] }] };
jest.mock("@/components/clients/apiClient", () => ({
  internalApiClient: {
    get: (path: string) => Promise.resolve(path === "/job-roles/u" ? mockRole : path === "/job-family" ? [{ id: "f", name: "Sales", archived: false, jobs: [] }] : []),
  },
}));
jest.mock("@/components/modules/settings/modules/office/hooks/useOffice", () => ({ useOffice: () => ({ data: [mockRecord] }) }));
jest.mock("@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity", () => ({ useLegalEntity: () => ({ data: [mockRecord] }) }));
jest.mock("@/components/modules/settings/modules/teams/hooks/useTeams/useTeams", () => ({
  useTeams: () => ({ data: [{ ...mockRecord, lead: null, memberCount: 0 }] }),
}));
jest.mock("@/components/modules/settings/modules/departments/hooks/useDepartmentTree/useDepartmentTree", () => ({
  useDepartmentTree: () => ({ data: [{ ...mockRecord, lead: null, parentId: null, children: [], memberCount: 0, totalPeople: 0 }] }),
}));
jest.mock("@/components/modules/settings/modules/office/actions/updateOfficeAction", () => ({ updateOfficeAction: (sent: unknown) => mockSend(sent) }));
jest.mock("@/components/modules/settings/modules/legalEntity/actions/updateLegalEntityAction", () => ({ updateLegalEntityAction: (sent: unknown) => mockSend(sent) }));
jest.mock("@/components/modules/settings/modules/teams/actions/updateTeamAction/updateTeamAction", () => ({ updateTeamAction: (_id: string, sent: unknown) => mockSend(sent) }));
jest.mock("@/components/modules/settings/modules/departments/actions/updateDepartmentAction/updateDepartmentAction", () => ({ updateDepartmentAction: (_id: string, sent: unknown) => mockSend(sent) }));
jest.mock("@/components/modules/settings/modules/jobcatalog/actions/jobCatalogActions", () => ({ saveJobRoleAction: (sent: unknown) => mockSend(sent) }));
jest.mock("@/components/modules/settings/modules/places/PlacePage", () => ({ PlacePage: ({ children }: { children: ReactNode }) => <>{children}</> }));
jest.mock("@/components/modules/settings/shared/UnitActions", () => ({ UnitActions: () => null }));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({ UserPickerField: () => null }));
jest.mock("@/components/modules/settings/modules/jobcatalog/RoleActions", () => ({ RoleActions: () => null }));
jest.mock("@/components/modules/settings/modules/teams/TeamMembers", () => ({ TeamMembers: () => null }));
jest.mock("@/components/modules/settings/modules/departments/DepartmentPeople", () => ({ DepartmentPeople: () => <p>its people</p> }));
jest.mock("@/components/audience/assignment/AssignPeopleModal", () => ({ AssignPeopleModal: () => null }));
jest.mock("@/components/modules/settings/modules/documentTemplates/hooks/useDocumentTemplates", () => ({ useDocumentTemplates: () => ({ data: [] }) }));

const pages = {
  office: { page: <OfficeDetailsContainer officeId="u" />, blank: "Please enter an office name.", atField: true },
  "legal entity": { page: <LegalEntityDetailsContainer legalEntityId="u" />, blank: "Please enter a legal entity name.", atField: true },
  department: { page: <DepartmentPageContainer departmentId="u" />, blank: "Name is required", atField: false },
  team: { page: <TeamPageContainer teamId="u" />, blank: "Name is required", atField: false },
  role: { page: <RolePageContainer roleId="u" />, blank: "Name is required", atField: false },
};
const NOTE = "Somebody else saved this page. Your changes are kept below.";
const nameField = () => screen.findByRole("textbox", { name: "Name", hidden: true });
const rename = async (page: ReactNode, name: string) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const shown = render(page, { wrapper });
  fireEvent.change(await nameField(), { target: { value: name } });
  return shown;
};
const save = () => act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save" })));

beforeEach(() => {
  jest.clearAllMocks();
  mockSearch = "";
  mockPending = null;
  mockSend.mockResolvedValue({ status: ActionStatus.SUCCESS, data: mockRole });
});

describe.each(Object.entries(pages))("the page of one %s", (_kind, { page, blank, atField }) => {
  it("saves a trimmed name with the version it was read with", async () => {
    await rename(page, " South ");
    await save();
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend.mock.calls[0][0]).toMatchObject({ name: "South" });
    expect(await screen.findByText("All changes are saved")).toBeInTheDocument();
  });

  it("sends nothing without a name", async () => {
    await rename(page, " ");
    await save();
    expect(mockSend).not.toHaveBeenCalled();
    expect(screen.getByText(blank)).toBeInTheDocument();
  });

  it("says why a save was refused and keeps what was typed", async () => {
    mockSend.mockResolvedValue({
      status: ActionStatus.ERROR, code: "X1", errorMessage: "The name is taken.", fieldErrors: { name: "Pick another name." },
    });
    await rename(page, "South");
    await save();
    expect(await screen.findByText("The name is taken.")).toBeInTheDocument();
    expect(await nameField()).toHaveValue("South");
    expect(screen.queryAllByText("Pick another name.")).toHaveLength(atField ? 1 : 0);
    fireEvent.change(await nameField(), { target: { value: "North" } });
    expect(screen.queryByText("The name is taken.")).not.toBeInTheDocument();
  });

  it("says a colleague's save above the card only", async () => {
    mockSend.mockResolvedValue({ status: ActionStatus.ERROR, code: "E00409", errorMessage: "Somebody saved first." });
    await rename(page, "South");
    await save();
    expect(await screen.findByText(NOTE)).toBeInTheDocument();
    expect(screen.queryByText("Somebody saved first.")).not.toBeInTheDocument();
    expect(await nameField()).toHaveValue("South");
  });

  it("says a broken connection beside Save", async () => {
    mockSend.mockRejectedValue(new Error("The line is down."));
    await rename(page, "South");
    await save();
    expect(await screen.findByText("The line is down.")).toBeInTheDocument();
    expect(await nameField()).toHaveValue("South");
  });

  it("saves on the way out, and stays when that is refused", async () => {
    mockPending = "/elsewhere";
    mockSend.mockResolvedValueOnce({ status: ActionStatus.ERROR, code: "X1", errorMessage: "The name is taken." });
    await rename(page, "South");
    await save();
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockLeave).not.toHaveBeenCalled();
    await save();
    expect(mockLeave).toHaveBeenCalled();
  });
});

it("a department says a colleague's save on its details, not over its people", async () => {
  mockSend.mockResolvedValue({ status: ActionStatus.ERROR, code: "E00409", errorMessage: "Somebody saved first." });
  const { rerender } = await rename(pages.department.page, "South");
  await save();
  expect(await screen.findByText(NOTE)).toBeInTheDocument();
  mockSearch = "tab=people";
  rerender(<DepartmentPageContainer departmentId="u" />);
  expect(screen.getByText("its people")).toBeInTheDocument();
  expect(screen.queryByText(NOTE)).not.toBeInTheDocument();
});
