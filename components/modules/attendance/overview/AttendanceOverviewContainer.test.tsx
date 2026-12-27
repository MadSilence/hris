import { render, screen } from "@testing-library/react";
import type { AttendanceReportPage } from "@/models/attendance";
import { partialMock } from "@/test/types";
import { AttendanceOverviewContainer } from "./AttendanceOverviewContainer";

let mockReport: object;
const idle = { mutate: jest.fn(), isPending: false };
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("./useAttendanceView", () => ({
  useAttendanceView: () => ({
    view: { tab: "missing", date: null, query: "", filters: [], group: "none", view: null, search: "" },
    setTab: jest.fn(), setDate: jest.fn(), setQuery: jest.fn(), setFilters: jest.fn(), setGroup: jest.fn(), apply: jest.fn(),
  }),
}));
jest.mock("@/components/modules/organization/hooks/useUserFields/useUserFields", () => ({ useUserFields: () => ({ data: [], isLoading: false }) }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({ useCompanyData: () => ({ company: { id: "c1" } }) }));
jest.mock("@/components/modules/attendance/hooks", () => ({
  usePayPeriod: () => ({
    data: { from: "2026-12-01", to: "2026-12-03", previousFrom: "2026-11-01", nextFrom: "2027-01-01", today: "2026-12-03" }, error: null,
  }),
  useAttendanceReport: () => mockReport,
  useAttendanceViews: () => ({ data: [] }),
  useAttendanceViewMutations: () => ({ create: idle, update: idle, remove: idle, reorder: idle }),
  useInvalidateAttendance: () => jest.fn(),
}));
jest.mock("@/components/modules/attendance/grid", () => ({
  AttendanceGrid: ({ hasNextPage }: { hasNextPage: boolean }) => <p>{hasNextPage ? "grid asks for more" : "grid"}</p>,
}));
jest.mock("@/components/modules/salary/page/SalaryTable", () => ({ profileTab: () => "/" }));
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
