import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
  it("names what goes with the profile, a line each and no zeros or internal words", async () => {
    mockImpact = Promise.resolve({
      ...nothing, documentsToTrash: 4, timeOffRequests: 1, salaryChanges: 2, notes: 3, assignmentRecords: 5, fieldValues: 9,
    });
    open();
    expect(screen.getByRole("heading", { name: "Delete Ada Lovelace?" })).toBeInTheDocument();
    expect(await screen.findByText("This can’t be undone. These go with the profile:")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").map((line) => line.textContent)).toEqual([
      "4 documents · go to the trash for 30 days", "1 time off request", "Salary history", "3 notes",
    ]);
  });

  it("asks who takes the approval steps before it deletes a named approver", async () => {
    mockImpact = Promise.resolve({ ...nothing, approverInPolicies: ["Annual leave", "Sick leave"], approverRequestsWaiting: 3 });
    open();
    expect(await screen.findByText("3 requests in Annual leave, Sick leave are waiting. Who takes them over?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Delete profile" }));
    expect(screen.getByText("Pick a person")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pick Ada" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete profile" }));
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Pick Ben" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete profile" }));
    expect(onConfirm).toHaveBeenCalledWith("u2");
  });

  it("lists nothing when nothing is attached to the profile", async () => {
    mockImpact = Promise.resolve(nothing);
    open();
    await waitFor(() => expect(screen.getByRole("button", { name: "Delete profile" })).toBeEnabled());
    expect(screen.getByText("This can’t be undone.")).toBeInTheDocument();
    expect(screen.queryByRole("listitem")).toBeNull();
  });

  it("says why it is refused, with no Delete to press", async () => {
    mockImpact = Promise.resolve({ ...nothing, notes: 2, refusal: "U00041" });
    open();
    await waitFor(() => expect(screen.queryByRole("button", { name: "Delete profile" })).toBeNull());
    expect(screen.queryByText("2 notes")).toBeNull();
  });
});
