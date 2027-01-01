import { act, fireEvent, render, screen } from "@testing-library/react";
import { partialMock } from "@/test/types";
import { ReportEditor } from "./ReportEditor";
import { useEditorDatasets } from "./useEditorDatasets";
import { draftReportInEditorAction } from "./ai/reportAiActions";

jest.mock("./useEditorDatasets", () => ({ useEditorDatasets: jest.fn() }));
jest.mock("./ai/reportAiActions", () => ({ draftReportInEditorAction: jest.fn() }));
jest.mock("@/components/providers/CompanyDataProvider/companyDataContext", () => ({
  useOptionalCompanyData: () => ({ company: { name: "Acme" } }),
}));
jest.mock("@/components/hooks/useUserFields", () => ({
  useUserFields: () => ({ data: [], isLoading: false }),
}));
const createReport = jest.fn();
jest.mock("../hooks", () => ({
  useCreateReport: () => ({ mutate: createReport, isPending: false }),
  useUpdateReport: () => ({ mutate: jest.fn(), isPending: false }),
  useReport: () => ({ data: undefined, error: null, refetch: jest.fn() }),
  useReportRun: () => ({ data: undefined, error: null, isFetching: false, refetch: jest.fn() }),
}));

type Datasets = ReturnType<typeof useEditorDatasets>;
const PEOPLE = {
  dataset: "PEOPLE",
  fields: [],
  measures: [{ id: "headcount", label: "Headcount", kind: "STOCK", percent: false }],
};

const datasets = (patch: Partial<Datasets> = {}) =>
  jest.mocked(useEditorDatasets).mockReturnValue(
    partialMock<Datasets>({ datasets: [PEOPLE] as unknown as Datasets["datasets"], isLoading: false, error: null, refetch: jest.fn(), ...patch }),
  );

const open = (onClose = jest.fn()) => {
  render(<ReportEditor open source={{ kind: "scratch" }} onClose={onClose} />);
  return onClose;
};

describe("ReportEditor", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    createReport.mockReset();
  });
  afterEach(() => jest.useRealTimers());

  it("a blank report asks what to count, and is a draft without a name", () => {
    datasets();
    open();
    expect(screen.getByText("Choose what to count")).toBeInTheDocument();
    expect(screen.getByText("Draft")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save report" })).not.toBeInTheDocument();
  });

  it("shows nothing for two seconds while it loads, then the skeleton", () => {
    datasets({ isLoading: true });
    open();
    expect(screen.queryByTestId("editor-skeleton")).not.toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId("editor-skeleton")).toBeInTheDocument();
  });

  it("a failed load says so and offers Try again", () => {
    const refetch = jest.fn();
    datasets({ error: new Error("down"), refetch });
    open();
    expect(screen.getByText("We couldn’t load this report")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalled();
  });

  it("closes at once when nothing changed", () => {
    datasets();
    const onClose = open();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("a report that cannot be saved yet closes without asking, though renamed", () => {
    datasets();
    const onClose = open();
    fireEvent.click(screen.getByRole("button", { name: /Rename/ }));
    const field = screen.getByRole("textbox", { name: "Report name" });
    fireEvent.change(field, { target: { value: "Our people" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(screen.getByText("Our people")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText("Save your changes?")).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalled();
  });

  it("noddo AI puts its draft on the report, unsaved, and Undo takes it back", async () => {
    jest.useRealTimers();
    datasets();
    jest.mocked(draftReportInEditorAction).mockResolvedValue({
      kind: "drafted",
      draft: {
        outcome: "draft",
        name: "People by office",
        message: "Here’s a draft: people by office.",
        definition: { dataset: "PEOPLE", shape: "AGGREGATE", measures: [{ id: "headcount" }], groupBy: [{ field: "sys:office" }], time: { mode: "LIVE" } },
      },
      conversationId: "c1",
    });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Describe it to noddo AI" }));
    expect(screen.getByText("Your report shows up here")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Headcount by office, end of last year" }));
    });

    expect(draftReportInEditorAction).toHaveBeenCalledWith("Headcount by office, end of last year", null, null);
    expect(screen.getByText("Here’s a draft: people by office.")).toBeInTheDocument();
    expect(screen.getByText("Drafted by AI — review before saving")).toBeInTheDocument();
    // Drafted, not saved: Save is the author's.
    expect(screen.getByRole("button", { name: "Save report" })).toBeInTheDocument();
    expect(createReport).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.queryByRole("button", { name: "Save report" })).not.toBeInTheDocument();
  });
});
