import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { PersonDeleteImpactDTO } from "@/api/modules/users/clients/hrisApiUsersClient";
import { DeleteProfileModal } from "./DeleteProfileModal";

let mockImpact: Promise<unknown> = new Promise(() => {});
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => mockImpact } }),
}));

const open = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DeleteProfileModal
        isOpen
        userId="u1"
        fullName="Ada Lovelace"
        isBusy={false}
        error={null}
        onConfirm={jest.fn()}
        onClose={jest.fn()}
      />
    </QueryClientProvider>,
  );

const nothing: PersonDeleteImpactDTO = {
  name: "Ada Lovelace", refusal: null, approverInPolicies: [], timeOffRequests: 0, balances: 0,
  policyAssignments: 0, assignmentRecords: 0, jobHistoryEntries: 0, documentsToTrash: 0, processesDeleted: 0,
  approvalsSignedForOthers: 0, directReports: 0, reportsMoveTo: null, reviews: 0, notes: 0, attendanceEntries: 0,
  formAnswers: 0, fieldValues: 0, hubAgreements: 0, privateReports: 0,
};

describe("DeleteProfileModal", () => {
  it("does not call a profile empty when only a note goes with it, and names what goes", async () => {
    mockImpact = Promise.resolve({ ...nothing, notes: 1, privateReports: 2 });
    open();
    expect(await screen.findByText("1 note about them")).toBeInTheDocument();
    expect(screen.getByText("2 reports only they can see")).toBeInTheDocument();
    expect(screen.queryByText(/review/)).not.toBeInTheDocument();
    expect(screen.getByText(/cannot be undone/i)).toBeInTheDocument();
  });

  it("says only what Delete does when nothing is attached to the profile", async () => {
    mockImpact = Promise.resolve(nothing);
    open();
    expect(await screen.findByText("This deletes Ada Lovelace. It can't be undone.")).toBeInTheDocument();
    expect(screen.queryByText("Kept")).not.toBeInTheDocument();
  });
});
