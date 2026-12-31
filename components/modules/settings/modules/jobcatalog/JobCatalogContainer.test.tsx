import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { JobFamily, JobLevelLadder } from "@/models/job";
import JobCatalogContainer from "./JobCatalogContainer";

const mockMay = jest.fn();
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({ ...jest.requireActual("@/models/access"), canAccess: (asked: unknown) => mockMay(asked) }));
const mockGet = jest.fn();
jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: (path: string) => mockGet(path) } }));
const mockHold = jest.fn();
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: (input: unknown) => mockHold(input) }));
const mockCreateRole = jest.fn();
const mockOpenLevel = jest.fn();
const mockCreateFamily = jest.fn();
const mockSaveLevels = jest.fn();
jest.mock("./actions/jobCatalogActions", () => ({
  createJobRoleAction: (input: unknown) => mockCreateRole(input),
  openJobRoleLevelAction: (input: unknown) => mockOpenLevel(input),
  createJobFamilyAction: (input: unknown) => mockCreateFamily(input),
  saveJobLevelsAction: (input: unknown) => mockSaveLevels(input),
}));

const MID = { id: "l2", name: "Mid", sortOrder: 1, assignedUsersCount: 6 };
const SENIOR = { id: "l3", name: "Senior", sortOrder: 2, assignedUsersCount: 0 };
const engineering: JobFamily = {
  id: "f1", name: "Engineering", archived: false, assignedUsersCount: 6,
  jobs: [{
    id: "b2", name: "Backend Engineer", archived: false,
    familyId: "f1", familyName: "Engineering", level: MID, assignedUsersCount: 6,
  }],
};

const show = (families: JobFamily[], ladder: JobLevelLadder) => {
  mockGet.mockImplementation((path: string) => Promise.resolve(path === "/job-family" ? families : ladder));
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <JobCatalogContainer />
    </QueryClientProvider>,
  );
};
const ok = (data?: unknown) => ({ status: ActionStatus.SUCCESS, data });
const enter = (field: HTMLElement, text: string) => {
  fireEvent.change(field, { target: { value: text } });
  fireEvent.keyDown(field, { key: "Enter" });
};

