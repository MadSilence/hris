import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { saveCycleAction } from "@/components/modules/reviews/actions/reviewCycleActions";
import type { Cycle } from "@/models/reviews";
import { partialMock } from "@/test/types";
import { CycleBuilderContainer } from "./CycleBuilderContainer";

const mockReplace = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn(), replace: mockReplace }), usePathname: () => "/reviews/cycles/c1" }));
jest.mock("@/components/layout/SettingsPageHeader/SettingsPageHeader", () => ({ __esModule: true, default: () => null }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/auth/useMayChange", () => ({ useMayChange: () => () => true }));
jest.mock("@/components/hooks/useUserFields", () => ({ useUserFields: () => ({ data: [], isLoading: false }) }));
jest.mock("@/components/modules/reviews/hooks", () => ({
  useInvalidateReviews: () => async () => undefined,
  useReviewForms: () => ({ data: [] }),
}));
jest.mock("@/components/modules/reviews/actions/reviewCycleActions", () => ({ saveCycleAction: jest.fn(), deleteCycleAction: jest.fn() }));
jest.mock("@/components/audience/AudienceBuilder", () => ({ AudienceBuilder: () => null }));
jest.mock("@/components/ui/UserPickerField/UserPickerField", () => ({ UserPickerField: () => null }));
jest.mock("@/components/ui/DatePicker", () => ({ DatePicker: () => null }));
jest.mock("@/components/ui/RowActionsMenu", () => ({ RowActionsMenu: () => null, RowAction: () => null, RowActionDestructive: () => null }));
jest.mock("./LaunchDialog", () => ({ LaunchDialog: () => null }));
jest.mock("../CycleCopyActions", () => ({ RepeatCycleDialog: () => null, useCycleCopies: () => ({ busy: false }) }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showError: jest.fn(), showActionError: jest.fn() }));

const cycle = (name: string, version: number): Cycle =>
  partialMock<Cycle>({
    id: "c1", name, description: null, status: "DRAFT", template: false, ownerUserId: "me", version, audience: [], kinds: [],
    scale: [{ value: 1, label: "Low" }, { value: 2, label: "Fine" }, { value: 3, label: "High" }],
    sharingMode: "MANUAL", releaseDate: null, approvalMode: "NONE", approver: null, eligibleHiredBefore: null,
  } as unknown as Partial<Cycle>);

const name = () => screen.getByLabelText(/Name/);
const type = (value: string) => fireEvent.change(name(), { target: { value } });

/** Presses Save and answers when told to. */
const saveHeld = async () => {
  let answer: (saved: Cycle) => void = () => {};
  jest.mocked(saveCycleAction).mockReturnValue(
    new Promise((resolve) => { answer = (saved) => resolve({ status: ActionStatus.SUCCESS, data: saved }); }),
  );
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Save draft" })); });
  return (saved: Cycle) => act(async () => answer(saved));
};

describe("a cycle being set up", () => {
  it("keeps what is typed while it saves, and saves it next at the new version", async () => {
    render(<CycleBuilderContainer cycle={cycle("Autumn", 1)} />);
    type("Autumn review");
    const answer = await saveHeld();
    type("Autumn reviews 2027");
    await answer(cycle("Autumn review", 2));
    expect(name()).toHaveValue("Autumn reviews 2027");

    await saveHeld();
    expect(saveCycleAction).toHaveBeenLastCalledWith({ id: "c1", body: expect.objectContaining({ name: "Autumn reviews 2027", version: 2 }) });
  });

  it("does not go back to the copy read before the save", async () => {
    render(<CycleBuilderContainer cycle={cycle("Autumn", 1)} />);
    type("Autumn review");
    const answer = await saveHeld();
    await answer(cycle("Autumn review", 2));
    expect(name()).toHaveValue("Autumn review");
  });

  it("follows somebody else's save only while nothing is typed", () => {
    const { rerender } = render(<CycleBuilderContainer cycle={cycle("Autumn", 1)} />);
    rerender(<CycleBuilderContainer cycle={cycle("Theirs", 2)} />);
    expect(name()).toHaveValue("Theirs");
    type("Mine");
    rerender(<CycleBuilderContainer cycle={cycle("Theirs again", 3)} />);
    expect(name()).toHaveValue("Mine");
  });

  it("takes no typing on a new cycle between Save and its own page, where it would be lost", async () => {
    render(<CycleBuilderContainer cycle={null} />);
    type("Spring");
    const answer = await saveHeld();
    expect(name()).toBeDisabled();
    await answer(cycle("Spring", 1));
    expect(mockReplace).toHaveBeenCalledWith("/reviews/cycles/c1");
    expect(name()).toBeDisabled();
  });
});
