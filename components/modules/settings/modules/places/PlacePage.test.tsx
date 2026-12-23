import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { Place } from "@/models/place";
import { PlacePage } from "./PlacePage";

const push = jest.fn();
const mockStart = jest.fn();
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
jest.mock("@/components/modules/archive", () => ({ useRestoreAsking: () => ({ start: (one: unknown) => mockStart(one), isPending: false, dialog: null }) }));
let granted: string[] = [];
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({
  ...jest.requireActual("@/models/access"),
  canAccess: ({ action }: { action: string }) => granted.includes(action),
}));

jest.mock("@/components/hooks/useReferenceOptions", () => ({
  useReferenceOptions: () => ({ options: [{ id: "vno", label: "Vilnius office" }, { id: "rix", label: "Riga office" }], isLoading: false, isError: false }),
}));
jest.mock("@/components/modules/settings/shared/EndPlace", () => ({
  EndPlace: ({ ending, targets, canMove, onEndAction }: {
    ending: string; targets: { options: { label: string }[] }; canMove: boolean; onEndAction: () => Promise<void>;
  }) => (
    <button type="button" onClick={() => void onEndAction().catch(() => mockRefused())}>
      {`${ending}, to ${targets.options.map((one) => one.label).join()}${canMove ? "" : ", nobody moved"}`}
    </button>
  ),
}));
const mockRefused = jest.fn();

const place: Place = { id: "vno", name: "Vilnius office", isSystem: false, archived: false, assignedUsersCount: 31 };
const remove = jest.fn();
const show = (over: Partial<Place> = {}) => {
  render(
    <PlacePage
      kind="offices"
      place={{ ...place, ...over }}
      archive={{ mutateAsync: jest.fn() }}
      restore={{ mutateAsync: jest.fn() }}
      remove={{ mutateAsync: remove }}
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

  it("goes back to the list once it is deleted, and stays when it is refused", async () => {
    show();
    menu();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Delete office" }));
    const end = screen.getByText("delete, to Riga office");
    remove.mockResolvedValueOnce({ status: ActionStatus.ERROR, errorMessage: "People are still in it." });
    await act(async () => { fireEvent.click(end); });
    expect(mockRefused).toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    remove.mockResolvedValueOnce({ status: ActionStatus.SUCCESS });
    await act(async () => { fireEvent.click(end); });
    expect(push).toHaveBeenCalledWith("/settings/general/offices");
  });

  it("takes no new people once archived, and can be brought back", async () => {
    search = "tab=people";
    show({ archived: true, archivedAt: "2025-11-03T10:00:00", archivedByName: "Lena Novak" });
    expect(screen.queryByRole("button", { name: "Assign people" })).toBeNull();
    expect(screen.getByText("people, read")).toBeInTheDocument();
    expect(screen.getByText("Archived 3 Nov 2025 by Lena Novak")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Unarchive" }));
    expect(mockStart).toHaveBeenCalledWith(expect.objectContaining({ id: "vno" }));
    menu();
    expect(await screen.findByRole("menuitem", { name: "Delete office" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Archive office" })).toBeNull();
  });

  it("offers a reader no action at all", () => {
    granted = ["VIEW"];
    show();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
