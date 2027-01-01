import { act, fireEvent, render, screen } from "@testing-library/react";
import { BackupCodesSheet } from "./MfaPieces";

const copyWith = async (writeText: () => Promise<void>) => {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  render(<BackupCodesSheet codes={["aaaa-bbbb"]} onDone={jest.fn()} />);
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Copy" })));
};

describe("copying the backup codes", () => {
  it("says Copied once they are on the clipboard", async () => {
    await copyWith(() => Promise.resolve());
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  it("says they were not copied when the browser refuses", async () => {
    await copyWith(() => Promise.reject(new Error("Write permission denied")));
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn’t copy. Select the text and copy it by hand.");
  });
});
