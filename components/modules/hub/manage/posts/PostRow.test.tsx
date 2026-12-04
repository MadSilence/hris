import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ManagePostRow } from "@/models/hub";
import { ManagePostRowView } from "./PostRow";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("../../actions", () => ({ deleteHubPostAction: jest.fn(), duplicateHubPostAction: jest.fn() }));
jest.mock("../../hooks", () => ({
  unwrapHub: jest.requireActual("../../hooks/useHubMutation").unwrapHub,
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
};

// Walk 2026-12-02: the confirmation is rendered inside the row, and React carries a click out of a portal to the row —
// Delete post, Duplicate and even Cancel opened the post's editor, a deleted post included.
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
