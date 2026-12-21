import { fireEvent, render, screen } from "@testing-library/react";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "./dialog";

function Window({ withCancel, onClose = () => {} }: { withCancel: boolean; onClose?: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogTitle>Rename</DialogTitle>
        <DialogDescription>A name</DialogDescription>
        {withCancel && (
          <DialogFooter>
            <DialogCancel onClick={onClose} />
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

describe("Dialog — the corner ✕ and Cancel", () => {
  it("draws the ✕ when the window has no Cancel", () => {
    render(<Window withCancel={false} />);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("draws no ✕ when the footer has a Cancel, which reads Cancel and closes", () => {
    const onClose = jest.fn();
    render(<Window withCancel onClose={onClose} />);
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("gives the ✕ back when the Cancel goes away", () => {
    const { rerender } = render(<Window withCancel />);
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
    rerender(<Window withCancel={false} />);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });
});
