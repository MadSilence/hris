import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { updatePlannedEmploymentAction } from "@/components/modules/organization/modules/profile/actions/employmentActions";
import { rehireAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import { showSuccess } from "@/lib/errors/errorToast";
import type { CurrentEmployment, PlannedEmployment } from "@/models/user/Employment";
import type { User } from "@/models/user/User";
import { partialMock } from "@/test/types";
import { EmploymentWindow } from "./EmploymentWindow";

jest.mock("@/components/modules/organization/modules/profile/actions/employmentActions", () => ({
  addEmploymentAction: jest.fn(), removePlannedEmploymentAction: jest.fn(), updatePlannedEmploymentAction: jest.fn(),
}));
jest.mock("@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions", () => ({ rehireAction: jest.fn() }));
const mockInvalidate = jest.fn();
let mockEarlier = { months: 72, from: "2018-03-01", to: "2024-02-29" };
jest.mock("@/components/modules/organization/modules/profile/hooks/useUserEmployments", () => ({
  useRefreshPerson: () => mockInvalidate,
  useEarlierService: () => ({ data: mockEarlier }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock("@/components/ui/SearchableSelect", () => jest.requireActual("@/test/searchableSelectMock"));
jest.mock("@/components/ui/Combobox", () => ({ Combobox: () => null }));
jest.mock("@/components/ui/DatePicker", () => ({
  DatePicker: ({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) => (
    <input aria-label={id} value={value} onChange={(e) => onChange(e.target.value)}/>
  ),
}));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({ UserPickerField: () => null }));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: {} }) }));
jest.mock("@/components/hooks/useReferenceOptions", () => ({
  ...jest.requireActual("@/components/hooks/useReferenceOptions"),
  useReferenceOptions: () => ({ options: [], known: [], isLoading: false }),
}));
jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useQuery: () => ({ data: [{ id: "old", name: "Lead", familyName: null, archived: true }], isLoading: false }),
}));

const planned = partialMock<PlannedEmployment>({ id: "p1", startDate: "2027-02-01", job: { id: "old", name: "Lead" }, teams: [], version: 3 });
const draw = () => {
  const props = { open: true, mode: "planned" as const, user: partialMock<User>({ id: "u1", teams: [] }), firstName: "Ann",
    onCloseAction: jest.fn(), onSavedAction: jest.fn() };
  const { rerender } = render(<EmploymentWindow {...props} planned={planned}/>);
  return { ...props, reread: (next: PlannedEmployment) => rerender(<EmploymentWindow {...props} planned={next}/>) };
};
const save = () => fireEvent.click(screen.getByRole("button", { name: "Save" }));

describe("the re-hire window", () => {
  const rehire = () => {
    render(<EmploymentWindow open mode="rehire" user={partialMock<User>({ id: "u1", teams: [] })} firstName="Oliver" onCloseAction={jest.fn()}/>);
    fireEvent.change(screen.getByLabelText("employment-rehire-start"), { target: { value: "2027-01-04" } });
  };
  const press = () => fireEvent.click(screen.getByRole("button", { name: "Re-hire" }));

  beforeEach(() => {
    jest.clearAllMocks();
    mockEarlier = { months: 72, from: "2018-03-01", to: "2024-02-29" };
    jest.mocked(rehireAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: undefined });
  });

  it("counts none of the earlier service unless told to", async () => {
    rehire();
    expect(screen.getByText(/Oliver worked here before, from Mar 2018 to Feb 2024/)).toBeInTheDocument();
    press();
    await waitFor(() => expect(rehireAction).toHaveBeenCalledWith(expect.objectContaining({ earlierServiceMonths: 0 })));
  });

  it("counts all of it", async () => {
    rehire();
    fireEvent.click(screen.getByRole("radio", { name: "All 6 years" }));
    press();
    await waitFor(() => expect(rehireAction).toHaveBeenCalledWith(expect.objectContaining({ earlierServiceMonths: 72 })));
  });

  it("counts a part, which has to be a number and no more than there was", async () => {
    rehire();
    fireEvent.click(screen.getByRole("radio", { name: "Part of it" }));
    press();
    expect(screen.getByText("Enter how many years count")).toBeInTheDocument();
    const years = screen.getByLabelText("Years that count");
    fireEvent.change(years, { target: { value: "7" } });
    press();
    expect(screen.getByText("That is more than they worked here. Enter less")).toBeInTheDocument();
    expect(rehireAction).not.toHaveBeenCalled();
    fireEvent.change(years, { target: { value: "2.5" } });
    press();
    await waitFor(() => expect(rehireAction).toHaveBeenCalledWith(expect.objectContaining({ earlierServiceMonths: 30 })));
  });

  it("does not ask when there is nothing to count it for", () => {
    mockEarlier = { months: 0, from: "", to: "" };
    rehire();
    expect(screen.queryByText("Earlier service that counts")).not.toBeInTheDocument();
  });
});

describe("the planned employment window", () => {
  beforeEach(() => jest.clearAllMocks());

  it.each([
    ["stays planned", planned, "Planned employment saved", 0],
    ["took effect at once", null, "Employment added", 1],
  ])("says what the server did with one that %s", async (_what, left, toast, saved) => {
    jest.mocked(updatePlannedEmploymentAction).mockResolvedValue({
      status: ActionStatus.SUCCESS, data: partialMock<CurrentEmployment>({ planned: left }),
    });
    const { onSavedAction, onCloseAction } = draw();
    save();
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith(toast));
    // Only a change of the person's own record is the open Edit's to follow.
    expect(onSavedAction).toHaveBeenCalledTimes(saved);
    expect(onCloseAction).toHaveBeenCalled();
  });

  it("sends the version it opened with, and stays open with the refusal when somebody saved first", async () => {
    jest.mocked(updatePlannedEmploymentAction).mockResolvedValue({
      status: ActionStatus.ERROR, code: "E00409", errorMessage: "Somebody else changed this.",
    });
    const { onCloseAction, reread } = draw();
    reread({ ...planned, version: 4 });
    save();
    expect(await screen.findByText("Somebody else changed this.")).toBeInTheDocument();
    expect(updatePlannedEmploymentAction).toHaveBeenCalledWith(expect.objectContaining({ userId: "u1", jobId: "old", version: 3 }));
    expect(onCloseAction).not.toHaveBeenCalled();
    // Opened again, it has to show what the other person saved.
    expect(mockInvalidate).toHaveBeenCalledWith("u1");
  });

  it("keeps the window and says why when the request never got out", async () => {
    jest.mocked(updatePlannedEmploymentAction).mockRejectedValue(new TypeError("Failed to fetch"));
    const { onCloseAction } = draw();
    save();
    expect(await screen.findByRole("alert")).toHaveTextContent(/\S/);
    expect(onCloseAction).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
  });

  it("shows the planned job though it was archived since", () => {
    draw();
    expect(screen.getByRole("option", { name: "Lead" })).toBeInTheDocument();
  });
});
