import { act, fireEvent, render, screen } from "@testing-library/react";
import { saveBlob } from "@/lib/saveBlob";
import { BackupCodesSheet } from "./MfaPieces";

jest.mock("@/lib/saveBlob", () => ({ saveBlob: jest.fn() }));

const asText = (blob: Blob) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsText(blob);
  });

it("saves the codes as a file that says what they are", async () => {
  render(<BackupCodesSheet codes={["aaaa-bbbb", "cccc-dddd"]} onDone={jest.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "Download" }));
  const [file, name] = jest.mocked(saveBlob).mock.calls[0];
  expect(name).toBe("backup-codes.txt");
  expect(await asText(file)).toBe("Backup codes — each works once.\n\naaaa-bbbb\ncccc-dddd\n");
});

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
