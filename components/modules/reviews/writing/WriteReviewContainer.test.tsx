import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { saveReviewDraftAction } from "@/components/modules/reviews/actions/reviewCycleActions";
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
  scale: [], draft: [], submitted: [], context: [], peersHeldBack: 0, upwardHeldBack: 0,
  form: { questions: [{ id: "q1", type: "LONG_TEXT", label: "How was it?", required: false }] },
};
jest.mock("@/components/modules/reviews/hooks", () => ({
  useInvalidateReviews: () => jest.fn(),
  useReviewAssignment: () => ({ data: mockWriting }),
}));

const save = jest.mocked(saveReviewDraftAction);
const pass = (ms: number) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });

describe("writing a review with no connection", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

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
