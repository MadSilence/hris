import { errorCodes } from "@/lib/errors/codes";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast, Toaster } from "sonner";
import { ActionStatus } from "@/components/models/ActionStatus";
import { messageForCode } from "@/lib/errors/errorMessages";
import {
  applyHeldActionAction,
  cancelHeldActionAction,
  holdActionAction,
  waitHeldActionAction,
} from "@/components/modules/heldActions/actions";
import { APPLIED_SETTLE_MS, holdWithUndo } from "./holdWithUndo";

jest.mock("@/components/modules/heldActions/actions", () => ({
  holdActionAction: jest.fn(),
  cancelHeldActionAction: jest.fn(),
  applyHeldActionAction: jest.fn(),
  waitHeldActionAction: jest.fn(),
}));

const held = (windowMs: number) => ({
  status: ActionStatus.SUCCESS,
  data: { id: "h1", executeAt: new Date(Date.now() + windowMs).toISOString(), windowMs },
});
const done = { status: ActionStatus.SUCCESS } as const;

const approve = (invalidate: () => unknown = jest.fn()) =>
  holdWithUndo({ kind: "TIME_OFF_APPROVE", targetId: "r1", message: "Time off approved", invalidate });

const undoButton = () => screen.findByRole("button", { name: /undo/i });

