import { fireEvent, render, screen } from "@testing-library/react";
import type { User } from "@/models/user/User";
import { partialMock } from "@/test/types";
import { UserDataHeader } from "./UserDataHeader";

// Every right is held over somebody: only the answer on this person may count.
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: null }), useCanAccess: () => true }));
jest.mock("@/components/modules/demo", () => ({ SampleBadge: () => null, useIsDemo: () => false }));
jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: () => ({ data: undefined }) }));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), refresh: jest.fn() }),
}));
jest.mock("@tanstack/react-query", () => ({ ...jest.requireActual("@tanstack/react-query"), useQueryClient: () => ({}) }));
let mockReader = "reader";
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: mockReader, impersonating: false }),
}));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({ useCompanyData: () => ({ company: null }) }));
jest.mock("@/components/modules/calendar/hooks/useUserPublicHolidays", () => ({ useUserPublicHolidays: () => ({ data: [] }) }));
jest.mock("@/components/modules/tasks", () => ({ PROCESS_VISUALS: {}, useProcessSummary: () => ({ data: [] }) }));
jest.mock("@/components/modules/lifecycle/start", () => ({ StartProcessModal: () => null }));
jest.mock("@/components/modules/auth/impersonation/hooks/useStartImpersonation", () => ({ useStartImpersonation: () => ({ mutate: jest.fn() }) }));
jest.mock("@/components/modules/auth/components/ChangePasswordModal", () => ({ ChangePasswordModal: () => null }));
jest.mock("@/components/modules/organization/modules/profile/hooks/usePersonAbsenceSummary", () => ({ usePersonAbsenceSummary: () => ({}) }));
jest.mock("@/components/modules/organization/modules/profile/hooks/useUploadUserAvatar", () => ({ useUploadUserAvatar: () => ({}) }));
jest.mock("@/components/modules/organization/modules/profile/hooks/useDeleteUserAvatar", () => ({ useDeleteUserAvatar: () => ({}) }));
jest.mock("@/components/modules/organization/modules/profile/hooks/useUserScheduledChanges", () => ({
  useInvalidateUserScheduledChanges: () => jest.fn(), useUserScheduledChanges: () => ({ data: [] }),
}));
jest.mock("@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions", () => ({}));
jest.mock("@/components/modules/organization/modules/profile/components/WaitingOnYou", () => ({ WaitingOnYou: () => null }));
jest.mock("@/components/modules/organization/modules/profile/components/ScheduledChanges", () => ({ ScheduledChangesPanel: () => null }));
jest.mock("@/components/modules/organization/modules/profile/components/Employment", () => ({
  EmploymentWindow: () => null, EndEmploymentWindow: () => null,
}));
jest.mock("./modals/DeleteProfileModal", () => ({ DeleteProfileModal: () => null }));
jest.mock("./modals/ManageAccountDialog", () => ({ ManageAccountDialog: () => null }));
jest.mock("./modals/PersonDelegateDialog", () => ({ PersonDelegateDialog: () => null }));
jest.mock("./modals/InviteUserModal", () => ({ InviteUserModal: () => null }));
jest.mock("./modals/UpdateUserAvatarModal", () => ({ UpdateUserAvatarModal: () => null }));

type Capability = NonNullable<User["capabilities"]>[string][number];

const draw = (over: Partial<User>, rights: Capability[]) =>
  render(<UserDataHeader userId="u1" user={partialMock<User>({
    id: "u1", firstName: "Ann", lastName: "Berg", status: "ACTIVE", accountStatus: "ACTIVE",
    capabilities: { "PEOPLE.PROFILE": rights }, ...over,
  })}/>);

const menu = (): string[] => {
  const trigger = screen.queryByRole("button", { name: "Person actions" });
  if (!trigger) return [];
  fireEvent.keyDown(trigger, { key: "Enter" });
  return screen.getAllByRole("menuitem").map((item) => item.textContent ?? "");
};

describe("UserDataHeader — what it offers on this person", () => {
  beforeEach(() => { mockReader = "reader"; });

  it("ends and archives an employment only with the right on them", () => {
    const { unmount } = draw({}, ["VIEW", "MANAGE"]);
    expect(menu()).toEqual(expect.arrayContaining(["End employment", "Set to inactive"]));
    unmount();
    draw({}, ["VIEW", "EDIT"]);
    expect(menu()).toEqual([]);
  });

  it("deletes and re-hires somebody inactive only with the right on them", () => {
    const { unmount } = draw({ status: "ARCHIVED" }, ["VIEW", "MANAGE"]);
    expect(menu()).toEqual(expect.arrayContaining(["Delete profile"]));
    unmount();
    draw({ status: "ARCHIVED" }, ["VIEW"]);
    expect(menu()).toEqual([]);
  });

  it("invites a draft only with the right on them", () => {
    const { unmount } = draw({ accountStatus: "DRAFT" }, ["VIEW", "MANAGE"]);
    expect(screen.getByRole("button", { name: "Invite" })).toBeInTheDocument();
    unmount();
    draw({ accountStatus: "DRAFT" }, ["VIEW"]);
    expect(screen.queryByRole("button", { name: "Invite" })).toBeNull();
  });

  it("changes the photo with EDIT on them, and always one's own", () => {
    const photo = () => screen.queryByRole("button", { name: "Change photo" });
    const viewer = draw({}, ["VIEW"]);
    expect(photo()).toBeNull();
    viewer.unmount();
    const editor = draw({}, ["VIEW", "EDIT"]);
    expect(photo()).not.toBeNull();
    editor.unmount();
    mockReader = "u1";
    draw({}, ["VIEW"]);
    expect(photo()).not.toBeNull();
  });
});
