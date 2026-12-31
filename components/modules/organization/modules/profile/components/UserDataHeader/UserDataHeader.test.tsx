import { fireEvent, render, screen } from "@testing-library/react";
import type { User } from "@/models/user/User";
import { partialMock } from "@/test/types";
import { UserDataHeader } from "./UserDataHeader";

let mockFetched: unknown;
const mockSummary = jest.fn((_id: string, _asked: boolean) => ({ data: [] }));
// Every right is held over somebody: only the answer on this person may count.
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: null }), useCanAccess: () => true }));
jest.mock("@/components/modules/demo", () => ({ SampleBadge: () => null, useIsDemo: () => false }));
jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: () => ({ data: mockFetched }) }));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), refresh: jest.fn() }),
}));
jest.mock("@tanstack/react-query", () => ({ ...jest.requireActual("@tanstack/react-query"), useQueryClient: () => ({}) }));
let mockReader = "reader";
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: mockReader, impersonating: false }),
}));
jest.mock("@/components/modules/tasks", () => ({ PROCESS_VISUALS: { OFFBOARDING: {} }, useProcessSummary: (id: string, asked: boolean) => mockSummary(id, asked) }));
jest.mock("@/components/modules/lifecycle/start", () => ({ StartProcessModal: () => null }));
jest.mock("@/components/modules/auth/impersonation/hooks/useStartImpersonation", () => ({ useStartImpersonation: () => ({ mutate: jest.fn() }) }));
jest.mock("@/components/modules/auth/components/ChangePasswordModal", () => ({ ChangePasswordModal: () => null }));
jest.mock("@/components/modules/organization/modules/profile/hooks/usePersonAbsenceSummary", () => ({ usePersonAbsenceSummary: () => ({}) }));
jest.mock("@/components/modules/organization/modules/profile/hooks/useUploadUserAvatar", () => ({ useUploadUserAvatar: () => ({}) }));
jest.mock("@/components/modules/organization/modules/profile/hooks/useDeleteUserAvatar", () => ({ useDeleteUserAvatar: () => ({}) }));
jest.mock("@/components/modules/organization/modules/profile/hooks/useUserScheduledChanges", () => ({
  useUserScheduledChanges: () => ({ data: [] }),
}));
jest.mock("@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions", () => ({}));
jest.mock("@/components/modules/organization/modules/profile/components/WaitingOnYou", () => ({ WaitingOnYou: () => null }));
jest.mock("@/components/modules/organization/modules/profile/components/ScheduledChanges", () => ({ ScheduledChangesPanel: () => null }));
jest.mock("@/components/modules/organization/modules/profile/components/Employment", () => ({
  EmploymentWindow: () => null, EndEmploymentWindow: () => null,
}));
jest.mock("./modals/DeleteProfileModal", () => ({ DeleteProfileModal: () => null }));
jest.mock("./modals/ManageAccountDialog", () => ({ ManageAccountDialog: () => null }));
jest.mock("./modals/EmailsSentDialog", () => ({ EmailsSentDialog: () => null }));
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
  beforeEach(() => { mockReader = "reader"; mockFetched = undefined; });

  it("goes by the answer it fetched, not by the one the page was opened with", () => {
    mockFetched = partialMock<User>({ id: "u1", firstName: "Ann", status: "ACTIVE", accountStatus: "ACTIVE", capabilities: { "PEOPLE.LIFECYCLE_PROCESSES": ["VIEW"] } });
    draw({}, []);
    expect(mockSummary).toHaveBeenLastCalledWith("u1", true);
  });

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

  it.each<[string, Partial<User>, string[]]>([
    ["at work", {}, ["View in org chart", "Log in as Ann", "Manage account", "Emails sent", "Start onboarding", "End employment", "Set to inactive"]],
    ["with a last day ahead", { terminationDate: "2999-01-01" },
      ["View in org chart", "Log in as Ann", "Manage account", "Emails sent", "Start onboarding", "Start offboarding", "Set to inactive"]],
    ["past the last day", { terminationDate: "2020-01-01", employmentEnded: true },
      ["View in org chart", "Log in as Ann", "Manage account", "Emails sent", "Start onboarding", "Start offboarding", "Set to inactive", "Re-hire"]],
    ["blocked", { accountStatus: "BLOCKED" }, ["View in org chart", "Manage account", "Emails sent", "Start onboarding", "End employment", "Set to inactive"]],
    ["invited", { accountStatus: "INVITED" }, ["View in org chart", "Manage account", "Emails sent", "Start onboarding", "Cancel invitation"]],
    ["a draft", { accountStatus: "DRAFT" }, ["View in org chart", "Start onboarding", "Delete profile"]],
    ["a draft with an invitation planned", { accountStatus: "DRAFT", inviteScheduledFor: "2999-01-01" },
      ["View in org chart", "Start onboarding", "Cancel invitation", "Delete profile"]],
    ["made inactive by hand", { status: "ARCHIVED" }, ["View in org chart", "Manage account", "Emails sent", "Re-hire", "Set to active", "Delete profile"]],
    ["gone after a last day", { status: "ARCHIVED", terminationDate: "2020-01-01" },
      ["View in org chart", "Manage account", "Emails sent", "Start offboarding", "Re-hire", "Delete profile"]],
  ])("offers on somebody %s what can act on them", (_who, over, items) => {
    draw({
      capabilities: {
        "PEOPLE.PROFILE": ["VIEW", "EDIT", "MANAGE", "BLOCK"], "PEOPLE.LIFECYCLE_PROCESSES": ["VIEW", "EDIT"], "SETTINGS.IMPERSONATION": ["MANAGE"],
      },
      ...over,
    }, []);
    expect(menu()).toEqual(items);
  });

  it("offers on one's own profile only the password", () => {
    mockReader = "u1";
    draw({}, ["VIEW", "EDIT", "MANAGE", "BLOCK"]);
    expect(menu()).toEqual(["View in org chart", "Change password"]);
  });
});