describe("holdWithUndo", () => {
  beforeEach(() => {
    jest.mocked(holdActionAction).mockReset().mockResolvedValue(held(5000));
    jest.mocked(cancelHeldActionAction).mockReset().mockResolvedValue(done);
    jest.mocked(applyHeldActionAction).mockReset().mockResolvedValue(done);
    jest.mocked(waitHeldActionAction).mockReset().mockResolvedValue(done);
  });
  afterEach(() => {
    act(() => {
      toast.dismiss();
    });
  });

  it("sends the answer at once, with the direct endpoint's body, and re-reads the lists", async () => {
    render(<Toaster />);
    const invalidate = jest.fn();

    await act(async () => {
      expect(
        await holdWithUndo({
          kind: "HUB_REMIND",
          targetId: "p1",
          payload: { userIds: ["u1"] },
          message: "Reminded 1 person",
          invalidate,
        }),
      ).toBe(true);
    });

    expect(holdActionAction).toHaveBeenCalledWith({ kind: "HUB_REMIND", targetId: "p1", payload: { userIds: ["u1"] } });
    expect(invalidate).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("Reminded 1 person")).toBeInTheDocument();
  });

  it("answers before the lists are read again, so an Undo pressed meanwhile is not drawn over", async () => {
    render(<Toaster />);
    const user = userEvent.setup();
    const seen: string[] = [];
    await act(async () => {
      void holdWithUndo({
        kind: "AUTOMATION_TURN_ON",
        targetId: "a1",
        message: "Flow turned on",
        invalidate: () => new Promise(() => undefined),
        onUndone: () => seen.push("undone"),
      }).then(() => seen.push("held"));
    });

    await user.click(await undoButton());

    expect(seen).toEqual(["held", "undone"]);
  });

  it("says the answer is taken back only once the server has cancelled it and the lists are read", async () => {
    render(<Toaster />);
    const user = userEvent.setup();
    const seen: string[] = [];
    jest.mocked(cancelHeldActionAction).mockImplementation(async () => {
      seen.push("cancelled");
      return { status: ActionStatus.SUCCESS };
    });
    await act(async () => void (await holdWithUndo({
      kind: "TIME_OFF_APPROVE", targetId: "r1", message: "Time off approved",
      invalidate: () => seen.push("read"), onTakenBack: () => seen.push("taken back"),
    })));
    seen.length = 0;

    await user.click(await undoButton());

    await waitFor(() => expect(seen).toEqual(["cancelled", "read", "taken back"]));
  });

  it("leaves the payload out when the direct endpoint takes no body", async () => {
    render(<Toaster />);
    await act(() => approve());
    expect(holdActionAction).toHaveBeenCalledWith({ kind: "TIME_OFF_APPROVE", targetId: "r1" });
  });

  it("lasts exactly the server's window, and the toast goes at its end", async () => {
    jest.mocked(holdActionAction).mockResolvedValue(held(300));
    render(<Toaster />);

    await act(() => approve());
    await screen.findByText("Time off approved");

    await waitFor(() => expect(screen.queryByText("Time off approved")).not.toBeInTheDocument(), { timeout: 2000 });
    // Running out is the server's business: nothing is applied or cancelled from here.
    expect(applyHeldActionAction).not.toHaveBeenCalled();
    expect(cancelHeldActionAction).not.toHaveBeenCalled();
  });

  it("re-reads the lists once the server has applied it", async () => {
    jest.mocked(holdActionAction).mockResolvedValue(held(100));
    render(<Toaster />);
    const invalidate = jest.fn();

    await act(() => approve(invalidate));
    expect(invalidate).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(2), { timeout: APPLIED_SETTLE_MS + 1500 });
  });

  it("Undo cancels it on the server and re-reads the lists", async () => {
    const user = userEvent.setup();
    render(<Toaster />);
    const invalidate = jest.fn();

    await act(() => approve(invalidate));
    await user.click(await undoButton());

    await waitFor(() => expect(cancelHeldActionAction).toHaveBeenCalledWith("h1"));
    await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(2));
    expect(applyHeldActionAction).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByText("Time off approved")).not.toBeInTheDocument());
  });

  it("says it was already applied when the Undo came too late (409)", async () => {
    jest.mocked(cancelHeldActionAction).mockResolvedValue({
      status: ActionStatus.ERROR,
      code: errorCodes.heldAction.ALREADY_APPLIED,
      errorMessage: messageForCode(errorCodes.heldAction.ALREADY_APPLIED),
    });
    const user = userEvent.setup();
    render(<Toaster />);

    await act(() => approve());
    await user.click(await undoButton());

    expect(await screen.findByText("Already applied")).toBeInTheDocument();
  });

  it("closing the toast applies it now", async () => {
    render(<Toaster />);
    await act(() => approve());
    await screen.findByText("Time off approved");

    act(() => {
      toast.dismiss();
    });

    await waitFor(() => expect(applyHeldActionAction).toHaveBeenCalledWith("h1"));
    expect(cancelHeldActionAction).not.toHaveBeenCalled();
  });

  it("shows a refusal at once, as the direct call would, and offers no Undo", async () => {
    jest.mocked(holdActionAction).mockResolvedValue({
      status: ActionStatus.ERROR,
      code: "E00409",
      errorMessage: messageForCode("E00409"),
    });
    render(<Toaster />);
    const invalidate = jest.fn();

    let result = true;
    await act(async () => {
      result = await approve(invalidate);
    });

    expect(result).toBe(false);
    expect(await screen.findByText(/Somebody else changed this/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /undo/i })).not.toBeInTheDocument();
    expect(invalidate).not.toHaveBeenCalled();
  });

  it("reads a call that could not be made at all as a refusal", async () => {
    jest.mocked(holdActionAction).mockRejectedValue(new Error("network"));
    render(<Toaster />);

    let result = true;
    await act(async () => {
      result = await approve();
    });

    expect(result).toBe(false);
    expect(screen.queryByRole("button", { name: /undo/i })).not.toBeInTheDocument();
  });

  it("a second action on the toast applies the answer first, then runs", async () => {
    render(<Toaster />);
    const onClick = jest.fn();
    await act(() =>
      holdWithUndo({ kind: "HUB_PAGE_PUBLISH", targetId: "p1", message: "Page published", invalidate: jest.fn(), action: { label: "View page", onClick } }),
    );

    await userEvent.click(await screen.findByRole("button", { name: "View page" }));

    await waitFor(() => expect(onClick).toHaveBeenCalledTimes(1));
    expect(applyHeldActionAction).toHaveBeenCalledWith("h1");
    expect(cancelHeldActionAction).not.toHaveBeenCalled();
  });

  it("lets the caller go of what it drew ahead only after the lists are read again", async () => {
    jest.mocked(holdActionAction).mockResolvedValue(held(100));
    render(<Toaster />);
    const order: string[] = [];
    await act(() =>
      holdWithUndo({
        kind: "TIME_OFF_APPROVE",
        targetId: "r1",
        message: "Time off approved",
        invalidate: () => order.push("read"),
        onSettled: () => order.push("settled"),
      }),
    );
    await waitFor(() => expect(order).toEqual(["read", "read", "settled"]), { timeout: APPLIED_SETTLE_MS + 1500 });
  });

  it("waits while the keyboard is on Undo, on the server too", async () => {
    jest.mocked(holdActionAction).mockResolvedValue(held(300));
    const user = userEvent.setup();
    render(<Toaster />);
    await act(() => approve());
    const undo = await undoButton();
    jest.spyOn(undo, "matches").mockImplementation((selector) => selector === ":focus-visible");

    act(() => undo.focus());
    expect(waitHeldActionAction).toHaveBeenCalledWith("h1");
    await act(() => new Promise((resolve) => setTimeout(resolve, 700)));
    expect(screen.getByText("Time off approved")).toBeInTheDocument();

    await user.keyboard("{Enter}");
    await waitFor(() => expect(cancelHeldActionAction).toHaveBeenCalledWith("h1"));
  });

  it("waits from the card itself, where Tab stops before Undo", async () => {
    jest.mocked(holdActionAction).mockResolvedValue(held(300));
    render(<Toaster />);
    await act(() => approve());
    const box = (await undoButton()).closest<HTMLElement>("[data-sonner-toast]")!;
    jest.spyOn(box, "matches").mockImplementation((selector) => selector === ":focus-visible");

    act(() => box.focus());
    expect(waitHeldActionAction).toHaveBeenCalledWith("h1");
    await act(() => new Promise((resolve) => setTimeout(resolve, 700)));
    expect(screen.getByText("Time off approved")).toBeInTheDocument();
  });
});
