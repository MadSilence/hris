import * as React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReportShareDialog } from "./ReportShareDialog";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { partialMock } from "@/test/types";
import type {
  ReportDatasetDTO,
  ReportDefinition,
  ReportDTO,
  ReportPublicationDTO,
  ReportResult,
  ReportShareDTO,
  ReportSharePreviewDTO,
} from "@/api/modules/reports/dto";
import type { SearchResponse } from "@/models/search";

jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: jest.fn() }));
jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn(), showSuccess: jest.fn() }));
jest.mock("@/components/providers/CompanyDataProvider/companyDataContext", () => ({
  useOptionalCompanyData: () => ({ company: { name: "Acme" } }),
}));

jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "me", user: { firstName: "Kate", lastName: "Taylor", avatarUrl: null } }),
}));

let canManage = true;
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => canManage }));

const search = jest.fn<Promise<SearchResponse>, [unknown]>();
jest.mock("@/components/modules/search/services", () => ({ searchService: { search: (p: unknown) => search(p) } }));

// jsdom never loads an image, so Radix would keep the initials; the photo is drawn as soon as it is given.
jest.mock("@/components/desact/avatar", () => ({
  Avatar: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
  AvatarImage: ({ src }: { src?: string }) => <img src={src} alt="" />,
  AvatarFallback: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));
jest.mock("@/components/desact/dropdown-menu", () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => <div role="menu">{children}</div>,
  DropdownMenuItem: ({ children, onSelect }: { children: React.ReactNode; onSelect?: () => void }) => (
    <button type="button" role="menuitem" onClick={onSelect}>
      {children}
    </button>
  ),
  DropdownMenuSeparator: () => <hr />,
}));

jest.mock("@/components/ui/DatePicker", () => ({
  DatePicker: ({ ariaLabel, onChange, max }: { ariaLabel: string; onChange: (v: string) => void; max: string }) => (
    <button type="button" aria-label={ariaLabel} data-max={max} onClick={() => onChange("2027-02-01")}>
      pick
    </button>
  ),
}));

type Mutation = { mutate: jest.Mock; mutateAsync: jest.Mock; isPending: boolean };
const mutation = (): Mutation => ({ mutate: jest.fn(), mutateAsync: jest.fn(async () => undefined), isPending: false });

const state = {
  report: null as ReportDTO | null,
  shares: [] as ReportShareDTO[],
  publications: [] as ReportPublicationDTO[],
  preview: undefined as ReportSharePreviewDTO | undefined,
  dataset: undefined as ReportDatasetDTO | undefined,
  run: undefined as ReportResult | undefined,
  share: mutation(),
  update: mutation(),
  publish: mutation(),
  revoke: mutation(),
  restore: mutation(),
  changeEnd: mutation(),
  copyReady: mutation(),
};

jest.mock("@/components/modules/reports/hooks", () => ({
  useReport: (id: string | null) => ({ data: id ? state.report ?? undefined : undefined }),
  useCopyReadyReport: () => state.copyReady,
  useReportShares: (id: string | null) => ({ data: id ? state.shares : undefined, isLoading: false }),
  useReportSharePreview: () => ({ data: state.preview }),
  useReportPublications: () => ({ data: state.publications }),
  useReportDataset: () => ({ data: state.dataset, isLoading: false }),
  useSavedReportRun: () => ({ data: state.run }),
  useShareReport: () => state.share,
  useUpdateReportShare: () => state.update,
  usePublishReport: () => state.publish,
  useRevokeReportPublication: () => state.revoke,
  useRestoreReportPublication: () => state.restore,
  useChangeReportPublicationEnd: () => state.changeEnd,
}));

const definition = (over: Partial<ReportDefinition> = {}): ReportDefinition => ({
  dataset: "PEOPLE",
  shape: "AGGREGATE",
  groupBy: [{ field: "sys:department" }],
  measures: [{ id: "headcount" }],
  ...over,
});

const reportOf = (over: Partial<ReportDTO> = {}): ReportDTO => ({
  id: "r1",
  version: "v1",
  name: "Headcount by department",
  definition: definition(),
  level: "OWNER",
  ownerUserId: "me",
  ownerName: "Kate Taylor",
  ...over,
});

