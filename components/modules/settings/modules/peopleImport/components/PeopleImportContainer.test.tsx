import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { PeopleImportDTO, PeopleImportRowDTO } from "@/api/modules/peopleImport/dto";
import { ServerError } from "@/components/clients/exceptions";
import { PeopleImportContainer } from "./PeopleImportContainer";

const get = jest.fn();
const fetchFile = jest.fn();
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get, fetch: fetchFile } }),
}));
const actions = {
  updatePeopleImportAction: jest.fn(),
  editPeopleImportRowsAction: jest.fn(),
  checkPeopleImportsAction: jest.fn(),
  applyPeopleImportsAction: jest.fn(),
  invitePeopleImportAction: jest.fn(),
  discardPeopleImportsAction: jest.fn(),
};
jest.mock("@/components/modules/settings/modules/peopleImport/actions", () =>
  Object.fromEntries(
    ["updatePeopleImportAction", "editPeopleImportRowsAction", "checkPeopleImportsAction", "applyPeopleImportsAction", "invitePeopleImportAction", "discardPeopleImportsAction"]
      .map((name) => [name, (input: unknown) => (actions as Record<string, jest.Mock>)[name](input)]),
  ));
let demo = false;
jest.mock("@/components/modules/demo", () => ({ useIsDemo: () => demo }));
jest.mock("@/components/auth/PermissionGate", () => ({ PermissionGate: () => null }));
jest.mock("@/components/ui/SearchableSelect", () => jest.requireActual("@/test/searchableSelectMock"));

const file = (over: Partial<PeopleImportDTO>): PeopleImportDTO => ({
  id: "people", batchId: "b1", kind: "PEOPLE_CREATE", version: 3, fileName: "people.csv", fileFormat: "CSV", status: "CHECKED",
  headers: ["First", "Last", "Mail"], mapping: { 0: "sys:first_name", 1: "sys:last_name", 2: "sys:email" },
  dateFormat: "ISO", decimalSeparator: "DOT", inviteAfter: false, rowCount: 58, errorRowCount: 0, startLaterCount: 0,
  withoutEmailCount: 0, createdCount: 0, failedCount: 0, invitedCount: 0, processedCount: 0, unchangedCount: 0, summary: {},
  errorDetail: null,
  fields: [
    { id: "sys:first_name", header: "First name", required: true },
    { id: "sys:last_name", header: "Last name", required: true },
    { id: "sys:email", header: "Work email", required: false },
  ],
  dateFormats: [], canInvite: false, createdAt: "2026-01-01T00:00:00Z", checkedAt: "2026-01-01T00:00:00Z", finishedAt: null,
  lastEditedByName: null, lastEditedAt: null, ...over,
});
const balances = (over: Partial<PeopleImportDTO> = {}) => file({
  id: "balances", kind: "LEAVE_BALANCES", fileName: "balances.csv", rowCount: 60, headers: ["Mail", "Leave", "Days"],
  mapping: { 0: "bal:email", 1: "bal:leave_type", 2: "bal:balance" },
  fields: [
    { id: "bal:email", header: "Work email", required: true },
    { id: "bal:leave_type", header: "Leave type", required: true },
    { id: "bal:balance", header: "Balance", required: true },
  ],
  ...over,
});
const row = (over: Partial<PeopleImportRowDTO>): PeopleImportRowDTO => ({
  rowNumber: 12, name: "Mia Fischer", status: "PENDING", userId: null, objectId: null, cells: ["Mia", "Fischer", "mia@acme"], preview: null, errors: [], ...over,
});

let current: PeopleImportDTO[];
let rows: Record<string, PeopleImportRowDTO[]>;
let batches: Record<string, PeopleImportDTO[]>;
const done = (files: PeopleImportDTO[]) => Promise.resolve({ status: "SUCCESS", data: files });

const show = async () => {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <PeopleImportContainer />
    </QueryClientProvider>,
  );
  await waitFor(() => expect(screen.queryByRole("status", { name: "Loading" })).not.toBeInTheDocument());
};

