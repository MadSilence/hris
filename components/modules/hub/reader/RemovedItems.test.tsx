import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { RemovedItem, RemovedItems as Removed } from "@/models/hub";
import { showSuccess } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { deleteHubPageAction, restoreHubPageAction, restoreHubPostAction } from "../actions";
import { RemovedItems } from "./RemovedItems";

let removed: Removed;
jest.mock("next/navigation", () => ({
  ...jest.requireActual<object>("next/navigation"),
  useSearchParams: () => new URLSearchParams(window.location.search),
}));
jest.mock("@/lib/errors/errorToast", () => ({ ...jest.requireActual<object>("@/lib/errors/errorToast"), showSuccess: jest.fn() }));
jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: jest.fn() }));
jest.mock("../actions", () => ({ deleteHubPageAction: jest.fn(), restoreHubPageAction: jest.fn(), restoreHubPostAction: jest.fn() }));
jest.mock("../hooks", () => ({
  useInvalidateHub: () => jest.fn(),
  useRemovedItems: () => ({ data: removed }),
  usePageTree: () => ({ data: { sections: [{ id: "s2", name: "Office" }] }, isError: false }),
}));
jest.mock("../shared", () => ({ useHubDates: () => ({ short: () => "18 Dec" }) }));

const item = (over: Partial<RemovedItem>): RemovedItem => ({
  id: "x",
  type: "PAGE",
  title: "Travel rules",
  sectionName: "Old policies",
  sectionGone: false,
  removedAt: "2026-12-18T10:00:00Z",
  removedByName: "Kate Taylor",
  agreed: 0,
  daysLeft: 25,
  ...over,
});

describe("RemovedItems", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.history.replaceState(null, "", "/hub/handbook");
    (restoreHubPageAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    (restoreHubPostAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
  });

  it("opens the trash from a link, and an empty trash not at all", async () => {
    window.history.replaceState(null, "", "/hub/handbook?view=trash");
    removed = { archived: [], trash: [item({})] };
    const { unmount } = render(<RemovedItems enabled />);
    expect(screen.getByRole("dialog")).toHaveTextContent("Travel rules");
    await userEvent.keyboard("{Escape}");
    expect(window.location.search).toBe("");
    unmount();

    window.history.replaceState(null, "", "/hub/handbook?view=trash");
    removed = { archived: [], trash: [] };
    render(<RemovedItems enabled />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(window.location.search).toBe("");
  });

  it("unarchives a page into its own section", async () => {
    removed = { archived: [item({ agreed: 12, daysLeft: null, sectionName: "Time off" })], trash: [] };
    render(<RemovedItems enabled />);
    await userEvent.click(screen.getByRole("button", { name: "Archived 1" }));
    expect(screen.getByText("Time off · archived 18 Dec by Kate Taylor · 12 agreed")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Who agreed: Travel rules" })).toHaveAttribute("href", "/hub/manage/pages/x/agreed");
    await userEvent.click(screen.getByRole("button", { name: "Unarchive: Travel rules" }));
    expect(restoreHubPageAction).toHaveBeenCalledWith({ id: "x", sectionId: null });

    // Its undo puts it back where it was: a page with agreements is archived by a delete.
    expect(showUndoToast).toHaveBeenCalledWith(expect.objectContaining({ message: "Travel rules unarchived" }));
    (deleteHubPageAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    await jest.mocked(showUndoToast).mock.calls[0][0].onUndo();
    expect(deleteHubPageAction).toHaveBeenCalledWith("x");
  });

  it("restores a post, and says who deleted it only when that is known", async () => {
    removed = {
      archived: [],
      trash: [item({ id: "n", type: "POST", title: "Winter party" }), item({ id: "p", removedByName: null, daysLeft: 1 })],
    };
    render(<RemovedItems enabled />);
    await userEvent.click(screen.getByRole("button", { name: "Trash 2" }));
    expect(screen.getByText("Post · deleted 18 Dec by Kate Taylor · 25 days left")).toBeInTheDocument();
    expect(screen.getByText("Old policies · deleted 18 Dec · 1 day left")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Restore: Winter party" }));
    expect(restoreHubPostAction).toHaveBeenCalledWith("n");
    expect(showSuccess).toHaveBeenCalledWith("Winter party restored");
  });

  it("asks for a section when the page's own was deleted", async () => {
    removed = { archived: [], trash: [item({ sectionGone: true })] };
    render(<RemovedItems enabled />);
    await userEvent.click(screen.getByRole("button", { name: "Trash 1" }));
    expect(screen.getByText("Its section, Old policies, was deleted · 25 days left")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Restore: Travel rules" }));

    expect(screen.getByRole("dialog", { name: "Restore Travel rules" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Restore" }));
    expect(screen.getByText("Pick a section")).toBeInTheDocument();
    expect(restoreHubPageAction).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("combobox", { name: "Section" }));
    await userEvent.click(screen.getByRole("option", { name: "Office" }));
    await userEvent.click(screen.getByRole("button", { name: "Restore" }));
    expect(restoreHubPageAction).toHaveBeenCalledWith({ id: "x", sectionId: "s2" });
  });
});
