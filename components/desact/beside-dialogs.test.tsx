import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { BesideDialogs, useTopDialog } from "./beside-dialogs";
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
