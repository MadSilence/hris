import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UserAdd01Icon } from "@hugeicons/core-free-icons";
import { ActionStatus } from "@/components/models/ActionStatus";
import { cancelRehireAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import type { User } from "@/models/user/User";
import { partialMock } from "@/test/types";
import { EmploymentSection } from "./EmploymentSection";

let mockCurrent: object = {};
let mockPreview: object = {};
const mockSetInactive = jest.fn();
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));
jest.mock("@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions", () => ({
  cancelRehireAction: jest.fn(),
}));
jest.mock("@/components/modules/organization/modules/profile/hooks/useUserEmployments", () => ({
  useCurrentEmployment: () => ({ data: mockCurrent }),
  useRefreshPerson: () => jest.fn(),
  useRehireCancelPreview: () => mockPreview,
  useUserEmployments: () => ({ data: [] }),
}));
jest.mock("@/components/modules/organization/modules/profile/hooks/useSetInactive", () => ({ useSetInactive: () => ({ isBusy: false, error: null, setInactive: mockSetInactive, clearError: jest.fn() }) }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock("./EmploymentWindow", () => ({ EmploymentWindow: () => null }));
jest.mock("./EndEmploymentWindow", () => ({ EndEmploymentWindow: () => null }));
jest.mock("./EndBlock", () => ({ EndBlock: () => null }));
jest.mock("./EarlierWindow", () => ({ EarlierWindow: () => null }));
jest.mock("./PositionHistoryWindow", () => ({ PositionHistoryWindow: () => null }));

const draw = (may: ("VIEW" | "MANAGE")[]) => render(
  <EmploymentSection
    user={partialMock<User>({ id: "u", status: "PROSPECTIVE", hireDate: "2027-02-01", capabilities: { "PEOPLE.PROFILE": may } })}
    firstName="Ann" title="Employment" icon={UserAdd01Icon} sectionId="employment" isEditing={false} rows={null}
    endDraft={null} endRecord={partialMock({})} onEndDraftChange={jest.fn()} onStartEditing={jest.fn()} onWindowSaved={jest.fn()}
  />,
);

describe("a re-hire that has not started", () => {
  beforeEach(() => {
    mockPreview = { data: { roles: [], policies: [] } };
    mockCurrent = { startedOn: "2027-02-01", ended: false, earlier: 1, planned: null, rehireAhead: true };
  });

  it("is canceled after being asked", async () => {
    jest.mocked(cancelRehireAction).mockResolvedValue({ status: ActionStatus.SUCCESS } as never);
    draw(["VIEW", "MANAGE"]);
    expect(screen.getByText(/Ann is re-hired from/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Cancel re-hire" }));
    expect(cancelRehireAction).not.toHaveBeenCalled();
    const buttons = screen.getAllByRole("button", { name: "Cancel re-hire" });
    await userEvent.click(buttons[buttons.length - 1]);
    await waitFor(() => expect(cancelRehireAction).toHaveBeenCalledWith({ userId: "u" }));
  });

  it("says when what it takes could not be read, and reads it again", async () => {
    const refetch = jest.fn();
    mockPreview = { data: undefined, error: new Error("down"), refetch };
    draw(["VIEW", "MANAGE"]);
    await userEvent.click(screen.getByRole("button", { name: "Cancel re-hire" }));
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalled();
  });

  it("is not offered to whoever only reads, nor once it has started", () => {
    draw(["VIEW"]).unmount();
    mockCurrent = { ...mockCurrent, rehireAhead: false };
    draw(["VIEW", "MANAGE"]);
    expect(screen.queryByRole("button", { name: "Cancel re-hire" })).toBeNull();
  });
});

describe("the position history", () => {
  it("is linked only once something changed", () => {
    mockCurrent = { startedOn: "2024-02-01", ended: false, earlier: 0, planned: null, rehireAhead: false, positionChanged: false };
    const { unmount } = draw(["VIEW"]);
    expect(screen.queryByRole("button", { name: "History" })).toBeNull();
    unmount();
    mockCurrent = { ...mockCurrent, positionChanged: true };
    draw(["VIEW"]);
    expect(screen.getByRole("button", { name: "History" })).toBeInTheDocument();
  });
});

describe("an employment that has ended", () => {
  it("offers to set the person inactive, asks first and closes once it is done", async () => {
    mockCurrent = { startedOn: "2024-02-01", ended: true, earlier: 0, planned: null, rehireAhead: false };
    mockSetInactive.mockResolvedValue(true);
    draw(["VIEW", "MANAGE"]);
    await userEvent.click(screen.getByRole("button", { name: "Set to inactive" }));
    expect(mockSetInactive).not.toHaveBeenCalled();
    const dialog = await screen.findByRole("alertdialog");
    const buttons = within(dialog).getAllByRole("button");
    await userEvent.click(buttons.find((b) => /inactive/i.test(b.textContent ?? ""))!);
    expect(mockSetInactive).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });
});
