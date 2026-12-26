import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { JobRole } from "@/models/job";
import RolePageContainer from "./RolePageContainer";

const mockReplace = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ replace: mockReplace, push: jest.fn() }), usePathname: () => "/" }));
const mockMay = jest.fn();
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({ ...jest.requireActual("@/models/access"), canAccess: (asked: unknown) => mockMay(asked) }));
jest.mock("@/components/hooks/useUnsavedChangesGuard", () => ({
  useUnsavedChangesGuard: () => ({ pendingHref: null, stay: jest.fn(), leave: jest.fn() }),
}));
jest.mock("@/components/audience/assignment/AssignPeopleModal", () => ({
  AssignPeopleModal: ({ assignableId, assignableName }: { assignableId: string; assignableName: string }) => (
    <p>{`assign ${assignableId} ${assignableName}`}</p>
  ),
}));
const mockGet = jest.fn();
jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: (path: string) => mockGet(path) } }));
const mockSave = jest.fn();
jest.mock("./actions/jobCatalogActions", () => ({ saveJobRoleAction: (input: unknown) => mockSave(input) }));

const LEVELS = [{ id: "l1", name: "Junior" }, { id: "l2", name: "Mid" }, { id: "l3", name: "Senior" }];
const position = (id: string, level: { id: string; name: string } | null, people = 0) => ({
  id, levelId: level?.id ?? null, levelName: level?.name ?? null, archived: false, people, version: 3, faces: [],
});
const role: JobRole = {
  id: "b2", name: "Backend Engineer", familyId: "f1", familyName: "Engineering", archived: false, people: 2,
  positions: [position("b2", LEVELS[1], 2), position("b3", LEVELS[2])],
};

const show = (one: JobRole = role, pageId = "b2") => {
  mockGet.mockImplementation((path: string) => Promise.resolve(
    path.startsWith("/job-roles/") ? one
      : path === "/job-family" ? [{ id: "f1", name: "Engineering", archived: false, jobs: [], description: null, assignedUsersCount: 2 }]
        : { levels: LEVELS, unused: false }));
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <RolePageContainer roleId={pageId} />
    </QueryClientProvider>,
  );
};

describe("a role's page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMay.mockReturnValue(true);
  });

  it("asks before a level with people goes, then saves everything with the versions it was opened with", async () => {
    mockSave.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { ...role, id: "b0", positions: [position("b0", null, 2), position("b3", LEVELS[2])] } });
    show();
    expect(await screen.findByText("Backend Engineer, Mid")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove Mid" }));
    expect(screen.getByText(/2 people are on this level/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove level" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(mockSave).toHaveBeenCalledWith({
      id: "b2", name: "Backend Engineer", familyId: "f1", levelIds: ["l3"], versions: { b2: 3, b3: 3 },
    }));
    // The position in the address was folded into another.
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/settings/general/job-catalog/b0"));
    expect(await screen.findByText("No level")).toBeInTheDocument();
  });

  it("keeps the changes and says why when the save is refused", async () => {
    mockSave.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Somebody saved first." });
    show();
    fireEvent.change(await screen.findByRole("textbox", { name: "Name" }), { target: { value: "Platform Engineer" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Somebody saved first.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Platform Engineer");
  });

  it("does not count an archived level as open, nor bring it back with another change", async () => {
    mockSave.mockResolvedValue({ status: ActionStatus.SUCCESS, data: role });
    show({ ...role, positions: [role.positions[0], { ...role.positions[1], archived: true }] });
    fireEvent.change(await screen.findByRole("textbox", { name: "Name" }), { target: { value: "Platform Engineer" } });
    expect(screen.queryByText("Backend Engineer, Senior")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({ levelIds: ["l2"] })));
  });

  it("keeps what was typed when the page cannot be read again", async () => {
    mockSave.mockImplementation(() => {
      mockGet.mockRejectedValue(new Error("down"));
      return Promise.resolve({ status: ActionStatus.ERROR, errorMessage: "The server is down." });
    });
    show();
    fireEvent.change(await screen.findByRole("textbox", { name: "Name" }), { target: { value: "Platform Engineer" } });
    const reads = mockGet.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("The server is down.")).toBeInTheDocument();
    await waitFor(() => expect(mockGet.mock.calls.length).toBeGreaterThan(reads));
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Platform Engineer");
  });

  it("adds people at the role's one level without asking which", async () => {
    show({ ...role, positions: [position("b2", LEVELS[1], 2)] });
    fireEvent.click(await screen.findByRole("button", { name: "Add people" }));
    expect(screen.getByText("assign b2 Backend Engineer, Mid")).toBeInTheDocument();
  });

  it("puts people without a level first, under the job's name, and opens the people of a row", async () => {
    show({ ...role, people: 3, positions: [position("b0", null, 1), ...role.positions] });
    const rows = (await screen.findByText("No level")).closest("ul")!;
    expect(Array.from(rows.querySelectorAll("li"), (row) => row.textContent)).toEqual([
      "No levelBackend Engineer1 person", "MidBackend Engineer, Mid2 people", "SeniorBackend Engineer, Senior0 people",
    ]);
    const filterOf = (name: string) =>
      new URL(screen.getByRole("link", { name }).getAttribute("href")!, "http://x").searchParams.get("f");
    const here = { field: "sys:status", op: "eq", value: "ACTIVE" };
    expect(filterOf("1 person")).toBe(JSON.stringify([{ field: "sys:job", op: "in", values: ["b0"] }, here]));
    expect(filterOf("2 people")).toBe(JSON.stringify([{ field: "sys:job", op: "in", values: ["b2"] }, here]));
    expect(screen.queryByRole("link", { name: "0 people" })).not.toBeInTheDocument();
  });

  it("has no such row while nobody is without a level", async () => {
    show({ ...role, people: 0, positions: [position("b0", null)] });
    expect(await screen.findByText("Levels")).toBeInTheDocument();
    expect(screen.queryByText("No level")).not.toBeInTheDocument();
  });

  it("shows a reader the values and no actions", async () => {
    mockMay.mockImplementation(({ action }: { action: string }) => action === "VIEW");
    show();
    expect(await screen.findByText("Backend Engineer, Senior")).toBeInTheDocument();
    for (const name of [/Save/, /Add people/, /Add a level/, /Remove/, /Role actions/]) {
      expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Open in People" })).toHaveAttribute("href", expect.stringContaining("sys%3Ajob"));
  });
});
