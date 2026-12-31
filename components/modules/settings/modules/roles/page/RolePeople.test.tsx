import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Role } from "@/models/role/Role";
import { partialMock } from "@/test/types";
import { RolePeople } from "./RolePeople";

jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ user: { id: mockMe } }) }));
jest.mock("./useRoleRights", () => ({ useRoleRights: () => ({ mayTake: () => mockMayTake, mayExport: mockMayExport }) }));
const mockTake = jest.fn();
let mockTaken = new Set<string>();
jest.mock("../hooks/useTakeRole", () => ({ useTakeRole: () => ({ taken: mockTaken, take: mockTake }) }));
const mockGiveUp = jest.fn();
jest.mock("../hooks/Role/useRemoveUserFromRoleAction/useRemoveUserFromRoleAction", () => ({ useRemoveUserFromRoleAction: () => ({ mutateAsync: mockGiveUp }) }));
jest.mock("@/components/ui/UserChip/UserChip", () => ({ __esModule: true, default: ({ name }: { name: string }) => <span>{name}</span> }));
let mockMayExport = false;
let mockMayTake = false;
let mockMe = "me";
const mockCancel = jest.fn();
const mockMove = jest.fn();
let mockStarts: unknown[] = [];
jest.mock("../hooks/useRoleStarts", () => ({
  useRoleStarts: () => ({ data: mockStarts, error: null }),
  useMoveRoleStart: () => ({ mutateAsync: mockMove, isPending: false }),
  useCancelRoleStart: () => ({ mutateAsync: mockCancel }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock("../hooks/useRoleUsers", () => ({
  useRoleUsers: () => ({
    data: {}, error: null, isLoading: false, hasNextPage: false,
    items: [
      { id: "a", firstName: "Ann", lastName: "Dated", assignedAt: "2026-12-22T10:00:00", assignedUntil: "2026-12-24" },
      { id: "b", firstName: "Bo", lastName: "Kept", assignedAt: "2026-12-22T10:00:00", assignedUntil: null },
    ],
  }),
}));

it("says the last day of a role given for a while", () => {
  render(<RolePeople role={partialMock<Role>({ id: "r", name: "Payroll", archived: false, systemOwner: false })} />);
  expect(screen.getByText("Until 24 Dec 2026")).toBeInTheDocument();
  expect(screen.getAllByText(/^Until/)).toHaveLength(1);
  expect(within(document.body).getByText("Bo Kept")).toBeInTheDocument();
});

const role = partialMock<Role>({ id: "r", name: "Payroll", archived: false, systemOwner: false });
const start = (over: object) => ({ userId: "c", name: "Cy Later", avatarUrl: null, jobName: "Clerk", from: "2027-02-01", until: null, mayChange: true, ...over });

it("offers the download only to who may change roles, as the server does", () => {
  const { rerender } = render(<RolePeople role={role} />);
  expect(screen.queryByRole("button", { name: "Export people" })).toBeNull();
  mockMayExport = true;
  rerender(<RolePeople role={role} />);
  expect(screen.getByRole("button", { name: "Export people" })).toBeInTheDocument();
  mockMayExport = false;
});

describe("a role given from a later day", () => {
  afterEach(() => { mockStarts = []; });

  it("is listed with its date, and moved or canceled only by who may give the role", async () => {
    mockStarts = [start({}), start({ userId: "d", name: "Dee Locked", mayChange: false, until: "2027-03-01" })];
    render(<RolePeople role={role} />);
    expect(screen.getAllByText("From 1 Feb 2027")).toHaveLength(2);
    expect(screen.getByText("Until 1 Mar 2027")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Actions for Dee Locked" })).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Actions for Cy Later" }));
    expect(screen.getByRole("menuitem", { name: "Change date" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitem", { name: "Cancel" }));
    expect(mockCancel).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Don’t give the role" }));
    await waitFor(() => expect(mockCancel).toHaveBeenCalledWith({ roleId: "r", userId: "c" }));
  });

  it("sends the new first day", async () => {
    mockStarts = [start({})];
    render(<RolePeople role={role} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions for Cy Later" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Change date" }));
    await userEvent.click(screen.getByRole("button", { name: "Save date" }));
    await waitFor(() => expect(mockMove).toHaveBeenCalledWith({ roleId: "r", userId: "c", from: "2027-02-01" }));
  });
});

describe("taking the role from somebody", () => {
  beforeEach(() => { mockMayTake = true; });
  afterEach(() => { mockMayTake = false; mockTaken = new Set(); mockMe = "me"; });

  it("takes it at once, with no question", async () => {
    render(<RolePeople role={role} />);
    await userEvent.click(screen.getByRole("button", { name: "Take Payroll from Bo Kept" }));
    expect(mockTake).toHaveBeenCalledWith("b", "Bo Kept");
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("leaves out whoever it was just taken from", () => {
    mockTaken = new Set(["b"]);
    render(<RolePeople role={role} />);
    expect(screen.queryByText("Bo Kept")).toBeNull();
    expect(screen.getByText("Ann Dated")).toBeInTheDocument();
  });

  it("asks before the reader gives up being an owner", async () => {
    mockMe = "b";
    render(<RolePeople role={partialMock<Role>({ id: "r", name: "System owner", archived: false, systemOwner: true })} />);
    await userEvent.click(screen.getByRole("button", { name: "Take System owner from Bo Kept" }));
    expect(mockGiveUp).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Take System owner" }));
    await waitFor(() => expect(mockGiveUp).toHaveBeenCalledWith({ userId: "b", roleId: "r" }));
  });
});
