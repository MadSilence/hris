import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { emptyPostDraft, publishAtOf, scheduleStart, validatePost, validateSchedule } from "./postDraft";
import { PostEditorDialog, PostForm } from "./PostEditorDialog";
import { toast } from "sonner";
import { noteLoggedOut } from "@/lib/loggedOut";
import { saveHubPostAction } from "../../actions";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { partialMock } from "@/test/types";
import { AttributeType } from "@/models/attribute/AttributeType";
import type { HubAudience } from "@/models/hub";
import type { FieldDTO } from "@/models/user/fields";
import { Dialog, DialogContent } from "@/components/desact/dialog";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("sonner", () => ({ toast: { success: jest.fn(), error: jest.fn() } }));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("../../actions", () => ({ saveHubPostAction: jest.fn(), scheduleHubPostAction: jest.fn() }));
jest.mock("../../document", () => ({
  PostEditor: ({ onChange }: { onChange: (body: string) => void }) => (
    <textarea aria-label="Text body" onChange={(e) => onChange(JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: e.target.value }] }] }))} />
  ),
}));
jest.mock("./CoverField", () => ({ CoverField: () => <div /> }));
jest.mock("../audience", () => ({ AudienceDialog: () => null }));
type ResolveState = { data: { total: number; people: never[]; label: string } | undefined; isFetching: boolean };
const resolveState: { current: ResolveState } = { current: { data: { total: 12, people: [], label: "EVERYONE" }, isFetching: false } };
jest.mock("../../hooks", () => ({
  useInvalidateHub: () => jest.fn(),
  useAudienceResolve: () => resolveState.current,
  useHubHome: () => ({ data: undefined }),
  usePostEdit: (id: string | null) => ({
    data: id ? { title: "We’re moving", body: "", coverFileId: null, audience: { mode: "EVERYONE", filters: [], userIds: [], roleIds: [] }, pinned: false, notifyPeople: false, status: "DRAFT", version: 1 } : undefined,
    isLoading: false,
  }),
}));
let mockUserId = "me";
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: mockUserId }) }));
jest.mock("@/components/auth", () => ({ useCanAccess: () => true }));
const mockFields: FieldDTO[] = [
  partialMock<FieldDTO>({ id: "attr:shirt", label: "Shirt", isSystem: false, type: AttributeType.SELECT }),
  partialMock<FieldDTO>({ id: "attr:rank", label: "Rank", isSystem: false, type: AttributeType.NUMBER }),
];
jest.mock("@/components/hooks/useUserFields", () => ({ useUserFields: () => ({ data: mockFields, isLoading: false }) }));
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: { systemOwner: true } }), useCanAccess: () => true }));
jest.mock("@/components/audience/hooks/useAudienceFieldOptions", () => ({
  useAudienceFieldOptions: () => ({ options: [], known: [{ id: "o1", label: "Medium" }], isLoading: false, hasOptions: true }),
}));
jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: () => ({ data: undefined }) }));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({
  useCompanyData: () => ({ company: { name: "Acme" } }),
}));

const save = saveHubPostAction as jest.MockedFunction<typeof saveHubPostAction>;

const renderForm = () => {
  const onClose = jest.fn();
  render(
    <Dialog open>
      <DialogContent>
        <PostForm postId={null} initial={emptyPostDraft()} status={null} pinnedElsewhereTitle={null} onClose={onClose} />
      </DialogContent>
    </Dialog>,
  );
  return onClose;
};