const shareOf = (over: Partial<ReportShareDTO>): ReportShareDTO => ({
  id: "s1",
  granteeType: "TEAM",
  granteeId: "t1",
  granteeName: "People team",
  permission: "VIEW",
  createdAt: "2026-12-01T10:00:00",
  ...over,
});

const livePublication: ReportPublicationDTO = {
  id: "p1",
  reportId: "r1",
  title: "Headcount by department",
  asOf: "2026-12-10",
  expiresAt: "2027-01-08T10:00:00",
  revokedAt: null,
  viewCount: 4,
  lastViewedAt: null,
  createdAt: "2026-12-09T10:00:00",
  publishedBy: "me",
  state: "LIVE",
};

const renderDialog = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ReportShareDialog reportId="r1" open onOpenChange={jest.fn()} />
    </QueryClientProvider>,
  );

const setClipboard = (writeText: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

beforeEach(() => {
  jest.clearAllMocks();
  canManage = true;
  Object.assign(state, {
    report: reportOf(),
    shares: [],
    publications: [],
    preview: undefined,
    dataset: undefined,
    run: undefined,
    share: mutation(),
    update: mutation(),
    publish: mutation(),
    revoke: mutation(),
    restore: mutation(),
    changeEnd: mutation(),
    copyReady: mutation(),
  });
});

describe("Share a report — people", () => {
  it("names the report, shows the owner as you, and who it is shared with", () => {
    state.shares = [shareOf({}), shareOf({ id: "s2", granteeType: "PERSON", granteeId: "u2", granteeName: "John Smith", permission: "EDIT" })];
    renderDialog();
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Share “Headcount by department”" })).toBeInTheDocument();
    expect(within(dialog).getByText("Kate Taylor")).toBeInTheDocument();
    expect(within(dialog).getByText("Owner")).toBeInTheDocument();
    expect(within(dialog).getByText("People team")).toBeInTheDocument();
    expect(within(dialog).getByText("John Smith")).toBeInTheDocument();
    // Each role menu lists both roles, so the trigger's word is one more of the row's own.
    expect(within(dialog).getAllByText("Can view")).toHaveLength(3);
    expect(within(dialog).getAllByText("Can edit")).toHaveLength(3);
  });

  it("shows a person's photo, not their initials, when they have one", () => {
    state.shares = [shareOf({ id: "s2", granteeType: "PERSON", granteeId: "u2", granteeName: "Aino Mäkinen", avatarUrl: "/uploads/aino.png" })];
    renderDialog();
    expect(screen.getByRole("dialog").querySelector('img[src="/uploads/aino.png"]')).not.toBeNull();
  });

  it("says under each grantee their job title, or how many people a group reaches", () => {
    state.shares = [
      shareOf({ memberCount: 6 }),
      shareOf({ id: "s2", granteeType: "PERSON", granteeId: "u2", granteeName: "John Smith", subtitle: "Recruiter" }),
    ];
    renderDialog();
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("6 people")).toBeInTheDocument();
    expect(within(dialog).getByText("Recruiter")).toBeInTheDocument();
  });

  it.each([
    ["PEOPLE", "PERSON"],
    ["TEAM", "TEAM"],
    ["DEPARTMENT", "DEPARTMENT"],
    ["ROLE", "ROLE"],
  ] as const)("adds a %s found by the field as a %s who can view", async (kind, granteeType) => {
    search.mockResolvedValue({ groups: [{ kind, total: 1, truncated: false, items: [{ id: "x1", title: "Found one" }] }] });
    renderDialog();
    const field = screen.getByRole("combobox", { name: "Add people, teams or roles" });
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: "fo" } });
    fireEvent.mouseDown(await screen.findByRole("option", { name: /Found one/ }));
    expect(state.share.mutate).toHaveBeenCalledWith(
      { id: "r1", body: { grantees: [{ granteeType, granteeId: "x1", permission: "VIEW" }] } },
      expect.anything(),
    );
    expect(search).toHaveBeenCalledWith({ q: "fo", kinds: ["PEOPLE", "TEAM", "DEPARTMENT", "ROLE"], limit: 5 });
  });

  it("does not offer the owner to themselves", async () => {
    search.mockResolvedValue({ groups: [{ kind: "PEOPLE", total: 1, truncated: false, items: [{ id: "me", title: "Kate Taylor" }] }] });
    renderDialog();
    const field = screen.getByRole("combobox");
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: "ka" } });
    expect(await screen.findByText("No one by that name")).toBeInTheDocument();
  });

  it("always says that each reader's numbers follow their own access", () => {
    renderDialog();
    expect(screen.getByText(/numbers count only the people they can see/)).toBeInTheDocument();
  });

  it("changes a role at once", () => {
    state.shares = [shareOf({})];
    renderDialog();
    fireEvent.click(screen.getByRole("menuitem", { name: "Can edit" }));
    expect(state.update.mutate).toHaveBeenCalledWith({ id: "r1", shareId: "s1", body: { permission: "EDIT" } }, expect.anything());
  });

  it("removes without asking, held on the server, and Undo brings the row back", async () => {
    state.shares = [shareOf({ permission: "EDIT" })];
    jest.mocked(holdWithUndo).mockResolvedValue(true);
    renderDialog();
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));
    expect(screen.queryByText("People team")).not.toBeInTheDocument();
    const held = jest.mocked(holdWithUndo).mock.calls[0][0];
    expect(held).toMatchObject({ kind: "REPORT_UNSHARE", targetId: "r1", payload: { shareId: "s1" }, message: "People team removed" });
    act(() => held.onUndone?.());
    expect(await screen.findByText("People team")).toBeInTheDocument();
    expect(state.share.mutateAsync).not.toHaveBeenCalled();
  });


  it("says who will not see which field, from the engine's preview", () => {
    state.shares = [shareOf({})];
    state.preview = {
      recipientCount: 6,
      noAccessCount: 1,
      noDatasetCount: 2,
      hiddenFields: [{ fieldId: "salary", label: "Salary", peopleCount: 4, sampleNames: [] }],
    };
    renderDialog();
    expect(screen.getByText("Not everyone will see everything")).toBeInTheDocument();
    expect(screen.getByText("4 people will not see Salary")).toBeInTheDocument();
    expect(screen.getByText("1 person cannot open reports at all")).toBeInTheDocument();
    expect(screen.getByText("2 people cannot open this report: they have no access to what it counts")).toBeInTheDocument();
  });

  it("says under a person who sees less that they see the numbers, not the people, and nothing under a team", () => {
    state.shares = [
      shareOf({ id: "s1", seesLess: null }),
      shareOf({ id: "s2", granteeType: "PERSON", granteeId: "u2", granteeName: "John Smith", firstName: "John", seesLess: true }),
      shareOf({ id: "s3", granteeType: "PERSON", granteeId: "u3", granteeName: "Ann Lee", firstName: "Ann", seesLess: false }),
    ];
    renderDialog();
    const notes = document.querySelectorAll("[data-slot='share-grantee-note']");
    expect(notes).toHaveLength(1);
    expect(notes[0]).toHaveTextContent("John will see the numbers, not who is behind them.");
  });

  it("shows no people part to someone who is not the owner", () => {
    state.report = reportOf({ level: "EDIT" });
    renderDialog();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });
});

