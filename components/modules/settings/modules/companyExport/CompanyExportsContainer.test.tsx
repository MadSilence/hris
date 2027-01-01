import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { CompanyExportDTO, CompanyExportsDTO } from "@/api/modules/companyExport/dto";
import { CompanyExportsContainer } from "./CompanyExportsContainer";

let list: { data?: CompanyExportsDTO; error?: Error | null; refetch: jest.Mock };
const create = jest.fn();
const retry = jest.fn();
const download = jest.fn();
const peopleAsked = jest.fn();

jest.mock("./useCompanyExports", () => ({
  useCompanyExports: () => list,
  useCompanyExportPeople: (filters: unknown[]) => {
    peopleAsked(filters);
    return { data: { count: filters.length > 0 ? 5 : 58 } };
  },
  useCreateCompanyExport: () => ({ mutate: create, isPending: false, error: null }),
  useRetryCompanyExport: () => ({ mutate: retry, isPending: false }),
  useDownloadCompanyExport: () => ({ mutate: download, isPending: false }),
}));
const showSuccess = jest.fn();
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: (text: string) => showSuccess(text) }));
jest.mock("@/components/hooks/useUserFields", () => ({ useUserFields: () => ({ data: [], isLoading: false }) }));
jest.mock("@/components/audience/hooks/useFilterValueLabel", () => ({
  useFilterValueLabel: (_field: unknown, _dto: unknown, filter: { value: string }) => filter.value,
}));
jest.mock("@/components/audience/FilterPopover", () => ({
  FilterPopover: ({ onChange }: { onChange: (next: unknown[]) => void }) => (
    <button type="button" onClick={() => onChange([{ field: "sys:office", op: "eq", value: "o1" }])}>Filter</button>
  ),
}));
jest.mock("@/components/modules/settings/modules/importExport/ImportExportPage", () => ({
  ImportExportPage: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const row = (over: Partial<CompanyExportDTO>): CompanyExportDTO => ({
  id: "e1", sections: ["PEOPLE"], everything: false, filters: [], filtered: false, period: "THIS_YEAR", format: "XLSX", status: "READY",
  madeBy: { id: "u1", name: "Lena Novak", avatarUrl: null }, requestedAt: "2025-12-12T10:00:00Z", expiresAt: null, mine: true,
  ...over,
});

const ALL: CompanyExportsDTO["sections"] = ["PEOPLE", "STRUCTURE", "JOBS", "PLACES", "TIME_OFF_POLICIES", "LEAVE", "TIMESHEETS", "ROLES"];
const show = (exports: CompanyExportDTO[], sections = ALL) => {
  list = { data: { sections, exports }, error: null, refetch: jest.fn() };
  render(<CompanyExportsContainer />);
};

beforeEach(() => jest.clearAllMocks());

describe("the list of exports", () => {
  it("offers the file to whoever made it and to nobody else", () => {
    show([row({ id: "mine" }), row({ id: "theirs", mine: false, sections: ["JOBS"] })]);
    const buttons = screen.getAllByRole("button", { name: /Download/ });
    expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]);
    expect(download).toHaveBeenCalledWith(expect.objectContaining({ id: "mine" }));
  });

  it("says what became of each, and lets the maker of a failed one try again", () => {
    show([
      row({ id: "a", status: "RUNNING" }),
      row({ id: "b", status: "EXPIRED" }),
      row({ id: "c", status: "FAILED" }),
      row({ id: "d", status: "FAILED", mine: false }),
    ]);
    expect(screen.getByText("Exporting…")).toBeInTheDocument();
    expect(screen.getByText("Expired")).toBeInTheDocument();
    expect(screen.getAllByText("Couldn’t export")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: /Try again/ }));
    expect(retry).toHaveBeenCalledWith("c");
  });

  it("names what is in it and whom it is about", () => {
    show([
      row({ id: "a", sections: ALL, everything: true }),
      row({ id: "b", sections: ["LEAVE", "TIMESHEETS"], filtered: true, filters: [{ field: "sys:office", op: "eq", value: "Vilnius" }, { field: "sys:team", op: "eq", value: "Brand" }] }),
      row({ id: "c", filtered: true, filters: null }),
    ]);
    const [, everything, narrowed, hidden] = screen.getAllByRole("row");
    expect(within(everything).getByText("Everything")).toBeInTheDocument();
    expect(within(everything).getByText("Everyone")).toBeInTheDocument();
    expect(within(narrowed).getByText("Leave balances and history, Timesheets")).toBeInTheDocument();
    expect(within(narrowed).getByText("Vilnius · Brand")).toBeInTheDocument();
    expect(within(hidden).getByText("Some people")).toBeInTheDocument();
  });

  it("takes the server's word for everything, whatever the reader may export", () => {
    const butTimesheets = ALL.filter((section) => section !== "TIMESHEETS");
    show([row({ id: "a", sections: butTimesheets, everything: false }), row({ id: "b", sections: butTimesheets, everything: true })], butTimesheets);
    const [, partly, whole] = screen.getAllByRole("row");
    expect(within(partly).queryByText("Everything")).not.toBeInTheDocument();
    expect(within(whole).getByText("Everything")).toBeInTheDocument();
  });

  it("invites the first one, and says only that it could not load", () => {
    show([]);
    expect(screen.getByText("No exports yet")).toBeInTheDocument();
    list = { error: new Error("x"), refetch: jest.fn() };
    render(<CompanyExportsContainer />);
    expect(screen.getByText("We couldn’t load the exports")).toBeInTheDocument();
  });
});

describe("the window of a new export", () => {
  const open = () => fireEvent.click(screen.getByRole("button", { name: "New export" }));

  it("offers what the reader may export, with the large parts left out", () => {
    show([], ["PEOPLE", "LEAVE", "TIMESHEETS"]);
    open();
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    expect(screen.getByRole("checkbox", { name: "People and their details" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Timesheets" })).not.toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("Everyone · 58 people");
  });

  it("asks for the file as it is set, and says it started", async () => {
    show([]);
    open();
    fireEvent.click(screen.getByRole("checkbox", { name: "Jobs and levels" }));
    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    expect(screen.getByRole("status")).toHaveTextContent("5 people");
    fireEvent.click(screen.getByRole("radio", { name: "CSV" }));
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    expect(create).toHaveBeenCalledWith(
      {
        sections: ["PEOPLE", "STRUCTURE", "PLACES", "TIME_OFF_POLICIES", "LEAVE"],
        filters: [{ field: "sys:office", op: "eq", value: "o1" }],
        period: "THIS_YEAR",
        format: "csv",
      },
      expect.anything(),
    );
    create.mock.calls[0][1].onSuccess();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(showSuccess).toHaveBeenCalledWith("Export started");
  });

  it("asks for a period only where something is dated, and for people only where there are any", () => {
    show([], ["JOBS", "PLACES"]);
    open();
    expect(screen.queryByLabelText("Leave and timesheets for")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Filter" })).not.toBeInTheDocument();
  });

  it("says to choose something rather than asking for an empty file", () => {
    show([], ["JOBS"]);
    open();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    expect(create).not.toHaveBeenCalled();
    expect(screen.getByText("Choose what to export")).toBeInTheDocument();
  });
});