describe("New post", () => {
  afterEach(() => {
    resolveState.current = { data: { total: 12, people: [], label: "EVERYONE" }, isFetching: false };
  });

  it("says how many people see it only once that is known — never '0 people' while it loads", () => {
    resolveState.current = { data: undefined, isFetching: true };
    renderForm();
    expect(screen.queryByText(/0 people/)).not.toBeInTheDocument();
  });

  it("the schedule button says the time in the field, whatever the reader's zone", () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: "Schedule" }));
    expect(screen.getByRole("button", { name: /^Schedule for .*, 0?9:00$/ })).toBeInTheDocument();
  });

  it("says how many people see it with no filter", () => {
    renderForm();
    expect(screen.getByText(/12 people/)).toBeInTheDocument();
  });

  it("needs a title on Publish and on Save draft, and sends nothing without one", async () => {
    renderForm();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Publish" })));
    expect(screen.getByText("Add a title")).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save draft" })));
    expect(save).not.toHaveBeenCalled();
  });

  it("saves with a title, holds the publish for Undo, and closes", async () => {
    jest.mocked(holdWithUndo).mockResolvedValue(true);
    save.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "p1", version: null } });
    const onClose = renderForm();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "🎉 Winter party" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Publish" })));
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: null, write: expect.objectContaining({ title: "🎉 Winter party", showOnHome: false }) }));
    expect(holdWithUndo).toHaveBeenCalledWith(expect.objectContaining({ kind: "HUB_POST_PUBLISH", targetId: "p1" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("a refused publish tried again saves the same post, not a second one", async () => {
    save.mockReset().mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "p1", version: 4 } });
    jest.mocked(holdWithUndo).mockReset().mockResolvedValueOnce(false).mockResolvedValue(true);
    const onClose = renderForm();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Winter party" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Publish" })));
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Publish" })));
    expect(save.mock.calls.map(([input]) => [input.id, input.write.version])).toEqual([[null, null], ["p1", 4]]);
    expect(onClose).toHaveBeenCalled();
  });

  it("with text and no title, Esc does nothing and the corner x closes at once", () => {
    const onOpenChange = jest.fn();
    render(<PostEditorDialog open postId={null} onOpenChange={onOpenChange} />);
    fireEvent.change(screen.getByLabelText("Text body"), { target: { value: "Tickets are open" } });
    fireEvent.keyDown(screen.getByLabelText("Title"), { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes at once when nothing was written", () => {
    const onClose = renderForm();
    fireEvent.keyDown(screen.getByLabelText("Title"), { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });
});

const flushTimers = (ms: number) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });

describe("a post that saves itself", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    sessionStorage.clear();
    save.mockReset().mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "p1", version: 1 } });
  });
  afterEach(() => jest.useRealTimers());

  it("is made once, a second after the last change, and never without a title", async () => {
    renderForm();
    fireEvent.change(screen.getByLabelText("Text body"), { target: { value: "Desks" } });
    await flushTimers(5000);
    expect(save).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "We’re mov" } });
    await flushTimers(500);
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "We’re moving" } });
    await flushTimers(1000);
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "We’re moving out" } });
    await flushTimers(1000);
    expect(save.mock.calls.map(([input]) => [input.id, input.write.title])).toEqual([[null, "We’re moving"], ["p1", "We’re moving out"]]);
  });

  it("stops saving once the session has ended", async () => {
    save.mockReset().mockRejectedValue(Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/login;307;" }));
    renderForm();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Moving" } });
    await flushTimers(30_000);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("closing keeps it as a draft and says so", async () => {
    const onClose = renderForm();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Party" } });
    await act(async () => { fireEvent.keyDown(screen.getByLabelText("Title"), { key: "Escape" }); });
    expect(save).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith("Draft saved");
  });

  it("stays open with the reason when closing could not save it", async () => {
    save.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Not now." });
    const onClose = renderForm();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Party" } });
    await act(async () => { fireEvent.keyDown(screen.getByLabelText("Title"), { key: "Escape" }); });
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText("Not now.")).toBeInTheDocument();
  });

  it("somebody else's save is said at once, and closing asks instead of saving again", async () => {
    save.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Somebody else changed this.", code: "E00409" });
    const onClose = renderForm();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Party" } });
    await flushTimers(1000);
    expect(screen.getByText("Somebody else changed this.")).toBeInTheDocument();

    fireEvent.keyDown(screen.getByLabelText("Title"), { key: "Escape" });
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getAllByRole("button", { name: "Close" })[0]); });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Discard" }));
    expect(onClose).toHaveBeenCalled();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("a published post being edited saves only when its author says so", async () => {
    render(
      <Dialog open>
        <DialogContent>
          <PostForm postId="p9" initial={{ ...emptyPostDraft(), title: "Out" }} status="PUBLISHED" pinnedElsewhereTitle={null} onClose={jest.fn()} />
        </DialogContent>
      </Dialog>,
    );
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Out now" } });
    await flushTimers(5000);
    expect(save).not.toHaveBeenCalled();
  });

  it("opens again by itself after the session ended, for the same person only, and only then", async () => {
    renderForm();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "We’re moving" } });
    await flushTimers(1000);
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "We’re moving out" } });
    cleanup();
    const page = () => render(<PostEditorDialog open={false} postId={null} onOpenChange={jest.fn()} />);

    page();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    cleanup();

    noteLoggedOut();
    page();
    expect(screen.getByLabelText("Title")).toHaveValue("We’re moving out");
    expect(screen.getByText("You were logged out. Your text is saved as a draft")).toBeInTheDocument();
    cleanup();

    page();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("somebody else signing in on the same tab sees nothing of it", async () => {
    renderForm();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "We’re moving" } });
    cleanup();
    noteLoggedOut();
    mockUserId = "somebody-else";
    render(<PostEditorDialog open={false} postId={null} onOpenChange={jest.fn()} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    mockUserId = "me";
  });
});

