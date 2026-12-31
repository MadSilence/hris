import { act, fireEvent, render, screen } from "@testing-library/react";
import { ConfirmActionModal } from "./ConfirmActionModal";

const words = { isOpen: true, title: "Archive Sales?", description: "It leaves the lists.", confirmLabel: "Archive" };

describe("ConfirmActionModal", () => {
  it("runs the action itself, holds the button meanwhile and keeps the refusal inside", async () => {
    let refuse: (problem: string | null) => void = () => {};
    const onRunAction = jest.fn(() => new Promise<string | null>((resolve) => { refuse = resolve; }));
    render(<ConfirmActionModal {...words} onRunAction={onRunAction} onCancelAction={jest.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    expect(screen.getByRole("button", { name: "Archive…" })).toBeDisabled();

    await act(async () => refuse("Somebody is still on it."));
    expect(screen.getByRole("alertdialog")).toHaveTextContent("Somebody is still on it.");
    expect(screen.getByRole("button", { name: "Archive" })).toBeEnabled();
  });

  it("leaves only Cancel when the action cannot be done", () => {
    render(<ConfirmActionModal {...words} confirmHidden onConfirmAction={jest.fn()} onCancelAction={jest.fn()} />);
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Cancel"]);
  });
});

it("says so inside, and frees the button, when the request never got there", async () => {
  const onRunAction = jest.fn().mockRejectedValue(new TypeError("Failed to fetch"));
  render(<ConfirmActionModal {...words} onRunAction={onRunAction} onCancelAction={jest.fn()} />);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Archive" })); });
  expect(screen.getByRole("alertdialog")).toHaveTextContent("We couldn’t reach the server");
  expect(screen.getByRole("button", { name: "Archive" })).toBeEnabled();
});
