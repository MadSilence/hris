import { fireEvent, render, screen, within } from "@testing-library/react";
import { aProcessSummary, aTemplateSummary } from "@/test/fixtures/lifecycleProcess";
import type { ProcessSummary, TemplateSummary } from "@/models/lifecycle";
import type { AccessAction, ResourceCode } from "@/models/access";
import { LifecyclePage } from "./LifecyclePage";

const replace = jest.fn();
let search = "";
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace }),
  usePathname: () => "/processes",
  useSearchParams: () => new URLSearchParams(search),
}));

let granted: string[] = [];
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-12-01" }));
jest.mock("@/components/auth/useAccess", () => ({
  useCanAccess: (resource: ResourceCode, action: AccessAction) => granted.includes(`${resource}:${action}`),
}));

let ongoing: ProcessSummary[] = [];
let finished: ProcessSummary[] = [];
let templates: TemplateSummary[] = [];
const query = <T,>(data: T) => ({ data, isLoading: false, error: null, refetch: jest.fn() });
jest.mock("@/components/modules/lifecycle/hooks", () => ({
  useLifecycleProcesses: (done: boolean) => query(done ? finished : ongoing),
  useLifecycleTemplates: () => query(templates),
}));
jest.mock("@/components/modules/lifecycle/start", () => ({
  StartProcessModal: ({ open }: { open: boolean }) => (open ? <div>start window</div> : null),
}));
jest.mock("./AddTemplateWindow", () => ({
  AddTemplateWindow: ({ open }: { open: boolean }) => (open ? <div>add template window</div> : null),
}));
jest.mock("./TemplatesTab", () => ({ TemplatesTab: () => <div>templates tab</div> }));
jest.mock("@/components/audience/FilterPopover", () => ({ FilterPopover: () => <button type="button">Filter</button> }));

const ADMIN = [
  "PEOPLE.LIFECYCLE_PROCESSES:VIEW",
  "PEOPLE.LIFECYCLE_PROCESSES:EDIT",
  "PEOPLE.LIFECYCLE_TEMPLATES:VIEW",
  "PEOPLE.LIFECYCLE_TEMPLATES:EDIT",
];

beforeEach(() => {
  replace.mockReset();
  search = "";
  granted = ADMIN;
  ongoing = [
    aProcessSummary({ id: "p1", target: { id: "anna", name: "Anna Miller" }, mine: true, myNextTask: { id: "t1", title: "Welcome lunch", dueDate: "2026-12-14" } }),
    aProcessSummary({ id: "p2", target: { id: "tom", name: "Tom Hall" } }),
    aProcessSummary({ id: "p3", type: "OFFBOARDING", target: { id: "emma", name: "Emma Brown" }, mine: true, managedByMe: true }),
  ];
  finished = [aProcessSummary({ id: "f1", status: "COMPLETED", closedAt: "2026-12-09T10:00:00Z" })];
  templates = [aTemplateSummary(), aTemplateSummary({ id: "tpl2" }), aTemplateSummary({ id: "old", archivedAt: "2026-11-02T10:00:00Z" })];
});

describe("the Lifecycle page", () => {
  it("opens the templates for whoever may read only those, with no tab to processes", () => {
    granted = ["PEOPLE.LIFECYCLE_TEMPLATES:VIEW"];
    render(<LifecyclePage />);
    expect(screen.getByText("templates tab")).toBeInTheDocument();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
  });

  it("counts the running processes and the templates in use on the tabs, and starts a process from Ongoing", () => {
    render(<LifecyclePage />);

    expect(screen.getByRole("tab", { name: "Ongoing 3" })).toBeInTheDocument();
    // Archived templates are not counted.
    expect(screen.getByRole("tab", { name: "Templates 2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Finished/ })).toHaveTextContent("1");

    const onboarding = screen.getByRole("region", { name: "Onboarding" });
    expect(within(onboarding).getAllByTestId("process-card")).toHaveLength(2);
    expect(within(screen.getByRole("region", { name: "Offboarding" })).getAllByTestId("process-card")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Start a process" }));
    expect(screen.getByText("start window")).toBeInTheDocument();
  });

  it("opens Templates from the address, with Add template in the header", () => {
    search = "tab=templates";
    render(<LifecyclePage />);

    expect(screen.getByText("templates tab")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Start a process" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add template" }));
    expect(screen.getByText("add template window")).toBeInTheDocument();
  });

  it("writes the tab into the address", () => {
    render(<LifecyclePage />);
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Templates 2" }));
    expect(replace).toHaveBeenCalledWith("/processes?tab=templates", { scroll: false });
  });

  it("narrows Ongoing to Mine and says on each card why it is the reader's", () => {
    render(<LifecyclePage />);
    fireEvent.click(screen.getByRole("button", { name: "Mine" }));

    const cards = screen.getAllByTestId("process-card");
    expect(cards).toHaveLength(2);
    expect(screen.queryByText("Tom Hall")).not.toBeInTheDocument();
    expect(screen.getByText(/Your task · Welcome lunch ·/)).toBeInTheDocument();
    expect(screen.getByText("You manage this one")).toBeInTheDocument();
  });

  it("says so when nothing is the reader's, and Show all goes back", () => {
    ongoing = ongoing.map((p) => ({ ...p, mine: false }));
    render(<LifecyclePage />);
    fireEvent.click(screen.getByRole("button", { name: "Mine" }));

    expect(screen.getByText("Nothing here for you")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show all" }));
    expect(screen.getAllByTestId("process-card")).toHaveLength(3);
  });

  it("gives a line manager the read-only view: a subtitle, no tabs, no Mine and no actions", () => {
    granted = ["PEOPLE.LIFECYCLE_PROCESSES:VIEW"];
    search = "tab=templates";
    render(<LifecyclePage />);

    expect(screen.getByText("Onboarding and offboarding of your team")).toBeInTheDocument();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(screen.queryByText("templates tab")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Start a process" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mine" })).not.toBeInTheDocument();
    expect(screen.getAllByTestId("process-card")).toHaveLength(3);
  });

  it("does not tell a line manager with no team processes to start one", () => {
    granted = ["PEOPLE.LIFECYCLE_PROCESSES:VIEW"];
    ongoing = [];
    render(<LifecyclePage />);

    expect(screen.getByText("When someone on your team joins or leaves, it shows up here.")).toBeInTheDocument();
    expect(screen.queryByText(/Start onboarding or offboarding/)).not.toBeInTheDocument();
  });

  it("opens the finished list by month and comes back to Ongoing", () => {
    render(<LifecyclePage />);
    fireEvent.click(screen.getByRole("button", { name: /Finished/ }));

    expect(screen.getByText("December 2026")).toBeInTheDocument();
    expect(screen.getAllByTestId("finished-row")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Ongoing" }));
    expect(screen.getAllByTestId("process-card")).toHaveLength(3);
  });

  it("shows the empty page when nothing is running", () => {
    ongoing = [];
    render(<LifecyclePage />);
    expect(screen.getByText("No processes yet")).toBeInTheDocument();
  });
});
