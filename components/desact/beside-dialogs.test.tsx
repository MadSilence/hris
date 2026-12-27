import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { BesideDialogs, OverDialogs, useTopDialog } from "./beside-dialogs";
import { Dialog, DialogContent, DialogTitle } from "./dialog";

const Page: React.FC = () => {
  const [open, setOpen] = React.useState(true);
  const top = useTopDialog();
  return (
    <>
      <main>
        <button type="button">page</button>
        <output>{top?.querySelector("[data-slot='dialog-title']")?.textContent ?? "no dialog"}</output>
      </main>
      <BesideDialogs width="400px">
        <input aria-label="Ask" />
      </BesideDialogs>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Add office</DialogTitle>
          <input aria-label="Name" />
        </DialogContent>
      </Dialog>
    </>
  );
};

// Radix starts listening for presses outside a tick after it opens.
const opened = async () => {
  render(<Page />);
  await act(async () => void (await new Promise((done) => setTimeout(done, 0))));
};

describe("the strip beside a dialog", () => {
  it("takes the focus and keeps it, where the page behind may not", async () => {
    await opened();
    act(() => screen.getByRole("textbox", { name: "Ask" }).focus());
    expect(screen.getByRole("textbox", { name: "Ask" })).toHaveFocus();
    act(() => screen.getByText("page").focus());
    expect(screen.getByText("page")).not.toHaveFocus();
  });

  it("is not hidden from a screen reader with the rest", async () => {
    await opened();
    expect(screen.getByRole("textbox", { name: "Ask" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "page" })).toBeNull();
  });

  it("can be pressed and left with Escape without closing the dialog", async () => {
    await opened();
    const ask = screen.getByRole("textbox", { name: "Ask" });
    fireEvent.pointerDown(ask);
    fireEvent.click(ask);
    fireEvent.keyDown(ask, { key: "Escape" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByLabelText("Name"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("names the dialog on top, and tells dialogs how much of the window it takes", async () => {
    await opened();
    expect(screen.getByText("Add office", { selector: "output" })).toBeInTheDocument();
    expect(document.documentElement.style.getPropertyValue("--beside-dialog")).toBe("400px");
    fireEvent.keyDown(screen.getByLabelText("Name"), { key: "Escape" });
    expect(screen.getByText("no dialog")).toBeInTheDocument();
  });
});

describe("a toast over an open dialog", () => {
  const Over: React.FC<{ onUndo: () => void }> = ({ onUndo }) => {
    const [open, setOpen] = React.useState(true);
    return (
      <div>
        <OverDialogs>
          <button type="button" onClick={onUndo}>Undo</button>
        </OverDialogs>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>Share</DialogTitle>
          </DialogContent>
        </Dialog>
      </div>
    );
  };

  it("is pressed without the dialog taking it for a press outside", async () => {
    const onUndo = jest.fn();
    render(<Over onUndo={onUndo} />);
    await act(async () => void (await new Promise((done) => setTimeout(done, 0))));
    const undo = screen.getByText("Undo");
    // The page is not pressable while a modal is open; what sits over it is.
    expect(undo.parentElement).toHaveClass("pointer-events-auto");
    expect(undo.parentElement?.parentElement).toBe(document.body);
    fireEvent.pointerDown(undo);
    fireEvent.click(undo);
    expect(onUndo).toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    act(() => undo.focus());
    expect(undo).toHaveFocus();
  });
});
