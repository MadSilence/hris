import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { errorCodes } from "@/lib/errors/codes";
import { showError } from "@/lib/errors/errorToast";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { partialMock } from "@/test/types";
import type { PageEdit } from "@/models/hub";
import { saveHubPageDraftAction } from "../../actions";
import { PageEditorContainer } from "./PageEditorContainer";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ invalidateQueries: jest.fn() }) }));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn() }));
jest.mock("@/components/layout/BackLink", () => ({ __esModule: true, default: () => null }));
jest.mock("../../actions", () => ({
  saveHubPageDraftAction: jest.fn(),
  updateHubPagePropsAction: jest.fn(),
  discardHubPageDraftAction: jest.fn(),
}));
jest.mock("../../document", () => ({ PageBodyEditor: () => null }));
jest.mock("../../shared", () => ({
  HubReadError: () => null,
  hubIcon: () => [],
  IconTile: () => null,
  LoadingBlock: () => null,
  PersonAvatar: () => null,
  useAudienceLabel: () => () => "Everyone",
  useHubDates: () => ({ time: () => "09:00" }),
}));
jest.mock("../audience", () => ({ AudienceDialog: () => null, HubPeopleField: () => null }));
jest.mock("../IconColorPicker", () => ({ IconColorPicker: () => null }));
const mockPage: { current: unknown } = { current: null };
jest.mock("../../hooks", () => ({
  hubQueryKeys: { tree: ["hub", "tree"] },
  useAudienceResolve: () => ({ data: undefined }),
  useInvalidateHub: () => jest.fn(),
  usePageTree: () => ({ data: { sections: [] } }),
  usePageEdit: () => ({ data: mockPage.current, isLoading: false, isError: false, refetch: jest.fn().mockResolvedValue({ data: undefined }) }),
}));

const save = jest.mocked(saveHubPageDraftAction);
const hold = jest.mocked(holdWithUndo);

const page = () =>
  partialMock<PageEdit>({
    id: "p1",
    sectionId: "s1",
    sectionName: "Policies",
    title: "Rules",
    body: "",
    owner: null,
    audienceLabel: "EVERYONE",
    mustRead: false,
    agreeBy: null,
    status: "DRAFT",
    versionNo: 0,
    unpublishedChanges: true,
    savedAt: null,
    version: 1,
    propsVersion: "1",
  });

const typeAndPublish = async () => {
  render(<PageEditorContainer id="p1" />);
  fireEvent.change(screen.getByLabelText("Title"), { target: { value: "New rules" } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
  });
};

describe("Publish on the page editor", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    hold.mockResolvedValue(true);
    mockPage.current = page();
  });

  it("publishes once the last words are saved", async () => {
    save.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { version: 2, savedAt: "2026-12-01T09:00:00Z" } });
    await typeAndPublish();
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ write: expect.objectContaining({ title: "New rules" }) }));
    expect(hold).toHaveBeenCalled();
  });

  it("does not publish an older draft when the last words could not be saved, and says why", async () => {
    save.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No connection" });
    await typeAndPublish();
    expect(hold).not.toHaveBeenCalled();
    expect(showError).toHaveBeenCalledTimes(1);
  });

  it("does not publish over somebody else's draft", async () => {
    save.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Changed", code: errorCodes.hub.HUB_DRAFT_CONFLICT });
    await typeAndPublish();
    expect(hold).not.toHaveBeenCalled();
    expect(showError).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Reload" })).toBeInTheDocument();
  });
});

describe("Preview on the page editor", () => {
  const tab = { opener: {}, location: { href: "" }, close: jest.fn() };
  const opened = jest.spyOn(window, "open");
  const typeAndPreview = async () => {
    render(<PageEditorContainer id="p1" />);
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "New rules" } });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Preview" })); });
  };
  beforeEach(() => {
    jest.clearAllMocks();
    tab.location.href = "";
    opened.mockReturnValue(tab as unknown as Window);
    mockPage.current = page();
  });
  afterAll(() => opened.mockRestore());

  it("opens its tab inside the click, and fills it once the last words are saved", async () => {
    let answer: () => void = () => {};
    save.mockReturnValue(new Promise((resolve) => {
      answer = () => resolve({ status: ActionStatus.SUCCESS, data: { version: 2, savedAt: "2026-12-01T09:00:00Z" } });
    }));
    await typeAndPreview();
    expect(opened).toHaveBeenCalledTimes(1);
    expect(tab.location.href).toBe("");
    await act(async () => answer());
    expect(tab.location.href).toBe("/hub/handbook/p1?preview=1");
  });

  it("closes the tab and says why when the last words could not be saved", async () => {
    save.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No connection" });
    await typeAndPreview();
    expect(tab.close).toHaveBeenCalled();
    expect(tab.location.href).toBe("");
    expect(showError).toHaveBeenCalledTimes(1);
  });
});
