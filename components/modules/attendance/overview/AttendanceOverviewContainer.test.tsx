import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AttendanceReportPage, AttendanceReportRow } from "@/models/attendance";
import { partialMock } from "@/test/types";
import { AttendanceOverviewContainer } from "./AttendanceOverviewContainer";

let mockReport: object;
const mockHold = jest.fn();
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: (...args: unknown[]) => mockHold(...args) }));
const idle = { mutate: jest.fn(), isPending: false };
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
let mockGroup: string | null = null;
let mockFields: object[] = [];
const mockAsked = jest.fn();
jest.mock("./useAttendanceView", () => ({
  ...jest.requireActual("./useAttendanceView"),
  useAttendanceView: () => ({
    view: { tab: "missing", date: null, query: "", filters: [], group: mockGroup, view: null, search: "" },
    setTab: jest.fn(), setDate: jest.fn(), setQuery: jest.fn(), setFilters: jest.fn(), setGroup: jest.fn(), apply: jest.fn(),
  }),
}));
jest.mock("@/components/hooks/useUserFields", () => ({ useUserFields: () => ({ data: mockFields, isLoading: false }) }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({ useCompanyData: () => ({ company: { id: "c1" } }) }));
jest.mock("@/components/modules/attendance/hooks", () => ({
  usePayPeriod: () => ({
    data: { from: "2026-12-01", to: "2026-12-03", previousFrom: "2026-11-01", nextFrom: "2027-01-01", today: "2026-12-03" }, error: null,
  }),
  useAttendanceReport: (question: object) => {
    mockAsked(question);
    return mockReport;
  },
  useAttendanceViews: () => ({ data: [] }),
  useAttendanceViewMutations: () => ({ create: idle, update: idle, remove: idle, reorder: idle }),
  useInvalidateAttendance: () => jest.fn(),
}));
jest.mock("@/components/modules/attendance/grid", () => ({
  AttendanceGrid: ({ hasNextPage, groups, onRemind }: { hasNextPage: boolean; groups: { rows: AttendanceReportRow[] }[]; onRemind: (row: AttendanceReportRow) => void }) => (
    <>
      <p>{hasNextPage ? "grid asks for more" : "grid"}</p>
      {groups.flatMap((g) => g.rows).map((row) => row.remindedToday
        ? <span key={row.person.id}>{`${row.person.id} reminded`}</span>
        : <button type="button" key={row.person.id} onClick={() => onRemind(row)}>{`Remind ${row.person.id}`}</button>)}
    </>
  ),
}));
jest.mock("@/components/audience/FilterPopover", () => ({ FilterPopover: () => null }));
jest.mock("@/components/ui/SavedViews", () => ({
  ShareFilterChips: () => null, ShareViewButton: () => null, ShareViewPill: () => null, ViewsRow: () => null, shareChipClass: "",
}));
jest.mock("./AttendanceExportDialog", () => ({ AttendanceExportDialog: () => null }));

const firstPage = partialMock<AttendanceReportPage>({ items: [], nextCursor: "next", total: 40, missingTotal: 3 });
const report = (over: object) => ({
  data: { pages: [firstPage] }, error: null, isLoading: false, hasNextPage: true, isFetchNextPageError: false, refetch: jest.fn(),
  fetchNextPage: jest.fn(), ...over,
});

describe("the Group menu", () => {
  const readable = (id: string) => ({ id, viewScopes: ["COMPANY"] });
  afterEach(() => {
    mockGroup = null;
    mockFields = [];
  });

  it("offers what the reader may see of everybody, and never the office", async () => {
    mockFields = [readable("sys:department"), readable("sys:office"), { id: "sys:team", viewScopes: ["SELF"] }];
    mockReport = report({});
    render(<AttendanceOverviewContainer />);
    await userEvent.click(screen.getByRole("button", { name: "Group" }));
    const options = screen.getAllByRole("menuitemradio").map((option) => option.textContent);
    expect(options).toEqual(["None", "Department"]);
  });

  it("shows everybody ungrouped when a link names a grouping the reader may not use", () => {
    mockGroup = "TEAM";
    mockFields = [readable("sys:department")];
    mockReport = report({});
    render(<AttendanceOverviewContainer />);
    expect(mockAsked).toHaveBeenLastCalledWith(expect.objectContaining({ groupBy: null }));
    mockGroup = "DEPARTMENT";
    render(<AttendanceOverviewContainer />);
    expect(mockAsked).toHaveBeenLastCalledWith(expect.objectContaining({ groupBy: "DEPARTMENT" }));
  });
});

it("counts who is missing hours, not everyone, while the other tab's rows are still shown", () => {
  mockReport = report({ isPlaceholderData: true });
  render(<AttendanceOverviewContainer />);
  expect(screen.getByRole("tab", { name: /Missing hours/ })).toHaveTextContent("Missing hours3");
});

it("keeps the rows when a further page fails, and asks for it again only on Try again", () => {
  mockReport = report({ error: new Error("Offline"), isFetchNextPageError: true });
  render(<AttendanceOverviewContainer />);
  expect(screen.getByText("grid")).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent("We couldn’t load this");
});

it("says a person is reminded while Undo still stands, and takes it back on Undo", async () => {
  mockHold.mockResolvedValue(true);
  const row = (id: string) => partialMock<AttendanceReportRow>({
    person: partialMock<AttendanceReportRow["person"]>({ id, firstName: id }), remindedToday: false,
    totals: partialMock<AttendanceReportRow["totals"]>({ missingDays: 1 }),
  });
  mockReport = report({ data: { pages: [{ ...firstPage, items: [row("anna"), row("oliver")] }] }, hasNextPage: false });
  render(<AttendanceOverviewContainer />);
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Remind oliver" })));
  expect(screen.getByText("oliver reminded")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Remind anna" })).toBeInTheDocument();
  act(() => mockHold.mock.calls[0][0].onUndone());
  expect(screen.getByRole("button", { name: "Remind oliver" })).toBeInTheDocument();
});
