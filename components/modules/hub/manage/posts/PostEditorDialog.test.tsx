import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { emptyPostDraft, publishAtOf, scheduleStart, validatePost, validateSchedule } from "./postDraft";
import { PostForm } from "./PostEditorDialog";
import { saveHubPostAction } from "../../actions";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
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
  usePostEdit: () => ({ data: undefined, isLoading: false }),
}));
jest.mock("@/components/auth", () => ({ useCanAccess: () => true }));
jest.mock("@/components/modules/organization/hooks/useUserFields", () => ({ useUserFields: () => ({ data: [], isLoading: false }) }));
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

  it("asks before throwing away what was written", () => {
    const onClose = renderForm();
    fireEvent.change(screen.getByLabelText("Text body"), { target: { value: "Tickets are open" } });
    fireEvent.keyDown(screen.getByLabelText("Title"), { key: "Escape" });
    expect(screen.getByText("Save your changes?")).toBeInTheDocument();
    expect(screen.getByText("You have 1 unsaved change")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Don’t save" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("closes at once when nothing was written", () => {
    const onClose = renderForm();
    fireEvent.keyDown(screen.getByLabelText("Title"), { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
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
  it("opens with it, and closing asks before it is lost", () => {
    const onClose = jest.fn();
    render(
      <Dialog open>
        <DialogContent>
          <PostForm postId={null} initial={emptyPostDraft()} written={{ ...emptyPostDraft(), title: "Party" }} status={null} pinnedElsewhereTitle={null} onClose={onClose} />
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByDisplayValue("Party")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByDisplayValue("Party"), { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });
});
