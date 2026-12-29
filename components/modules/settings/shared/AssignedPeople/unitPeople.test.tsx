import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { DepartmentPeople } from "@/components/modules/settings/modules/departments/DepartmentPeople";
import { PlacePeople } from "@/components/modules/settings/modules/places/PlacePeople";
import { TeamMembers } from "@/components/modules/settings/modules/teams/TeamMembers";
import type { Place } from "@/models/place";

const HIDDEN = "People are assigned here, but none of them is someone your access covers.";
const mockAsked = jest.fn();
const mockRemove = jest.fn();
let mockItems: unknown[] = [];
let mockLimited = false;
jest.mock("@/components/audience/assignment/hooks/useAssignedUsers", () => ({
  ...jest.requireActual("@/components/audience/assignment/hooks/useAssignedUsers"),
  useAssignedUsers: (...asked: unknown[]) => {
    mockAsked(...asked);
    return { items: mockItems, total: mockLimited ? 3 : mockItems.length, limited: mockLimited, error: null, isLoading: false, hasNextPage: false };
  },
}));
jest.mock("@/components/audience/assignment/actions/assignmentActions", () => ({ unassignUserAction: (...sent: unknown[]) => mockRemove(...sent) }));
jest.mock("@/components/audience/assignment/history/AssignmentHistory", () => ({
  HistoryToggle: ({ onChange }: { onChange: (on: boolean) => void }) => <button type="button" onClick={() => onChange(true)}>History</button>,
  AssignmentHistoryList: ({ assignableType, assignableId }: { assignableType: string; assignableId: string }) => <p>{`history of ${assignableType} ${assignableId}`}</p>,
}));
const mockError = jest.fn();
jest.mock("@/lib/errors/errorToast", () => ({ showActionError: (result: unknown) => mockError(result) }));

const anna = {
  id: "1", firstName: "Anna", lastName: "Berg", email: "a@x", status: "ACTIVE",
  jobName: "Designer", officeName: "Vilnius", legalEntityName: "Acme UAB", departmentName: "Brand",
};
const place = { id: "u", name: "North" } as Place;
const pages = {
  office: {
    page: (canEdit: boolean) => <PlacePeople kind="offices" place={place} canEdit={canEdit} />,
    asked: ["/offices", "u", ""], columns: ["Name", "Job title", "Legal entity"], cells: ["Designer", "Acme UAB"],
    search: true, history: null, inPeople: null, empty: "No people assigned yet", remove: "Anna Berg will no longer be assigned here.",
  },
  "legal entity": {
    page: (canEdit: boolean) => <PlacePeople kind="legalEntities" place={place} canEdit={canEdit} />,
    asked: ["/legal-entities", "u", ""], columns: ["Name", "Job title", "Office"], cells: ["Designer", "Vilnius"],
    search: true, history: "history of LEGAL_ENTITY u", inPeople: null, empty: "No people assigned yet", remove: "Anna Berg will no longer be assigned here.",
  },
  department: {
    page: () => <DepartmentPeople id="u" />,
    asked: ["/departments", "u", "", true], columns: ["Name", "Job title", "Department"], cells: ["Designer", "Brand"],
    search: true, history: "history of DEPARTMENT u", inPeople: "sys%3Adepartment", empty: "No people assigned yet", remove: null,
  },
  team: {
    page: (canEdit: boolean) => <TeamMembers teamId="u" canEdit={canEdit} />,
    asked: ["/teams", "u", ""], columns: ["Name", "Job title", "Department"], cells: ["Designer", "Brand"],
    search: false, history: null, inPeople: "sys%3Ateam", empty: "No people in this team yet", remove: "Anna Berg will no longer be in this team.",
  },
} as const;

let client: QueryClient;
const show = (page: React.ReactNode) => {
  client = new QueryClient();
  return render(<QueryClientProvider client={client}>{page}</QueryClientProvider>);
};

beforeEach(() => {
  jest.clearAllMocks();
  mockItems = [anna];
  mockLimited = false;
  mockRemove.mockResolvedValue({ status: ActionStatus.SUCCESS });
});

describe.each(Object.entries(pages))("the people of one %s", (_kind, one) => {
  it("shows what this page shows of a person, and offers only what it can", () => {
    show(one.page(true));
    expect(mockAsked.mock.calls[0].slice(0, one.asked.length)).toEqual(one.asked);
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(one.columns);
    const cells = within(screen.getAllByRole("row")[1]).getAllByRole("cell").map((cell) => cell.textContent);
    expect(cells.slice(1, 3)).toEqual(one.cells);
    expect(screen.queryAllByRole("textbox")).toHaveLength(one.search ? 1 : 0);
    expect(screen.queryAllByRole("button", { name: "History" })).toHaveLength(one.history ? 1 : 0);
    expect(screen.queryAllByRole("button", { name: /Anna Berg/ })).toHaveLength(one.remove ? 1 : 0);
    const inPeople = screen.queryByRole("link", { name: "Open in People" });
    if (one.inPeople) expect(inPeople).toHaveAttribute("href", expect.stringContaining(one.inPeople));
    else expect(inPeople).not.toBeInTheDocument();
  });

  it("offers a reader no removal", () => {
    show(one.page(false));
    expect(screen.queryByRole("button", { name: /Anna Berg/ })).not.toBeInTheDocument();
  });

  it("tells an empty one from one whose people are hidden", () => {
    mockItems = [];
    const { unmount } = show(one.page(true));
    expect(screen.getByText(one.empty)).toBeInTheDocument();
    expect(screen.queryByText(HIDDEN)).not.toBeInTheDocument();
    expect(screen.queryByRole("columnheader")).not.toBeInTheDocument();
    unmount();
    mockLimited = true;
    show(one.page(true));
    expect(screen.getByText(HIDDEN)).toBeInTheDocument();
  });
});

it.each([["legal entity", pages["legal entity"]], ["department", pages.department]] as const)("the history of a %s stands in place of its people", (_kind, one) => {
  show(one.page(true));
  fireEvent.click(screen.getByRole("button", { name: "History" }));
  expect(screen.getByText(one.history)).toBeInTheDocument();
  expect(screen.queryByText("Anna Berg")).not.toBeInTheDocument();
});

describe.each([["office", pages.office], ["legal entity", pages["legal entity"]], ["team", pages.team]] as const)("taking somebody out of one %s", (_kind, one) => {
  
  const remove = async () => {
    fireEvent.click(screen.getByRole("button", { name: /Anna Berg/ }));
    const asked = screen.getByRole("alertdialog");
    expect(asked).toHaveTextContent(one.remove);
    await act(async () => void fireEvent.click(within(asked).getByRole("button", { name: "Remove" })));
  };

  it("asks, removes and reads the people and the lists again", async () => {
    show(one.page(true));
    const reread = jest.spyOn(client, "invalidateQueries");
    await remove();
    expect(mockRemove).toHaveBeenCalledWith(one.asked[0], "u", "1");
    const keys = reread.mock.calls.map(([filter]) => JSON.stringify(filter?.queryKey));
    expect(keys).toContain(JSON.stringify([one.asked[0].slice(1)]));
    expect(keys.join()).toContain(JSON.stringify(["assignedUsers", one.asked[0]]).slice(0, -1));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("says why it was refused, and reads nothing again", async () => {
    const refusal = { status: ActionStatus.ERROR, errorMessage: "Not now." };
    mockRemove.mockResolvedValue(refusal);
    show(one.page(true));
    const reread = jest.spyOn(client, "invalidateQueries");
    await remove();
    expect(mockError).toHaveBeenCalledWith(refusal);
    expect(reread).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });
});