beforeEach(() => {
  jest.clearAllMocks();
  demo = false;
  current = [];
  rows = {};
  batches = {};
  get.mockImplementation(async (url: string) => {
    if (url.endsWith("/batches/current")) return current;
    if (url.endsWith("/unfinished")) return undefined;
    if (url.endsWith("/kinds")) return ["ORG_STRUCTURE", "PEOPLE_CREATE", "LEAVE_BALANCES", "PAST_LEAVES"];
    const listed = /people-imports\/([^/]+)\/rows/.exec(url);
    if (listed) return rows[listed[1]] ?? [];
    return Object.values(batches)[0] ?? [];
  });
});

const drop = async (...names: string[]) => {
  await act(async () => {
    fireEvent.change(screen.getByTestId("import-files"), { target: { files: names.map((name) => new File(["a,b"], name)) } });
  });
};
const answer = (...results: unknown[]) => ({ json: async () => results });

describe("dropping files", () => {
  it("offers the four templates in the order they go in", async () => {
    await show();
    expect(screen.getAllByRole("button", { name: /^Template: / }).map((one) => one.getAttribute("aria-label")))
      .toEqual(["Template: Structure", "Template: People", "Template: Leave balances", "Template: Leave history"]);
  });

  it("sends every file into one batch, checks it and shows what was found", async () => {
    batches.b1 = [file({ checkedAt: null, status: "UPLOADED" }), balances({ checkedAt: null, status: "UPLOADED" })];
    fetchFile.mockResolvedValue(answer({ fileName: "x", file: file({}), code: null, params: null }));
    actions.checkPeopleImportsAction.mockImplementation(() => done([file({}), balances()]));
    await show();
    await drop("people.csv", "balances.csv");
    expect(await screen.findByText("noddo found all this")).toBeInTheDocument();
    const urls = fetchFile.mock.calls.map(([url]) => url);
    expect(urls).toHaveLength(2);
    expect(new Set(urls).size).toBe(1);
    await waitFor(() => expect(actions.checkPeopleImportsAction).toHaveBeenCalledTimes(1));
  });

  it("keeps a file it could not read in sight, and goes on without it", async () => {
    fetchFile
      .mockResolvedValueOnce(answer({ fileName: "people.csv", file: file({}), code: null, params: null }))
      .mockResolvedValueOnce(answer({ fileName: "scan.csv", file: null, code: "IMP00006", params: [] }));
    batches.b1 = [file({})];
    await show();
    await drop("people.csv", "scan.csv");
    expect(await screen.findByRole("button", { name: "Remove scan.csv" })).toBeInTheDocument();
    expect(screen.queryByText("noddo found all this")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Go on without it" }));
    expect(await screen.findByText("noddo found all this")).toBeInTheDocument();
  });

  it("gives up what was read when other files are chosen instead", async () => {
    fetchFile
      .mockResolvedValueOnce(answer({ fileName: "people.csv", file: file({}), code: null, params: null }))
      .mockResolvedValueOnce(answer({ fileName: "scan.csv", file: null, code: "IMP00006", params: [] }));
    actions.discardPeopleImportsAction.mockResolvedValue({ status: "SUCCESS", data: undefined });
    await show();
    await drop("people.csv", "scan.csv");
    fireEvent.click(await screen.findByRole("button", { name: "Choose other files" }));
    expect(screen.getByText("Drop your files")).toBeInTheDocument();
    const batchId = /batches\/([^/]+)\/files/.exec(fetchFile.mock.calls[0][0])?.[1];
    await waitFor(() => expect(actions.discardPeopleImportsAction).toHaveBeenCalledWith(batchId));
  });

  it("sends a file that did not upload again", async () => {
    fetchFile
      .mockRejectedValueOnce(new ServerError("down", { status: 502 }))
      .mockResolvedValueOnce(answer({ fileName: "people.csv", file: file({}), code: null, params: null }));
    batches.b1 = [file({})];
    await show();
    await drop("people.csv");
    expect(await screen.findByText("Didn’t upload")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try people.csv again" }));
    expect(await screen.findByText("noddo found all this")).toBeInTheDocument();
  });

  it("asks what is in a file whose columns it does not know, and sends it as that", async () => {
    fetchFile.mockResolvedValue(answer({ fileName: "odd.csv", file: null, code: "IMP00121", params: [] }));
    await show();
    await drop("odd.csv");
    expect(await screen.findByRole("combobox", { name: "What is in odd.csv" })).toBeInTheDocument();
    expect(screen.queryByText("noddo found nothing to bring in")).not.toBeInTheDocument();
  });

  it("says nothing was found when every file is empty", async () => {
    fetchFile.mockResolvedValue(answer({ fileName: "empty.csv", file: null, code: "IMP00008", params: [] }));
    await show();
    await drop("empty.csv");
    fireEvent.click(await screen.findByRole("button", { name: "Choose other files" }));
    expect(screen.getByText("Drop your files")).toBeInTheDocument();
  });

  it("does not send a file over the limit", async () => {
    await show();
    const big = new File(["x"], "big.csv");
    Object.defineProperty(big, "size", { value: 6 * 1024 * 1024 });
    await act(async () => {
      fireEvent.change(screen.getByTestId("import-files"), { target: { files: [big] } });
    });
    expect(await screen.findByText("The file is larger than 5 MB.")).toBeInTheDocument();
    expect(fetchFile).not.toHaveBeenCalled();
  });

  it("says that a demo company imports no people", async () => {
    demo = true;
    await show();
    expect(screen.getByText(/A demo company imports no people/)).toBeInTheDocument();
  });
});

describe("what was found", () => {
  it("brings every file in with the version that was read", async () => {
    current = [file({}), balances({ version: 7 })];
    actions.applyPeopleImportsAction.mockImplementation(() => done([file({ status: "APPLYING" }), balances({ status: "QUEUED" })]));
    await show();
    fireEvent.click(screen.getByRole("button", { name: "Bring it in" }));
    expect(await screen.findByText("Bringing it in")).toBeInTheDocument();
    expect(actions.applyPeopleImportsAction).toHaveBeenCalledWith({ batchId: "b1", versions: { people: 3, balances: 7 } });
  });

  it("opens what needs a fix instead of bringing it in", async () => {
    current = [file({ status: "MAPPED", errorRowCount: 3 })];
    rows.people = [row({ errors: [{ column: 2, columnHeader: "Mail", code: "IMP00204", params: ["mia@acme"] }] })];
    actions.editPeopleImportRowsAction.mockImplementation(() => done([file({})]));
    await show();
    fireEvent.click(screen.getByRole("button", { name: "Bring it in" }));
    expect(actions.applyPeopleImportsAction).not.toHaveBeenCalled();
    expect(await screen.findByText("3 of 58 people need a fix")).toBeInTheDocument();

    const cell = await screen.findByRole("button", { name: "Work email, row 12: mia@acme" });
    fireEvent.click(cell);
    const input = screen.getByRole("textbox", { name: /Work email, row 12/ });
    fireEvent.change(input, { target: { value: "mia@acme.com" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(actions.editPeopleImportRowsAction).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Check again" }));
    expect(await screen.findByText("noddo found all this")).toBeInTheDocument();
    expect(actions.editPeopleImportRowsAction).toHaveBeenCalledWith({
      batchId: "b1", id: "people", body: { version: 3, edits: [{ rowNumber: 12, column: 2, value: "mia@acme.com" }], removeRows: [] },
    });
  });

  it("asks for the policies of balances that have none before anything comes in", async () => {
    const need = { key: "annual", leaveType: "Annual leave", policy: "", newLeaveType: true, people: 58, yearlyDays: "20", mayMake: true, suggested: "NEW", choice: null };
    current = [balances({ status: "MAPPED", errorRowCount: 58, summary: { policies: [need], policyOptions: [] } })];
    actions.updatePeopleImportAction.mockImplementation(() => done([balances({ summary: { policies: [{ ...need, choice: "NEW" }] } })]));
    await show();
    expect(screen.queryByText(/rows need a fix/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Bring it in" }));
    expect(screen.getByText("58 people · 20 days a year")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Make policies and continue" }));
    expect(await screen.findByText("noddo found all this")).toBeInTheDocument();
    expect(actions.updatePeopleImportAction).toHaveBeenCalledWith({ batchId: "b1", id: "balances", body: { version: 3, policyChoices: { annual: "NEW" } } });
  });

  it("asks for a required column nobody filled before showing anything", async () => {
    current = [file({ status: "UPLOADED", checkedAt: null, mapping: { 0: "sys:first_name" } })];
    await show();
    expect(screen.getByText("Match the columns")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(actions.updatePeopleImportAction).not.toHaveBeenCalled();
    expect(actions.checkPeopleImportsAction).not.toHaveBeenCalled();
  });

  it("shows balances by person and kind of leave, with the names the people file gives", async () => {
    current = [file({}), balances({ rowCount: 2 })];
    rows.people = [row({ cells: ["Mia", "Fischer", "Mia@acme.com"] })];
    rows.balances = [
      row({ rowNumber: 2, name: "mia@acme.com", cells: ["mia@acme.com", "Annual", "12"], preview: { target: "12", unit: "DAYS", asOf: "2026-01-01" } }),
      row({ rowNumber: 3, name: "mia@acme.com", cells: ["mia@acme.com", "Sick", "1"], preview: { target: "1", unit: "DAYS", asOf: "2026-01-01" } }),
    ];
    actions.editPeopleImportRowsAction.mockImplementation(() => done(current));
    await show();
    fireEvent.click(screen.getByRole("button", { name: "Look at balances.csv" }));
    const table = await screen.findByRole("table");
    expect(await within(table).findByText("Mia Fischer")).toBeInTheDocument();
    expect(within(table).getAllByRole("row")).toHaveLength(2);
    fireEvent.click(within(table).getByRole("button", { name: "Balance, row 2: 12 days" }));
    const input = within(table).getByRole("textbox");
    expect(input).toHaveValue("12");
    fireEvent.change(input, { target: { value: "14" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(actions.editPeopleImportRowsAction).toHaveBeenCalledWith(
      expect.objectContaining({ id: "balances", body: { version: 3, edits: [{ rowNumber: 2, column: 2, value: "14" }], removeRows: [] } })));
  });

  it("starts over only once asked", async () => {
    current = [file({})];
    actions.discardPeopleImportsAction.mockResolvedValue({ status: "SUCCESS", data: undefined });
    await show();
    fireEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(actions.discardPeopleImportsAction).not.toHaveBeenCalled();
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Start over" }));
    expect(await screen.findByText("Drop your files")).toBeInTheDocument();
    expect(actions.discardPeopleImportsAction).toHaveBeenCalledWith("b1");
  });
});

describe("the end", () => {
  it("says what came in, and offers to bring in more", async () => {
    current = [file({ status: "COMPLETED", createdCount: 58 })];
    await show();
    expect(screen.getByText("Your company is in")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open people" })).toHaveAttribute("href", "/organization/people");
    fireEvent.click(screen.getByRole("button", { name: "Bring in more" }));
    expect(screen.getByText("Drop your files")).toBeInTheDocument();
  });

  it("does not call a stopped import done", async () => {
    current = [file({ status: "COMPLETED", createdCount: 58 }), balances({ status: "FAILED" })];
    await show();
    expect(screen.getByText("Not everything came in")).toBeInTheDocument();
    expect(screen.getByText("balances.csv did not come in")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download the rows of balances.csv that did not come in" })).toBeInTheDocument();
  });
});
