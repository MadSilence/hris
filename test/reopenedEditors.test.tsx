/**
 * The editors that save as they are typed in, closed and opened again within the cache's life: each must start from
 * what was last saved, and what it saves next must carry it.
 */
import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { FormAnswerPage } from "@/components/modules/forms/fill/FormAnswerPage";
import { saveFormDraftAction } from "@/components/modules/forms/actions";
import { WriteReviewContainer } from "@/components/modules/reviews/writing/WriteReviewContainer";
import { saveReviewDraftAction } from "@/components/modules/reviews/actions/reviewCycleActions";
import { PageEditorContainer } from "@/components/modules/hub/manage/editor/PageEditorContainer";
import { PostEditorDialog } from "@/components/modules/hub/manage/posts/PostEditorDialog";
import { saveHubPageDraftAction, saveHubPostAction } from "@/components/modules/hub/actions";

const mockServer: { reads: Record<string, unknown> } = { reads: {} };
const mockClient = {
  get: (path: string) => {
    const [address] = path.split("?");
    return address in mockServer.reads ? Promise.resolve(JSON.parse(JSON.stringify(mockServer.reads[address]))) : new Promise(() => {});
  },
  query: () => new Promise(() => {}),
};
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: mockClient }) }));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/components/layout/AppFrame", () => ({ useAppFrame: () => undefined }));
jest.mock("@/components/layout/BackLink", () => ({ __esModule: true, default: () => null }));
jest.mock("@/components/layout/SettingsPageHeader/SettingsPageHeader", () => ({ __esModule: true, default: () => null }));
jest.mock("@/components/modules/forms/fill/FormPageBar", () => ({ FormPageBar: () => null }));
jest.mock("@/components/ui/DatePicker", () => ({ DatePicker: () => null }));
jest.mock("@/components/modules/forms/actions", () => ({ saveFormDraftAction: jest.fn(), submitFormAction: jest.fn() }));
jest.mock("@/components/modules/reviews/actions/reviewCycleActions", () => ({
  saveReviewDraftAction: jest.fn(),
  submitReviewAction: jest.fn(),
  declineReviewAction: jest.fn(),
}));
jest.mock("@/components/modules/hub/actions", () => ({
  saveHubPageDraftAction: jest.fn(),
  updateHubPagePropsAction: jest.fn(),
  discardHubPageDraftAction: jest.fn(),
  saveHubPostAction: jest.fn(),
  scheduleHubPostAction: jest.fn(),
}));
jest.mock("@/components/modules/hub/document", () => {
  const Body = ({ body, onChange }: { body: string; onChange: (body: string) => void }) => (
    <textarea aria-label="Body" value={body} onChange={(e) => onChange(e.target.value)} />
  );
  return { PageBodyEditor: Body, PostEditor: Body };
});
jest.mock("@/components/modules/hub/shared", () => ({
  HubDialogClose: () => null,
  HubReadError: () => null,
  hubIcon: () => [],
  IconTile: () => null,
  LoadingBlock: () => null,
  PersonAvatar: () => null,
  useAudienceLabel: () => () => "Everyone",
  useCompanyName: () => "Acme",
  useHubDates: () => ({ time: () => "09:00", short: () => "1 Jan" }),
}));
jest.mock("@/components/modules/hub/manage/audience", () => ({ AudienceDialog: () => null, HubPeopleField: () => null }));
jest.mock("@/components/modules/hub/manage/IconColorPicker", () => ({ IconColorPicker: () => null }));
jest.mock("@/components/modules/hub/manage/posts/CoverField", () => ({ CoverField: () => null }));
jest.mock("@/components/hooks/useUserFields", () => ({ useUserFields: () => ({ data: [] }) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));

const EVERYONE = { mode: "EVERYONE", filters: [], userIds: [], roleIds: [] };
const question = (id: string, label: string) => ({ id, label, type: "SHORT_TEXT", required: false });

type Editor = {
  name: string;
  address: string;
  /** What the server holds before anything is typed. */
  stored: object;
  /** What it holds after one save: the action's input folded in. */
  keep: (stored: never, input: never) => object;
  action: unknown;
  answer?: (stored: never) => unknown;
  screen: React.ReactElement;
  /** The field typed into first, and another one typed into after reopening. */
  first: string | RegExp;
  second: string | RegExp;
  /** Both values as the last save carried them. */
  sent: (input: never) => unknown[];
};

type Answered = { questionId: string; value: string };
const editors: Editor[] = [
  {
    name: "a form somebody was sent",
    address: "/forms/answer/r1",
    stored: {
      recipientId: "r1", name: "Survey", description: null, dueOn: null, closedAt: null, answeredAt: null, answers: { q1: "Old words", q2: "" },
      look: { colour: "ACCENT", icon: "TASK", header: "COLOR", headerFileId: null },
      questions: [question("q1", "First"), question("q2", "Second")],
    },
    keep: (stored: object, input: { answers: object }) => ({ ...stored, answers: input.answers }),
    action: saveFormDraftAction,
    screen: <FormAnswerPage recipientId="r1" />,
    first: /First/,
    second: /Second/,
    sent: (input: { answers: Record<string, string> }) => [input.answers.q1, input.answers.q2],
  },
  {
    name: "a review",
    address: "/reviews/assignments/a1",
    stored: {
      id: "a1", kind: "SELF", status: "OPEN", cycleStatus: "ACTIVE", cycleName: "Autumn", canAmend: false, canDecline: false,
      opened: true, scale: [], draft: [{ questionId: "q1", value: "Old words", comment: null }], submitted: [], context: [],
      peersHeldBack: 0, upwardHeldBack: 0, subject: { userId: "u1", name: "Ann" }, mentions: [],
      form: { questions: [{ ...question("q1", "First"), type: "LONG_TEXT" }, { ...question("q2", "Second"), type: "LONG_TEXT" }] },
    },
    keep: (stored: object, input: { answers: Answered[] }) => ({ ...stored, draft: input.answers }),
    action: saveReviewDraftAction,
    screen: <WriteReviewContainer assignmentId="a1" />,
    first: /First/,
    second: /Second/,
    sent: (input: { answers: Answered[] }) => ["q1", "q2"].map((id) => input.answers.find((a) => a.questionId === id)?.value),
  },
  {
    name: "a handbook page",
    address: "/hub/manage/pages/p1",
    stored: {
      id: "p1", sectionId: "s1", sectionName: "Policies", title: "Old words", body: "", icon: null, color: null, owner: null,
      audience: EVERYONE, audienceLabel: "EVERYONE", mustRead: false, agreeBy: null, status: "DRAFT", versionNo: 0,
      unpublishedChanges: true, savedAt: null, version: 1, propsVersion: "1",
    },
    keep: (stored: { version: number }, input: { write: object }) => ({ ...stored, ...input.write, version: stored.version + 1 }),
    action: saveHubPageDraftAction,
    answer: (stored: { version: number }) => ({ version: stored.version, savedAt: "2026-12-01T09:00:00Z" }),
    screen: <PageEditorContainer id="p1" />,
    first: "Title",
    second: "Body",
    sent: (input: { write: { title: string; body: string } }) => [input.write.title, input.write.body],
  },
  {
    name: "a news post's draft",
    address: "/hub/manage/posts/n1",
    stored: { title: "Old words", body: "", coverFileId: null, audience: EVERYONE, pinned: false, notifyPeople: false, status: "DRAFT", version: 1 },
    keep: (stored: { version: number }, input: { write: object }) => ({ ...stored, ...input.write, version: stored.version + 1 }),
    action: saveHubPostAction,
    answer: (stored: { version: number }) => ({ id: "n1", version: stored.version }),
    screen: <PostEditorDialog open postId="n1" onOpenChange={() => undefined} />,
    first: "Title",
    second: "Body",
    sent: (input: { write: { title: string; body: string } }) => [input.write.title, input.write.body],
  },
];

/** A body is kept as a document; the other fields take it as text. */
const SECOND_WORDS = JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Second words" }] }] });

const pass = (ms: number) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });
const field = (label: string | RegExp) => screen.getByLabelText(label, { selector: "input, textarea" });
const type = (label: string | RegExp, value: string) => fireEvent.change(field(label), { target: { value } });

