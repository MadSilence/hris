import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { DeleteProfileModal } from "./DeleteProfileModal";

let mockImpact: Promise<unknown> = new Promise(() => {});
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => mockImpact } }),
}));

const open = (onTerminateInstead: (() => void) | null) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DeleteProfileModal
        isOpen
        userId="u1"
        fullName="Ada Lovelace"
        isBusy={false}
        error={null}
        onTerminateInstead={onTerminateInstead}
        onConfirm={jest.fn()}
        onClose={jest.fn()}
      />
    </QueryClientProvider>,
  );

describe("DeleteProfileModal", () => {
  it("points at End employment while it is on offer", () => {
    open(jest.fn());
    expect(screen.getByText(/end the employment instead/i)).toBeInTheDocument();
  });

  // A person whose employment has ended has no End employment to point at.
  it("does not advise ending an employment that has ended", () => {
    open(null);
    expect(screen.queryByText(/end the employment instead/i)).not.toBeInTheDocument();
    expect(screen.getByText(/cannot be undone/i)).toBeInTheDocument();
  });

  it("says only what Delete does when nothing is attached to the profile", async () => {
    mockImpact = Promise.resolve({
      name: "Ada Lovelace", refusal: null, approverInPolicies: [], timeOffRequests: 0, balances: 0,
      policyAssignments: 0, assignmentRecords: 0, jobHistoryEntries: 0, documentsToTrash: 0, processesDeleted: 0,
      approvalsSignedForOthers: 0, directReports: 0, reportsMoveTo: null,
    });
    open(null);
    expect(await screen.findByText("This deletes Ada Lovelace. It can't be undone.")).toBeInTheDocument();
    expect(screen.queryByText("Kept")).not.toBeInTheDocument();
  });
});
