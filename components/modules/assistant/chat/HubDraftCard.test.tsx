import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { takePostDraft } from "@/components/modules/hub/manage/posts/postDraftHandoff";
import type { AnswerBlock } from "@/models/assistant";
import { HubDraftCard } from "./HubDraftCard";

const push = jest.fn();
const create = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("@/components/modules/hub/hooks", () => ({ useInvalidateHub: () => jest.fn() }));
jest.mock("@/components/modules/hub/actions", () => ({ createHubPageFromDraftAction: (input: unknown) => create(input) }));

type Block = Extract<AnswerBlock, { kind: "hubDraft" }>;
const blocks = [{ type: "HEADING" as const, items: ["When"] }, { type: "BULLETS" as const, items: ["Monday", "Friday"] }];
const post: Block = { kind: "hubDraft", id: "b", state: "draft", draft: { kind: "POST", title: "Party", blocks } };
const page: Block = { ...post, draft: { kind: "PAGE", title: "Remote work", blocks, sectionId: "s1", sectionName: "Working here" } };
const show = (block: Block) => {
  const onChange = jest.fn();
  render(<HubDraftCard block={block} onChange={onChange} />);
  return onChange;
};
const open = () => act(async () => void fireEvent.click(screen.getByRole("button", { name: "Open in editor" })));

beforeEach(() => jest.clearAllMocks());

describe("HubDraftCard", () => {
  it("hands a post to a new post's editor and creates nothing", async () => {
    show(post);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Monday", "Friday"]);
    await open();
    const params = new URLSearchParams((push.mock.calls[0][0] as string).split("?")[1]);
    expect(params.get("new")).toBe("1");
    expect(takePostDraft(params.get("draft")!)).toMatchObject({ title: "Party", pinned: false, notifyPeople: false, body: expect.stringContaining("Friday") });
    expect(create).not.toHaveBeenCalled();
  });

  it("opens a page as an unpublished one, once", async () => {
    create.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "p1" } });
    const onChange = show(page);
    expect(screen.getByText("Opening it adds an unpublished page to Working here. Only you publish it.")).toBeInTheDocument();
    await open();
    expect(create).toHaveBeenCalledWith({ sectionId: "s1", title: "Remote work", body: expect.stringContaining("When") });
    expect(push).toHaveBeenCalledWith("/hub/manage/pages/p1/edit");
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ pageId: "p1" }));
  });

  it("goes back to the page it made, and says why one could not be made", async () => {
    show({ ...page, pageId: "p1" });
    await open();
    expect(create).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/hub/manage/pages/p1/edit");
  });

  it("frees the button and says why when the request never arrives", async () => {
    create.mockRejectedValue(new TypeError("Failed to fetch"));
    const onChange = show(page);
    await open();
    expect(screen.getByRole("button", { name: "Open in editor" })).toBeEnabled();
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ failure: expect.stringMatching(/\S/) }));
  });

  it("stays on the card when the page is refused", async () => {
    create.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "You may not edit the handbook." });
    const onChange = show(page);
    await open();
    expect(push).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ state: "draft", failure: "You may not edit the handbook." }));
  });
});