describe.each(editors)("$name, opened again", (editor) => {
  const action = editor.action as jest.Mock;
  let client: QueryClient;
  /** Lets a save reach the server; until then it is on its way. */
  let arrive: (() => void)[];
  let held: boolean;

  const open = () => render(<QueryClientProvider client={client}>{editor.screen}</QueryClientProvider>);

  beforeEach(() => {
    jest.useFakeTimers();
    sessionStorage.clear();
    // The screen's own life in the cache is under test, so the app's defaults stand around it.
    client = new QueryClient({ defaultOptions: { queries: { staleTime: 10_000, networkMode: "always" } } });
    mockServer.reads = { [editor.address]: editor.stored };
    arrive = [];
    held = false;
    action.mockImplementation((input: never) =>
      new Promise((resolve) => {
        const store = () => {
          const now = editor.keep(mockServer.reads[editor.address] as never, input);
          mockServer.reads[editor.address] = now;
          resolve({ status: ActionStatus.SUCCESS, data: editor.answer?.(now as never) });
        };
        if (held) arrive.push(store);
        else store();
      }));
  });
  afterEach(() => {
    cleanup();
    client.clear();
    jest.useRealTimers();
  });

  const secondSaveCarriesBoth = async () => {
    type(editor.second, SECOND_WORDS);
    await pass(3_000);
    expect(editor.sent(action.mock.calls.at(-1)![0] as never)).toEqual(["New words", SECOND_WORDS]);
  };

  it("starts from what was saved, and saves it on", async () => {
    open();
    await pass(0);
    expect(field(editor.first)).toHaveValue("Old words");
    type(editor.first, "New words");
    await pass(3_000);
    expect(action).toHaveBeenCalledTimes(1);
    cleanup();
    await pass(1_000);

    open();
    await pass(0);
    expect(field(editor.first)).toHaveValue("New words");
    await secondSaveCarriesBoth();
  });

  it("waits for the save sent while leaving", async () => {
    open();
    await pass(0);
    type(editor.first, "New words");
    held = true;
    cleanup();
    expect(action).toHaveBeenCalledTimes(1);

    await pass(10);
    open();
    await pass(500);
    expect(screen.queryByLabelText(editor.first, { selector: "input, textarea" })).not.toBeInTheDocument();

    held = false;
    arrive.forEach((store) => store());
    await pass(0);
    expect(field(editor.first)).toHaveValue("New words");
    await secondSaveCarriesBoth();
  });
});
