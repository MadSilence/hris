import { copyText, copyWhenReady } from "./clipboard";

type Clip = { write?: jest.Mock; writeText?: jest.Mock };

const withClipboard = (clip: Clip | undefined) => {
  Object.defineProperty(navigator, "clipboard", { value: clip, configurable: true });
};

afterEach(() => {
  withClipboard(undefined);
  delete (globalThis as { ClipboardItem?: unknown }).ClipboardItem;
});

describe("copyText", () => {
  it("answers yes once the text is on the clipboard", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    withClipboard({ writeText });
    await expect(copyText("a")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("a");
  });

  it("answers no when the browser refuses", async () => {
    withClipboard({ writeText: jest.fn().mockRejectedValue(new Error("Write permission denied")) });
    await expect(copyText("a")).resolves.toBe(false);
  });

  it("answers no where there is no clipboard at all", async () => {
    await expect(copyText("a")).resolves.toBe(false);
  });
});

describe("copyWhenReady", () => {
  it("starts the write at once, before the text has arrived", async () => {
    (globalThis as { ClipboardItem?: unknown }).ClipboardItem = class {
      constructor(public items: Record<string, Promise<Blob>>) {}
    };
    const write = jest.fn().mockResolvedValue(undefined);
    withClipboard({ write });
    let arrive: (v: string) => void = () => {};
    const copied = copyWhenReady(new Promise<string>((r) => { arrive = r; }));
    expect(write).toHaveBeenCalledTimes(1);
    arrive("https://x/joining?token=t");
    await expect(copied).resolves.toBe(true);
  });

  it("says so when the browser refuses, without throwing", async () => {
    withClipboard({ writeText: jest.fn().mockRejectedValue(new Error("Write permission denied")) });
    await expect(copyWhenReady(Promise.resolve("t"))).resolves.toBe(false);
  });

  it("says so when the text never came", async () => {
    withClipboard({ writeText: jest.fn() });
    await expect(copyWhenReady(Promise.reject(new Error("refused")))).resolves.toBe(false);
  });

  it("says so where there is no clipboard at all", async () => {
    await expect(copyWhenReady(Promise.resolve("t"))).resolves.toBe(false);
  });
});
