import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { PersonDeleteImpactDTO } from "@/api/modules/users/clients/hrisApiUsersClient";
import { DeleteProfileModal } from "./DeleteProfileModal";

let mockImpact: Promise<unknown> = new Promise(() => {});
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => mockImpact } }),
}));

jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({
  UserPickerField: ({ onChange }: { onChange: (user: { id: string }) => void }) => (
    <>
      <button type="button" onClick={() => onChange({ id: "u1" })}>Pick Ada</button>
      <button type="button" onClick={() => onChange({ id: "u2" })}>Pick Ben</button>
    </>
  ),
}));

const onConfirm = jest.fn();
beforeEach(() => onConfirm.mockReset());

const open = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DeleteProfileModal
        isOpen
        userId="u1"
        firstName="Ada"
        fullName="Ada Lovelace"
        isBusy={false}
        error={null}
        onConfirm={onConfirm}
        onClose={jest.fn()}
      />
    </QueryClientProvider>,
  );

const nothing: PersonDeleteImpactDTO = {
  name: "Ada Lovelace", refusal: null, approverInPolicies: [], approverRequestsWaiting: 0, timeOffRequests: 0, balances: 0,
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

  it("asks who takes the approval steps before it deletes a named approver", async () => {
    mockImpact = Promise.resolve({ ...nothing, approverInPolicies: ["Annual leave", "Sick leave"], approverRequestsWaiting: 3 });
    open();
    expect(await screen.findByText("A step in Annual leave and Sick leave · 3 requests are waiting")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByText("Pick who takes these steps.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pick Ada" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Pick Ben" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledWith("u2");
  });

  it("says only what Delete does when nothing is attached to the profile", async () => {
    mockImpact = Promise.resolve(nothing);
    open();
    expect(await screen.findByText("This deletes Ada Lovelace. It can't be undone.")).toBeInTheDocument();
    expect(screen.queryByText("Kept")).not.toBeInTheDocument();
  });
});
