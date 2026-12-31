import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { internalApiClient } from "@/components/clients/apiClient";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showError } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { useRestoreAsking } from "./useRestoreAsking";

jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: jest.fn() } }));
jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn() }));
jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: jest.fn() }));

const get = jest.mocked(internalApiClient.get);
const restore = jest.fn();
const rule = { id: "a1", name: "Welcome to the office", wouldGive: 3, firstPeople: ["Anna Berg"], broken: null };

const undo = jest.fn();
const Screen = () => {
  const flow = useRestoreAsking({ resource: "offices", restore, undo });
  return (
    <>
      <button type="button" onClick={() => void flow.start({ id: "o1", name: "London" })}>start</button>
      {flow.dialog}
    </>
  );
};
const start = async () => {
  render(<Screen />);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "start" })); });
};

describe("useRestoreAsking", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    restore.mockResolvedValue(undefined);
  });

  it("restores at once when no flow stays paused", async () => {
    get.mockResolvedValue({ pausedRules: [] });
    await start();

    expect(get).toHaveBeenCalledWith("/offices/o1/restore-impact");
    expect(restore).toHaveBeenCalledWith("o1");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("names the flows that stay paused, and restores only on confirm", async () => {
    get.mockResolvedValue({ pausedRules: [rule] });
    await start();

    expect(restore).not.toHaveBeenCalled();
    expect(screen.getByText(/Welcome to the office/)).toHaveTextContent("would act for 3 people: Anna Berg");
    fireEvent.click(screen.getByRole("button", { name: "Unarchive" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(restore).toHaveBeenCalledWith("o1");
  });

  it("offers to archive it again once it is back, and not before", async () => {
    get.mockResolvedValue({ pausedRules: [] });
    restore.mockRejectedValueOnce(new Error("Nope."));
    await start();
    expect(showUndoToast).not.toHaveBeenCalled();

    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "start" })); });
    expect(showUndoToast).toHaveBeenCalledWith(expect.objectContaining({ message: "London unarchived", name: "London" }));
    await jest.mocked(showUndoToast).mock.calls[0][0].onUndo();
    expect(undo).toHaveBeenCalledWith({ id: "o1", name: "London" });
  });

  it("changes nothing on Cancel", async () => {
    get.mockResolvedValue({ pausedRules: [rule] });
    await start();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(restore).not.toHaveBeenCalled();
  });

  it("asks when the flows could not be read", async () => {
    get.mockRejectedValue(new Error("down"));
    await start();

    expect(screen.getByText(/couldn’t check which flows/)).toBeInTheDocument();
    expect(restore).not.toHaveBeenCalled();
  });

  it("reads an action's refusal: on the card without the dialog, inside it with one", async () => {
    restore.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Not yours to restore", code: "X1", requestId: "r1" });
    get.mockResolvedValue({ pausedRules: [] });
    await start();
    expect(showError).toHaveBeenCalledWith(expect.objectContaining({ message: "Not yours to restore", code: "X1", requestId: "r1" }));

    get.mockResolvedValue({ pausedRules: [rule] });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "start" })); });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Unarchive" })); });
    expect(screen.getByRole("alertdialog")).toHaveTextContent("Not yours to restore");
  });
});
