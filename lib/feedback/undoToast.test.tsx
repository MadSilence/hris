import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast, Toaster } from "sonner";
import { Toaster as AppToaster } from "@/components/desact/sonner";
import { NamedLine, showUndoToast, UNDO_WINDOW_MS } from "./undoToast";

const showError = jest.fn();
jest.mock("@/lib/errors/errorToast", () => ({
  showError: (error: unknown) => showError(error),
  toastText: (message: string) => message,
}));

const renderToaster = () => render(<Toaster />);

describe("showUndoToast", () => {
  beforeEach(() => {
    showError.mockClear();
  });

  // sonner 2.0.8 replays every toast still active to a newly mounted Toaster: without this, a test pressed the
  // previous test's card.
  afterEach(() => {
    act(() => {
      toast.dismiss();
    });
  });

  it("draws one card inside the app's toaster, not a card within a card", async () => {
    render(<AppToaster />);
    showUndoToast({ message: "Moved to Contracts", onUndo: jest.fn() });

    await screen.findByText("Moved to Contracts");
    expect(document.querySelectorAll(".shadow-popover")).toHaveLength(1);
  }, 30_000);

  it("says what happened and offers to undo it", async () => {
    renderToaster();
    showUndoToast({ message: "Annual Leave archived", onUndo: jest.fn() });

    expect(await screen.findByText("Annual Leave archived")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /undo/i })).toBeInTheDocument();
  });

  it.each([
    ["Annual Leave archived", "Annual Leave", ["Annual Leave", " archived"]],
    ["Deleted Annual Leave", "Annual Leave", ["Deleted ", "Annual Leave"]],
  ])("cuts the name of %s, never the rest of the line", (message, name, parts) => {
    const { container } = render(<NamedLine message={message} name={name} />);
    const spans = Array.from(container.firstElementChild?.children ?? []);
    expect(spans.map((span) => span.textContent)).toEqual(parts);
    const gives = spans.map((span) => /shrink-\[999\]/.test(span.className));
    expect(gives).toEqual(parts.map((part) => part === name));
  });

  it("runs the undo when it is pressed", async () => {
    const user = userEvent.setup();
    const onUndo = jest.fn();

    renderToaster();
    showUndoToast({ message: "Annual Leave archived", onUndo });

    await user.click(await screen.findByRole("button", { name: /undo/i }));

    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it("takes the card away as it runs, so the undo cannot be pressed twice", async () => {
    const user = userEvent.setup();

    renderToaster();
    showUndoToast({ message: "Annual Leave archived", onUndo: jest.fn() });

    await user.click(await screen.findByRole("button", { name: /undo/i }));

    await waitFor(() =>
      expect(screen.queryByRole("button", { name: /undo/i })).not.toBeInTheDocument(),
    );
  });

  it("surfaces a failed undo as an ordinary error rather than swallowing it", async () => {
    const user = userEvent.setup();
    const boom = new Error("nope");

    renderToaster();
    showUndoToast({
      message: "Annual Leave archived",
      onUndo: () => Promise.reject(boom),
    });

    await user.click(await screen.findByRole("button", { name: /undo/i }));

    await waitFor(() => expect(showError).toHaveBeenCalledWith(boom));
  });

  it("is one Tab away after an act on the keyboard, and Tab past it returns to the reader's place", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button" onClick={() => showUndoToast({ message: "Archived", onUndo: jest.fn() })}>Archive</button>
        <button type="button">Next</button>
        <Toaster />
      </>,
    );
    await user.tab();
    await user.keyboard("{Enter}");
    const undo = await screen.findByRole("button", { name: "Undo" });
    expect(screen.getByRole("button", { name: "Archive" })).toHaveFocus();

    await user.tab();
    expect(undo).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Archive" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus();
  });

  it("leaves Tab alone after a click", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button" onClick={() => showUndoToast({ message: "Archived", onUndo: jest.fn() })}>Archive</button>
        <button type="button">Next</button>
        <Toaster />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Archive" }));
    await screen.findByRole("button", { name: "Undo" });
    await user.tab();
    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus();
  });

  it("is the designers' card: one text action, no close button, no bar", async () => {
    renderToaster();
    showUndoToast({ message: "Annual Leave archived", onUndo: jest.fn() });

    await screen.findByText("Annual Leave archived");

    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Undo"]);
    expect(document.body.querySelector('[style*="undo-drain"]')).toBeNull();
    expect(UNDO_WINDOW_MS).toBe(5000);
  });
});
