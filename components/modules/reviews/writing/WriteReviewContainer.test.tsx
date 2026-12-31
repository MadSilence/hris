import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { saveReviewDraftAction, submitReviewAction } from "@/components/modules/reviews/actions/reviewCycleActions";
import { WriteReviewContainer } from "./WriteReviewContainer";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/reviews/write/a1" }));
jest.mock("@/components/layout/SettingsPageHeader/SettingsPageHeader", () => ({
  __esModule: true,
  default: ({ title }: { title: string }) => <h1>{title}</h1>,
}));
jest.mock("@/components/modules/reviews/actions/reviewCycleActions", () => ({
  saveReviewDraftAction: jest.fn(),
  submitReviewAction: jest.fn(),
  declineReviewAction: jest.fn(),
}));
const mockWriting = {
  id: "a1", kind: "SELF", status: "OPEN", cycleStatus: "ACTIVE", cycleName: "Autumn", canAmend: false, canDecline: false,
  opened: true, scale: [], draft: [], submitted: [], context: [], peersHeldBack: 0, upwardHeldBack: 0,
  form: { questions: [{ id: "q1", type: "LONG_TEXT", label: "How was it?", required: false }] },
};
jest.mock("@/components/modules/reviews/hooks", () => ({
  useInvalidateReviews: () => jest.fn(),
  useReviewAssignment: () => ({ data: mockWriting }),
}));

const save = jest.mocked(saveReviewDraftAction);
const pass = (ms: number) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });

const REFUSED = { status: ActionStatus.ERROR as const, errorMessage: "The cycle is closed" };

beforeEach(() => { jest.useFakeTimers(); save.mockReset(); });
afterEach(() => {
  jest.useRealTimers();
  Object.assign(mockWriting, { status: "OPEN", opened: true, opensOn: null, canAmend: false, submitted: [] });
});

describe("writing a review with no connection", () => {
  it("does not claim the text is saved until it is", async () => {
    save.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    render(<WriteReviewContainer assignmentId="a1" />);
    expect(screen.getByText("Saved as you type")).toBeInTheDocument();

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Good" } });
    await pass(1_500);
    expect(screen.queryByText(/saved/i)).not.toBeInTheDocument();

    save.mockResolvedValue({ status: ActionStatus.SUCCESS });
    await pass(5_000);
    expect(screen.getByText("Draft saved")).toBeInTheDocument();
  });
});

describe("a review's draft", () => {
  it("says when the server refused it, and saves it on another try", async () => {
    save.mockResolvedValueOnce(REFUSED as never);
    render(<WriteReviewContainer assignmentId="a1" />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Good" } });
    await pass(1_500);
    expect(screen.getByRole("alert")).toHaveTextContent("Not saved");
    expect(screen.queryByText("Saved as you type")).not.toBeInTheDocument();

    save.mockResolvedValue({ status: ActionStatus.SUCCESS });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await pass(0);
    expect(screen.getByText("Draft saved")).toBeInTheDocument();
  });

  it("is saved when the page is left before the moment has passed", async () => {
    save.mockResolvedValue({ status: ActionStatus.SUCCESS });
    const { unmount } = render(<WriteReviewContainer assignmentId="a1" />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Good" } });
    await pass(200);
    expect(save).not.toHaveBeenCalled();
    unmount();
    await pass(0);
    expect(save).toHaveBeenCalledWith({ id: "a1", answers: [{ questionId: "q1", value: "Good", comment: null }] });
  });
});

describe("a review not written yet", () => {
  it("shows the day it opens in place of the form", () => {
    Object.assign(mockWriting, { opened: false, opensOn: "2030-03-04" });
    render(<WriteReviewContainer assignmentId="a1" />);
    expect(screen.getByText(/This review opens on .*2030/)).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Submit" })).not.toBeInTheDocument();
  });
});

describe("updating a shared review", () => {
  it("asks before the page is left, and never saves the update as a draft", async () => {
    Object.assign(mockWriting, { status: "SUBMITTED", canAmend: true, subject: { userId: "u1", name: "Ann" } });
    render(<><a href="/people">People</a><WriteReviewContainer assignmentId="a1" /></>);
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Better" } });
    fireEvent.click(screen.getByText("People"));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await pass(2_000);
    expect(save).not.toHaveBeenCalled();
    expect(submitReviewAction).not.toHaveBeenCalled();
  });
});

describe("submitting a review", () => {
  it("shows a refusal in the window that asked", async () => {
    Object.assign(mockWriting, { subject: { userId: "u1", name: "Ann" } });
    jest.mocked(submitReviewAction).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "The cycle has closed" });
    render(<WriteReviewContainer assignmentId="a1" />);
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    const window = screen.getByRole("alertdialog");
    await act(async () => { fireEvent.click(within(window).getByRole("button", { name: "Submit" })); });
    expect(within(window).getByText("The cycle has closed")).toBeInTheDocument();
  });
});
