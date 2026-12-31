import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ManagePostRow } from "@/models/hub";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showSuccess } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { ActionStatus } from "@/components/models/ActionStatus";
import { deleteHubPostAction, pinHubPostAction, unpinHubPostAction } from "../../actions";
import { ManagePostRowView } from "./PostRow";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: jest.fn() }));
jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn(), showSuccess: jest.fn() }));
jest.mock("../../actions", () => ({
  deleteHubPostAction: jest.fn(),
  duplicateHubPostAction: jest.fn(),
  pinHubPostAction: jest.fn(),
  unpinHubPostAction: jest.fn(),
}));
jest.mock("../../hooks", () => ({
  useInvalidateHub: () => jest.fn(),
}));
jest.mock("@/components/auth", () => ({ useCanAccess: () => true }));

const post: ManagePostRow = {
  id: "p1",
  title: "Summer party",
  coverFileId: null,
  author: { id: "a", name: "Petr Kastahlod", jobTitle: null, avatarUrl: null },
  audienceLabel: "EVERYONE",
  status: "PUBLISHED",
  publishAt: null,
  publishedAt: "2026-12-02T10:00:00Z",
  createdAt: "2026-12-02T10:00:00Z",
  pinned: false,
  canChange: true,
};

// The confirmation renders inside the row, and React carries a click out of a portal to the row: answering it must
// not open the post's editor.
describe("a post row's confirmation", () => {
  it("does not open the editor when the confirmation is answered", async () => {
    const user = userEvent.setup();
    const onEdit = jest.fn();
    render(
      <ul>
        <ManagePostRowView post={post} onEdit={onEdit} />
      </ul>,
    );
    await user.click(screen.getByRole("button", { name: /^Actions for Summer party/ }));
    await user.click(await screen.findByRole("menuitem", { name: /Delete/ }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(onEdit).not.toHaveBeenCalled();
  });
});

describe("a deleted post", () => {
  it("says it went to the trash", async () => {
    jest.mocked(deleteHubPostAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: undefined });
    const user = userEvent.setup();
    render(
      <ul>
        <ManagePostRowView post={post} onEdit={jest.fn()} />
      </ul>,
    );
    await user.click(screen.getByRole("button", { name: /^Actions for Summer party/ }));
    await user.click(await screen.findByRole("menuitem", { name: /Delete/ }));
    await user.click(await screen.findByRole("button", { name: "Delete post" }));
    expect(showSuccess).toHaveBeenCalledWith("Summer party moved to trash");
  });
});

describe("a post row's acts with Undo", () => {
  const press = async (name: string) => {
    const user = userEvent.setup();
    render(
      <ul>
        <ManagePostRowView post={post} onEdit={jest.fn()} />
      </ul>,
    );
    await user.click(screen.getByRole("button", { name: /^Actions for Summer party/ }));
    await user.click(await screen.findByRole("menuitem", { name }));
  };

  it("Unpublish is held on the server: publishing again would tell its readers twice", async () => {
    await press("Unpublish");
    expect(holdWithUndo).toHaveBeenCalledWith(expect.objectContaining({ kind: "HUB_POST_UNPUBLISH", targetId: "p1" }));
  });

  it("Undo of Pin gives the pin back to the post that had it", async () => {
    jest.mocked(pinHubPostAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { replacedPostId: "p0" } });
    await press("Pin to the top");
    await jest.mocked(showUndoToast).mock.lastCall?.[0].onUndo();
    expect(jest.mocked(pinHubPostAction).mock.calls).toEqual([["p1"], ["p0"]]);
    expect(unpinHubPostAction).not.toHaveBeenCalled();
  });
});