describe("Share a report — the public link", () => {
  it("offers Create link only with MANAGE", () => {
    canManage = false;
    renderDialog();
    expect(screen.queryByRole("button", { name: "Create link" })).not.toBeInTheDocument();
  });

  it("creates a totals link in one click, with the report's fields", () => {
    renderDialog();
    expect(screen.getByText("For someone outside Acme. Totals only, no names.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Create link" }));
    expect(state.publish.mutate).toHaveBeenCalledWith(
      { id: "r1", body: { fields: ["sys:department"], confirmPeople: null, confirmSensitive: null } },
      expect.anything(),
    );
  });

  it("asks once before a link with names, in Share's place, and Cancel returns", async () => {
    state.report = reportOf({ definition: definition({ shape: "TABLE", groupBy: [], columns: ["sys:name"], measures: [] }) });
    state.run = partialMock<ReportResult>({ total: 6, rows: [] });
    renderDialog();
    expect(screen.getByText("For someone outside Acme. This report shows people’s names.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Create link" }));
    expect(state.publish.mutate).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "Create a link with names?" })).toBeInTheDocument();
    expect(screen.getByText("Anyone with the link will see the names of these 6 people.")).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.getByRole("combobox")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: "Create link" }));
    fireEvent.click(screen.getByRole("button", { name: "Create link with names" }));
    expect(state.publish.mutate).toHaveBeenCalledWith(
      { id: "r1", body: { fields: ["sys:name"], confirmPeople: true, confirmSensitive: null } },
      expect.anything(),
    );
  });

  it("asks the second yes for money and sensitive fields too", () => {
    state.report = reportOf({ definition: definition({ measures: [{ id: "avg", field: "sys:salary" }] }) });
    state.dataset = partialMock<ReportDatasetDTO>({
      fields: [
        partialMock({ id: "sys:department", label: "Department", type: "REF", sensitive: false }),
        partialMock({ id: "sys:salary", label: "Salary", type: "MONEY", sensitive: false }),
      ],
    });
    renderDialog();
    fireEvent.click(screen.getByRole("button", { name: "Create link" }));
    expect(screen.getByText("Anyone with the link will see Salary.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Create link with these fields" }));
    expect(state.publish.mutate).toHaveBeenCalledWith(
      { id: "r1", body: { fields: ["sys:department", "sys:salary"], confirmPeople: null, confirmSensitive: true } },
      expect.anything(),
    );
  });

  it("asks the second yes for a report whose measure is pay, with no money field", () => {
    state.report = reportOf({ definition: definition({ dataset: "SALARY", measures: [{ id: "monthly_salary" }] }) });
    renderDialog();
    fireEvent.click(screen.getByRole("button", { name: "Create link" }));
    expect(screen.getByText("Anyone with the link will see pay figures.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Create link with these fields" }));
    expect(state.publish.mutate).toHaveBeenCalledWith(
      { id: "r1", body: expect.objectContaining({ confirmSensitive: true }) },
      expect.anything(),
    );
  });

  it("shows a live link with its end and views, and copies the address the list carries", async () => {
    const written: string[] = [];
    setClipboard(async (text) => {
      written.push(text);
    });
    state.publish.mutate.mockImplementation((_input, options: { onSuccess: (p: unknown) => void }) => {
      options.onSuccess({ id: "p1", token: "tok", path: "/public/reports/tok", expiresAt: livePublication.expiresAt });
      state.publications = [{ ...livePublication, token: "tok", path: "/public/reports/tok" }];
    });
    const view = renderDialog();
    fireEvent.click(screen.getByRole("button", { name: "Create link" }));
    view.rerender(
      <QueryClientProvider client={new QueryClient()}>
        <ReportShareDialog reportId="r1" open onOpenChange={jest.fn()} />
      </QueryClientProvider>,
    );
    expect(screen.getByText("Public link is on")).toBeInTheDocument();
    expect(screen.getByText("Works until 8 Jan 2027 · 4 views")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Link copied"));
    expect(written[0]).toMatch(/\/report-link\/tok$/);
  });

  it("copies a link the list can rebuild, any time", async () => {
    const written: string[] = [];
    setClipboard(async (text) => {
      written.push(text);
    });
    state.publications = [{ ...livePublication, token: "rebuilt" }];
    renderDialog();
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(written[0]).toMatch(/\/report-link\/rebuilt$/));
  });

  it("says so when no address can be given", async () => {
    state.publications = [livePublication];
    renderDialog();
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(showError).toHaveBeenCalled());
  });

  it("turns the link off at once, and Undo turns it back on", async () => {
    state.publications = [livePublication];
    state.revoke.mutate.mockImplementation((_id, options: { onSuccess: () => void }) => options.onSuccess());
    renderDialog();
    fireEvent.click(screen.getByRole("menuitem", { name: "Turn off link" }));
    expect(state.revoke.mutate).toHaveBeenCalledWith("p1", expect.anything());
    const toast = jest.mocked(showUndoToast).mock.calls[0][0];
    expect(toast.message).toBe("Public link turned off");
    await toast.onUndo();
    expect(state.restore.mutateAsync).toHaveBeenCalledWith("p1");
  });

  it("changes the end date through the date picker", () => {
    state.publications = [livePublication];
    renderDialog();
    fireEvent.click(screen.getByRole("menuitem", { name: "Change the end date" }));
    fireEvent.click(screen.getByRole("button", { name: "The link’s end date" }));
    expect(state.changeEnd.mutate).toHaveBeenCalledWith(
      { publicationId: "p1", body: { expiresAt: "2027-02-01" } },
      expect.anything(),
    );
  });

  it("lets a reader without MANAGE copy someone else's live link but not change it", () => {
    canManage = false;
    state.publications = [{ ...livePublication, publishedBy: "someone-else" }];
    renderDialog();
    expect(screen.getByRole("button", { name: "Copy link" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Turn off link" })).not.toBeInTheDocument();
  });

  it("lets the publisher turn their own link off after losing MANAGE, but not change its end", () => {
    canManage = false;
    state.publications = [livePublication];
    renderDialog();
    expect(screen.getByRole("button", { name: "Copy link" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Change the end date" })).not.toBeInTheDocument();
    state.revoke.mutate.mockImplementation((_id, options: { onSuccess: () => void }) => options.onSuccess());
    fireEvent.click(screen.getByRole("menuitem", { name: "Turn off link" }));
    expect(state.revoke.mutate).toHaveBeenCalledWith("p1", expect.anything());
    expect(showUndoToast).not.toHaveBeenCalled();
    expect(showSuccess).toHaveBeenCalledWith("Public link turned off");
  });
});

describe("Share a ready report", () => {
  const ready = { key: "report.headcount-by-department", name: "Headcount by department", definition: definition() };
  const renderReady = () =>
    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <ReportShareDialog ready={ready} open onOpenChange={jest.fn()} />
      </QueryClientProvider>,
    );

  it("opens without making a copy, says the copy is the reader's own, and shows them as the owner", () => {
    renderReady();
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Share “Headcount by department”" })).toBeInTheDocument();
    expect(within(dialog).getByText("You share your own copy. The ready report stays as it is.")).toBeInTheDocument();
    expect(within(dialog).getByText("Kate Taylor")).toBeInTheDocument();
    expect(state.copyReady.mutate).not.toHaveBeenCalled();
  });

  it("makes the copy on the first person added, then shares the copy with them", async () => {
    state.copyReady.mutate.mockImplementation((_key, options: { onSuccess: (copy: ReportDTO) => void }) =>
      options.onSuccess(reportOf({ id: "copy1" })),
    );
    search.mockResolvedValue({ groups: [{ kind: "TEAM", total: 1, truncated: false, items: [{ id: "t9", title: "People team" }] }] });
    renderReady();
    const field = screen.getByRole("combobox", { name: "Add people, teams or roles" });
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: "pe" } });
    fireEvent.mouseDown(await screen.findByRole("option", { name: /People team/ }));
    expect(state.copyReady.mutate).toHaveBeenCalledWith("report.headcount-by-department", expect.anything());
    expect(state.share.mutate).toHaveBeenCalledWith(
      { id: "copy1", body: { grantees: [{ granteeType: "TEAM", granteeId: "t9", permission: "VIEW" }] } },
      expect.anything(),
    );
  });

  it("makes the copy on Create link, then the link on the copy", async () => {
    state.copyReady.mutate.mockImplementation((_key, options: { onSuccess: (copy: ReportDTO) => void }) =>
      options.onSuccess(reportOf({ id: "copy1" })),
    );
    renderReady();
    fireEvent.click(screen.getByRole("button", { name: "Create link" }));
    expect(state.copyReady.mutate).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(state.publish.mutate).toHaveBeenCalledWith(
        { id: "copy1", body: expect.objectContaining({ confirmPeople: null, confirmSensitive: null }) },
        expect.anything(),
      ),
    );
  });

  it("closes leaving nothing behind", () => {
    const onOpenChange = jest.fn();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ReportShareDialog ready={ready} open onOpenChange={onOpenChange} />
      </QueryClientProvider>,
    );
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(state.copyReady.mutate).not.toHaveBeenCalled();
  });
});