describe("the post's rules", () => {
  it("a title is the one required field", () => {
    expect(validatePost({ ...emptyPostDraft(), title: "  " })).toEqual({ title: "required" });
    expect(validatePost({ ...emptyPostDraft(), title: "Hi" })).toEqual({});
  });

  it("a scheduled post opens on the time it has; a new one, or one whose time has passed, on tomorrow at nine", () => {
    const now = new Date("2026-11-12T10:00:00");
    expect(scheduleStart(publishAtOf("2026-11-20", "14:30"), now)).toEqual({ date: "2026-11-20", time: "14:30" });
    expect(scheduleStart(publishAtOf("2026-11-01", "14:30"), now)).toEqual({ date: "2026-11-13", time: "09:00" });
    expect(scheduleStart(null, now)).toEqual({ date: "2026-11-13", time: "09:00" });
  });

  it("a schedule needs a date and time in the future", () => {
    const now = new Date(2026, 10, 12, 10, 0);
    expect(validateSchedule("", "09:00", now)).toBe("required");
    expect(validateSchedule("2026-11-12", "09:00", now)).toBe("past");
    expect(validateSchedule("2026-11-13", "09:00", now)).toBeUndefined();
  });
});

describe("PostForm on a text the chat wrote", () => {
  it("opens with it, and closing keeps it as a draft", async () => {
    save.mockReset().mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "p1", version: null } });
    const onClose = jest.fn();
    render(
      <Dialog open>
        <DialogContent>
          <PostForm postId={null} initial={emptyPostDraft()} written={{ ...emptyPostDraft(), title: "Party" }} status={null} pinnedElsewhereTitle={null} onClose={onClose} />
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByDisplayValue("Party")).toBeInTheDocument();
    await act(async () => { fireEvent.keyDown(screen.getByDisplayValue("Party"), { key: "Escape" }); });
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: null, write: expect.objectContaining({ title: "Party" }) }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe("who sees a post", () => {
  const openWith = (audience: Partial<HubAudience>) =>
    render(
      <Dialog open>
        <DialogContent>
          <PostForm
            postId={null}
            initial={{ ...emptyPostDraft(), audience: { mode: "FILTER", filters: [], userIds: [], roleIds: [], ...audience } }}
            status={null}
            pinnedElsewhereTitle={null}
            onClose={jest.fn()}
          />
        </DialogContent>
      </Dialog>,
    );
  const chip = (name: RegExp) => screen.getByRole("button", { name });

  it("says 'is not' where the condition is one", () => {
    openWith({ filters: [{ field: "attr:shirt", op: "neq", value: "o1" }] });
    expect(chip(/^Shirt is not/)).toHaveTextContent("Medium");
  });

  it("says both ends of a range", () => {
    openWith({ filters: [{ field: "attr:rank", op: "between", value: "3", valueTo: "7" }] });
    expect(chip(/^Rank between/)).toHaveTextContent(/3.*7/);
  });

  it("counts the people a role holds, not the role as a person", () => {
    openWith({ mode: "PEOPLE", roleIds: ["r1"] });
    expect(chip(/^12 people$/)).toBeInTheDocument();
    expect(screen.queryByText("1 person")).not.toBeInTheDocument();
  });
});
