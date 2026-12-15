import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { DueForDeletion } from "./DueForDeletion";
import { deleteLeaversAction } from "./actions/leaverRetentionActions";

jest.mock("./hooks/useLeaverRetention", () => ({
  useDueForDeletion: () => ({
    data: {
      years: 6,
      people: [
        { userId: "a", name: "Tom White", jobName: "Designer", avatarUrl: null, lastDay: "2019-03-31" },
        { userId: "b", name: "Ann Lee", jobName: null, avatarUrl: null, lastDay: "2018-06-30" },
      ],
    },
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  }),
  useInvalidateLeaverRetention: () => jest.fn(async () => undefined),
}));
jest.mock("./actions/leaverRetentionActions", () => ({
  deleteLeaversAction: jest.fn(),
  keepOneMoreYearAction: jest.fn(),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

describe("DueForDeletion", () => {
  it("ticks everyone and counts them on the button", () => {
    render(<DueForDeletion />);
    expect(screen.getByRole("checkbox", { name: "Tom White" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Ann Lee" })).toBeChecked();
    expect(screen.getByRole("button", { name: "Erase 2 people" })).toBeInTheDocument();
  });

  it("leaves the button out when nobody is ticked", () => {
    render(<DueForDeletion />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Tom White" }));
    expect(screen.getByRole("button", { name: "Erase 1 person" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Ann Lee" }));
    expect(screen.queryByRole("button", { name: /Erase/ })).not.toBeInTheDocument();
  });

  it("deletes only the ticked people, and only after the confirm", async () => {
    (deleteLeaversAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { deleted: 1, refused: [] } });
    render(<DueForDeletion />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Ann Lee" }));
    fireEvent.click(screen.getByRole("button", { name: "Erase 1 person" }));
    expect(deleteLeaversAction).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("button", { name: "Erase" }));
    await waitFor(() => expect(deleteLeaversAction).toHaveBeenCalledWith(["a"]));
  });
});
