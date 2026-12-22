import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { CompanyState, GoLivePreview, GoLiveStatus } from "@/models/demo";
import { ActionStatus } from "@/components/models/ActionStatus";
import { GoLiveContainer } from "./GoLiveContainer";

let state: CompanyState;
let status: GoLiveStatus | null = null;
let preview: GoLivePreview;
const requestGoLiveAction = jest.fn();

jest.mock("@/components/modules/demo/hooks", () => ({
  useCompanyState: () => ({ data: state, error: null }),
  useGoLiveStatus: () => ({ data: status, error: null, isLoading: false, isSuccess: true }),
  useGoLivePreview: () => ({ data: preview, error: null }),
  useInvalidateDemo: () => jest.fn(),
}));
jest.mock("@/components/modules/demo/actions/goLiveActions", () => ({
  requestGoLiveAction: (...args: unknown[]) => requestGoLiveAction(...args),
  retryGoLiveAction: jest.fn(),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

const trial: CompanyState = {
  status: "TRIALING",
  writable: true,
  isDemo: true,
  trialEndsAt: "2026-11-28T10:00:00Z",
  trialDaysLeft: 9,
  readOnlySince: null,
  goLive: null,
};

describe("GoLiveContainer", () => {
  beforeEach(() => {
    state = trial;
    status = null;
    requestGoLiveAction.mockReset();
    preview = {
      isDemo: true,
      items: [
        { kind: "ORG_UNIT", id: "d1", name: "Engineering", detail: "DEPARTMENT", keep: true, reason: "EDITED" },
        { kind: "OFFICE", id: "o1", name: "London Office", detail: null, keep: false, reason: "SAMPLE" },
      ],
      counts: { samplePeople: 24, timeOffRequests: 7, journalLines: 120 },
    };
  });

  it("lists what goes regardless and what to keep, with the suggestion chosen", () => {
    render(<GoLiveContainer />);
    expect(screen.getByText("24 sample people")).toBeInTheDocument();
    expect(screen.getByText("7 time off requests")).toBeInTheDocument();
    expect(screen.getByText("You changed it")).toBeInTheDocument();
    expect(screen.getByText("From the example")).toBeInTheDocument();
  });

  it("says kept roles lose their dated grants, and only while a role is kept", () => {
    preview.items.push({ kind: "ROLE", id: "r1", name: "Payroll", detail: null, keep: true, reason: "EDITED" });
    render(<GoLiveContainer />);
    expect(screen.getByText(/without their dated grants/)).toBeInTheDocument();

    fireEvent.click(screen.getAllByText("Delete all").at(-1)!);
    expect(screen.queryByText(/without their dated grants/)).not.toBeInTheDocument();
  });

  // A row's `usedBy` is named, so the owner can tell which rule would break.
  it("names the automation, view or report that uses a row", () => {
    preview.items[0] = {
      ...preview.items[0], reason: "IN_USE",
      usedBy: [{ kind: "VIEW", id: "v1", name: "Engineers" }, { kind: "AUTOMATION", id: "a1", name: "Welcome pack" }],
    };
    render(<GoLiveContainer />);
    expect(screen.getByText("Used by Engineers, Welcome pack")).toBeInTheDocument();
    expect(screen.queryByText("Used by your people")).not.toBeInTheDocument();
  });

  it("asks once, naming what cannot be undone, and sends what is kept", async () => {
    requestGoLiveAction.mockResolvedValue({ status: ActionStatus.SUCCESS, data: null });
    render(<GoLiveContainer />);

    fireEvent.click(screen.getByRole("button", { name: "Request activation" }));
    expect(screen.getByText(/This cannot be undone, and there is no way back to the demo\./)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Request activation" }).at(-1)!);

    await waitFor(() => expect(requestGoLiveAction).toHaveBeenCalledWith(["ORG_UNIT:d1"]));
  });

  it("an empty trial has nothing to choose: activation only", () => {
    preview = { isDemo: false, items: [], counts: {} };
    state = { ...trial, isDemo: false };
    render(<GoLiveContainer />);
    expect(screen.getByText("Your company has no sample data")).toBeInTheDocument();
    expect(screen.queryByText("What to keep")).not.toBeInTheDocument();
    expect(screen.queryByText(/the sample people and everything done in the demo are deleted/)).not.toBeInTheDocument();
  });

  it("after asking, says it waits for activation and offers nothing to change", () => {
    status = {
      status: "REQUESTED", step: null, requestedAt: "2026-11-14T10:00:00Z", requestedByName: "Petr K",
      activatedAt: null, activatedBy: null, finishedAt: null, counts: null, errorDetail: null,
    };
    render(<GoLiveContainer />);
    expect(screen.getByText(/Waiting for activation/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Request activation" })).not.toBeInTheDocument();
  });
});
