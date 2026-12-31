import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { DueForErasure } from "./DueForErasure";
import { eraseLeaversAction, undoKeepAction } from "./actions/leaverRetentionActions";

const tom = { userId: "a", name: "Tom White", jobName: "Designer", avatarUrl: null, lastDay: "2019-03-31", keptUntil: null as string | null };
const ann = { userId: "b", name: "Ann Lee", jobName: null, avatarUrl: null, lastDay: "2018-06-30", keptUntil: null as string | null };
let mockPeople = [tom, ann];
let mockKept: (typeof tom)[] = [];

jest.mock("./hooks/useLeaverRetention", () => ({
  useDueForErasure: () => ({
    data: {
      years: 6,
      people: mockPeople,
      kept: mockKept,
    },
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  }),
  useInvalidateLeaverRetention: () => jest.fn(async () => undefined),
}));
jest.mock("./actions/leaverRetentionActions", () => ({
  eraseLeaversAction: jest.fn(),
  keepOneMoreYearAction: jest.fn(),
  undoKeepAction: jest.fn(),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

describe("DueForErasure", () => {
  it("ticks everyone and counts them on the button", () => {
    render(<DueForErasure />);
    expect(screen.getByRole("checkbox", { name: "Tom White" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Ann Lee" })).toBeChecked();
    expect(screen.getByRole("button", { name: "Erase 2 people" })).toBeInTheDocument();
  });

  it("shows whoever is kept longer with the day and a way back, and never counts them for erasure", async () => {
    (undoKeepAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    mockKept = [{ ...tom, userId: "k", name: "Kay Kept", keptUntil: "2027-12-14" }];
    render(<DueForErasure />);
    expect(screen.getByText("Kept until 14 Dec 2027")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox", { name: "Kay Kept" })).toBeNull();
    expect(screen.getByRole("button", { name: "Erase 2 people" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Undo keeping the files of Kay Kept" }));
    await waitFor(() => expect(undoKeepAction).toHaveBeenCalledWith("k"));
    mockKept = [];
  });

  it("leaves the button out when nobody is ticked", () => {
    render(<DueForErasure />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Tom White" }));
    expect(screen.getByRole("button", { name: "Erase 1 person" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Ann Lee" }));
    expect(screen.queryByRole("button", { name: /Erase/ })).not.toBeInTheDocument();
  });

  it("erases only the ticked people, and only after the confirm", async () => {
    (eraseLeaversAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { erased: 1, refused: [] } });
    render(<DueForErasure />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Ann Lee" }));
    fireEvent.click(screen.getByRole("button", { name: "Erase 1 person" }));
    expect(eraseLeaversAction).not.toHaveBeenCalled();
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Erase 1 person" }));
    await waitFor(() => expect(eraseLeaversAction).toHaveBeenCalledWith(["a"]));
  });

  it("erases the people the dialog asked about, not those a refetch behind it brought in", async () => {
    (eraseLeaversAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { erased: 2, refused: [] } });
    const { rerender } = render(<DueForErasure />);
    fireEvent.click(screen.getByRole("button", { name: "Erase 2 people" }));
    const title = screen.getByRole("alertdialog").getAttribute("aria-labelledby");
    const asked = document.getElementById(title ?? "")?.textContent;

    mockPeople = [tom, ann, { ...ann, userId: "c", name: "Kim Park" }];
    rerender(<DueForErasure />);

    expect(document.getElementById(title ?? "")?.textContent).toBe(asked);
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Erase 2 people" }));
    await waitFor(() => expect(eraseLeaversAction).toHaveBeenCalledWith(["a", "b"]));
    mockPeople = [tom, ann];
  });

  it("ticks and unticks everyone at once", () => {
    render(<DueForErasure />);
    const all = screen.getByRole("checkbox", { name: "Select everyone" });
    fireEvent.click(all);
    expect(screen.queryByRole("button", { name: /^Erase/ })).not.toBeInTheDocument();
    fireEvent.click(all);
    expect(screen.getByRole("button", { name: "Erase 2 people" })).toBeInTheDocument();
  });

  it("erases nobody the search hides", () => {
    render(<DueForErasure />);
    fireEvent.change(screen.getByRole("textbox", { name: "Find a person" }), { target: { value: "ann" } });
    expect(screen.queryByText("Tom White")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Erase 1 person" }));

    const question = within(screen.getByRole("alertdialog"));
    expect(question.getByText("Ann Lee")).toBeInTheDocument();
    expect(question.queryByText("Tom White")).not.toBeInTheDocument();
  });

  it("says what goes, what stays without a name and that documents wait in the trash", () => {
    render(<DueForErasure />);
    fireEvent.click(screen.getByRole("button", { name: "Erase 2 people" }));
    const question = within(screen.getByRole("alertdialog"));
    for (const line of ["Pay, leave and hours", "Start and last day", "Office", "Reason for leaving"]) {
      expect(question.getByText(line)).toBeInTheDocument();
    }
    expect(question.getByText(/Documents stay in the trash for 30 days/)).toBeInTheDocument();
  });
});
