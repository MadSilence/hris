import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { Place } from "@/models/place";
import { PlacePage } from "./PlacePage";

const push = jest.fn();
let search = "";
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: jest.fn() }),
  usePathname: () => "/settings/general/offices/vno",
  useSearchParams: () => new URLSearchParams(search),
}));
jest.mock("@/components/audience/assignment/AssignPeopleModal", () => ({
  AssignPeopleModal: ({ isOpen }: { isOpen: boolean }) => (isOpen ? <div>assigning</div> : null),
}));
jest.mock("./PlacePeople", () => ({
  PlacePeople: ({ canEdit }: { canEdit: boolean }) => <div>{canEdit ? "people, editable" : "people, read"}</div>,
}));
jest.mock("@/components/modules/archive", () => ({ useRestoreAsking: () => ({ start: jest.fn(), isPending: false, dialog: null }) }));
let granted: string[] = [];
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({
  ...jest.requireActual("@/models/access"),
  canAccess: ({ action }: { action: string }) => granted.includes(action),
}));

const place: Place = { id: "vno", name: "Vilnius office", isSystem: false, archived: false, assignedUsersCount: 31 };
const remove = jest.fn();
const show = (over: Partial<Place> = {}) => {
  const sending = { mutate: jest.fn(), isPending: false, reset: jest.fn() };
  render(
    <PlacePage
      kind="offices"
      place={{ ...place, ...over }}
      archive={sending}
      restore={{ mutateAsync: jest.fn() }}
      remove={{ ...sending, mutate: remove }}
      archiveDialog={({ isOpen }) => isOpen && <div>archiving</div>}
      deleteDialog={({ isOpen, onConfirmAction }) => isOpen && <button type="button" onClick={onConfirmAction}>really delete</button>}
    >
      details
    </PlacePage>,
  );
};
const menu = () => fireEvent.keyDown(screen.getByRole("button", { name: "Office actions" }), { key: "Enter" });

describe("the page of an office or a legal entity", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    search = "";
    granted = ["VIEW", "EDIT", "MANAGE"];
  });

  it("opens the tab its address names", () => {
    search = "tab=people";
    show();
    expect(screen.getByText("people, editable")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /People\s*31/ })).toHaveAttribute("aria-current", "page");
    expect(screen.queryByText("details")).toBeNull();
  });

  it("goes back to the list once it is deleted", async () => {
    show();
    menu();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Delete" }));
    fireEvent.click(screen.getByText("really delete"));
    act(() => remove.mock.calls[0][1].onSuccess({ status: ActionStatus.ERROR }));
    expect(push).not.toHaveBeenCalled();
    act(() => remove.mock.calls[0][1].onSuccess({ status: ActionStatus.SUCCESS }));
    expect(push).toHaveBeenCalledWith("/settings/general/offices");
  });

  it("takes no new people once archived, and can be brought back", async () => {
    search = "tab=people";
    show({ archived: true });
    expect(screen.queryByRole("button", { name: "Assign people" })).toBeNull();
    expect(screen.getByText("people, read")).toBeInTheDocument();
    menu();
    expect(await screen.findByRole("menuitem", { name: "Unarchive" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Archive" })).toBeNull();
  });

  it("offers a reader no action at all", () => {
    granted = ["VIEW"];
    show();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