describe("the job catalog", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMay.mockReturnValue(true);
  });

  it("says how many people are on each open level and opens another with its dot", async () => {
    mockOpenLevel.mockResolvedValue(ok({ id: "b2" }));
    show([engineering], { levels: [MID, SENIOR], unused: false, version: "v1" });

    const row = (await screen.findByRole("link", { name: "Backend Engineer" })).closest<HTMLElement>("[role=row]")!;
    expect(within(row).getByText("Mid: 6 people")).toBeInTheDocument();
    fireEvent.click(within(row).getByRole("button", { name: "Open Senior for Backend Engineer" }));
    await waitFor(() => expect(mockOpenLevel).toHaveBeenCalledWith({ id: "b2", levelId: "l3" }));
  });

  it("adds job after job from the keyboard, with the levels picked for each", async () => {
    mockCreateRole.mockImplementation(({ name }: { name: string }) => Promise.resolve(ok({ id: name })));
    mockOpenLevel.mockResolvedValue(ok({ id: "x" }));
    show([engineering], { levels: [MID, SENIOR], unused: false, version: "v1" });

    fireEvent.click(await screen.findByRole("button", { name: "Add a job to Engineering" }));
    const field = screen.getByRole("textbox", { name: "Job name" });
    fireEvent.click(screen.getByRole("button", { name: "Open Senior for the new job" }));
    enter(field, "Mobile Engineer");
    enter(field, "Data Engineer");

    await waitFor(() => expect(mockCreateRole).toHaveBeenCalledTimes(2));
    expect(mockCreateRole.mock.calls.map(([input]) => input)).toEqual([
      { familyId: "f1", name: "Mobile Engineer" },
      { familyId: "f1", name: "Data Engineer" },
    ]);
    expect(mockOpenLevel).toHaveBeenCalledTimes(1);
    expect(mockOpenLevel).toHaveBeenCalledWith({ id: "Mobile Engineer", levelId: "l3" });
  });

  it("does not offer a created job again when one of its levels is refused", async () => {
    mockCreateRole.mockResolvedValue(ok({ id: "new" }));
    mockOpenLevel.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "This level is gone." });
    show([engineering], { levels: [MID, SENIOR], unused: false, version: "v1" });
    fireEvent.click(await screen.findByRole("button", { name: "Add a job to Engineering" }));
    fireEvent.click(screen.getByRole("button", { name: "Open Senior for the new job" }));
    enter(screen.getByRole("textbox", { name: "Job name" }), "Data Engineer");
    expect(await screen.findByText("This level is gone.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Job name" })).toHaveValue("");
  });

  it("stays to say why a job was refused after the reader clicked elsewhere", async () => {
    let answer: (value: unknown) => void = () => {};
    mockCreateRole.mockReturnValue(new Promise((resolve) => { answer = resolve; }));
    show([engineering], { levels: [MID], unused: false, version: "v1" });
    fireEvent.click(await screen.findByRole("button", { name: "Add a job to Engineering" }));
    enter(screen.getByRole("textbox", { name: "Job name" }), "Data Engineer");
    fireEvent.blur(screen.getByRole("textbox", { name: "Job name" }));
    answer({ status: ActionStatus.ERROR, errorMessage: "This family already has it." });
    expect(await screen.findByText("This family already has it.")).toBeInTheDocument();
  });

  it("stays on Escape while a job is being saved, to say if it is refused", async () => {
    let answer: (value: unknown) => void = () => {};
    mockCreateRole.mockReturnValue(new Promise((resolve) => { answer = resolve; }));
    show([engineering], { levels: [MID], unused: false, version: "v1" });
    fireEvent.click(await screen.findByRole("button", { name: "Add a job to Engineering" }));
    const field = screen.getByRole("textbox", { name: "Job name" });
    enter(field, "Data Engineer");
    fireEvent.keyDown(field, { key: "Escape" });
    await waitFor(() => expect(mockCreateRole).toHaveBeenCalled());
    answer({ status: ActionStatus.ERROR, errorMessage: "This family already has it." });
    expect(await screen.findByText("This family already has it.")).toBeInTheDocument();
  });

  it("gives a refused name back to be corrected", async () => {
    mockCreateRole.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "This family already has it." });
    show([engineering], { levels: [MID], unused: false, version: "v1" });

    fireEvent.click(await screen.findByRole("button", { name: "Add a job to Engineering" }));
    enter(screen.getByRole("textbox", { name: "Job name" }), "Backend Engineer");
    expect(await screen.findByText("This family already has it.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Job name" })).toHaveValue("Backend Engineer");
  });

  it("turns into what is archived: a job by its family, a family with what it holds", async () => {
    const clerk = { ...engineering.jobs[0], id: "c1", name: "Clerk", archived: true, archivedAt: "2025-11-03T10:00:00", archivedByName: null };
    const closed: JobFamily = { ...engineering, id: "f2", name: "Closed", archived: true, archivedAt: "2025-11-04T10:00:00", archivedByName: "Lena Novak" };
    show([{ ...engineering, jobs: [...engineering.jobs, clerk] }, closed], { levels: [MID], unused: false, version: "v1" });
    fireEvent.click(await screen.findByRole("button", { name: /Archived\s*2/ }));
    expect(screen.queryByRole("button", { name: "Edit levels" })).toBeNull();
    const cells = (row: HTMLElement) => within(row).getAllByRole("cell").map((cell) => cell.textContent);
    const [job, family] = screen.getAllByRole("row").slice(1);
    expect(cells(job).slice(0, 4)).toEqual(["Clerk", "Engineering", "", "3 Nov 2025"]);
    expect(cells(family).slice(0, 2)).toEqual(["Closed1 job", "—"]);

    mockGet.mockResolvedValue({ pausedRules: [], archivedJobs: [{ id: "b2", archivedWithFamily: true }, { id: "b9", archivedWithFamily: false }] });
    mockHold.mockResolvedValue(true);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Unarchive Closed" })));
    expect(mockHold).toHaveBeenCalledWith(expect.objectContaining({ kind: "JOB_FAMILY_UNARCHIVE", targetId: "f2", payload: { restoreJobIds: ["b2"] } }));

    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Unarchive Clerk" })));
    // Both in their places while Undo is still offered, before the server has applied it.
    expect(screen.queryByRole("button", { name: /Archived/ })).toBeNull();
    for (const name of ["Clerk", "Closed"]) expect(screen.getByText(name)).toBeInTheDocument();
  });

  it("brings no family back while what comes with it is not known", async () => {
    show([engineering, { ...engineering, id: "f2", name: "Closed", archived: true }], { levels: [MID], unused: false, version: "v1" });
    fireEvent.click(await screen.findByRole("button", { name: /Archived\s*1/ }));
    mockGet.mockRejectedValue(new Error("down"));
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Unarchive Closed" })));
    expect(mockHold).not.toHaveBeenCalled();
  });

  it("starts with the levels, and goes on to the first family", async () => {
    mockSaveLevels.mockResolvedValue(ok({ levels: [], unused: false, version: "v1" }));
    show([], { levels: [], unused: false, version: "v1" });

    fireEvent.click(await screen.findByRole("button", { name: "Head" }));
    fireEvent.click(screen.getByRole("button", { name: "Add your own" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Level name" }), { target: { value: "Fellow" } });
    fireEvent.click(screen.getByRole("button", { name: "Save levels" }));

    await waitFor(() => expect(mockSaveLevels).toHaveBeenCalledWith({
      levels: ["Junior", "Mid", "Senior", "Lead", "Fellow"].map((name) => ({ name })),
      removed: [],
      version: "v1",
    }));
    expect(await screen.findByRole("textbox", { name: "Family name" })).toBeInTheDocument();
  });

  it("goes on to the first family though the saved levels arrive before the families do", async () => {
    show([], { levels: [], unused: false, version: "v1" });
    await screen.findByRole("button", { name: "Save levels" });
    let families: () => void = () => {};
    mockGet.mockImplementation((path: string) =>
      path === "/job-family"
        ? new Promise((resolve) => { families = () => resolve([]); })
        : Promise.resolve({ levels: [MID], unused: false, version: "v2" }));
    mockSaveLevels.mockResolvedValue(ok({ levels: [MID], unused: false, version: "v2" }));
    fireEvent.click(screen.getByRole("button", { name: "Save levels" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Save levels" })).not.toBeInTheDocument());
    await act(async () => families());
    expect(await screen.findByRole("textbox", { name: "Family name" })).toBeInTheDocument();
  });

  it("does not ask for levels again once the company said it has none", async () => {
    show([], { levels: [], unused: true, version: "v1" });
    expect(await screen.findByText("No families yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add levels" })).toBeInTheDocument();
  });

  it("leaves out what a reader may not do", async () => {
    mockMay.mockImplementation(({ action }: { action: string }) => action === "VIEW");
    show([engineering], { levels: [MID, SENIOR], unused: false, version: "v1" });
    await screen.findByRole("link", { name: "Backend Engineer" });
    for (const name of [/Add family/, /Add a role/, /Edit levels/, /Open Senior/, /Actions for/, /Export/]) {
      expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
    }
  });
});

describe("the levels window", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMay.mockReturnValue(true);
  });
  const open = async () => {
    show([engineering], { levels: [MID, SENIOR], unused: false, version: "v1" });
    fireEvent.click(await screen.findByRole("button", { name: "Edit levels" }));
    return screen.getByRole("dialog");
  };

  it("asks before taking away a level people are on, and sends the whole ladder", async () => {
    mockSaveLevels.mockResolvedValue(ok({ levels: [SENIOR], unused: false, version: "v1" }));
    const dialog = await open();
    fireEvent.click(within(dialog).getByRole("button", { name: "Remove Mid" }));
    expect(screen.getByText(/6 people are on this level/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove level" }));
    fireEvent.change(within(dialog).getByRole("textbox", { name: "Level name" }), { target: { value: "Expert" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() => expect(mockSaveLevels).toHaveBeenCalledWith({ levels: [{ id: "l3", name: "Expert" }], removed: ["l2"], version: "v1" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("refuses two levels of one name before asking the server", async () => {
    const dialog = await open();
    fireEvent.change(within(dialog).getAllByRole("textbox", { name: "Level name" })[1], { target: { value: " mid " } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(within(dialog).getByText("Two levels have the same name.")).toBeInTheDocument();
    expect(mockSaveLevels).not.toHaveBeenCalled();
  });
});
