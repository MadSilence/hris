import * as React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./dialog";

/** A window opened without a Dialog.Trigger — from a card, by Enter — as the board and the editor open theirs. */
function Board() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <div role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setOpen(true)}>
        Card
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Task</DialogTitle>
          <DialogDescription>Details</DialogDescription>
        </DialogContent>
      </Dialog>
    </>
  );
}

describe("Dialog — focus on closing", () => {
  it("gives focus back to the card it was opened from, which is no trigger", async () => {
    render(<Board />);
    const card = screen.getByRole("button", { name: "Card" });
    card.focus();
    fireEvent.keyDown(card, { key: "Enter" });
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(document.activeElement).not.toBe(card);

    await act(async () => {
      fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(document.activeElement).toBe(card));
  });
});
