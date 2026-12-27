import { act, renderHook } from "@testing-library/react";
import { useUploadEach } from "./useUploadEach";

const mockUpload = jest.fn();
const mockFolder = jest.fn();
jest.mock("../useUploadPersonalDocument", () => ({ useUploadPersonalDocument: () => ({ mutateAsync: mockUpload }) }));
jest.mock("../../documentsFolder/useCreateDocumentsFolder", () => ({ useCreateDocumentsFolder: () => ({ mutateAsync: mockFolder }) }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

const file = (name: string) => new File(["x"], name, { lastModified: 1 });
const values = (files: File[], over = {}) => ({ files, visibility: "HR_ONLY" as const, ...over });

beforeEach(() => {
  mockUpload.mockReset().mockResolvedValue({ data: { id: "d" } });
  mockFolder.mockReset().mockResolvedValue({ data: { id: "new" } });
});

const hook = () => {
  const onDone = jest.fn();
  return { onDone, ...renderHook(() => useUploadEach({ userId: "u", onDone })) };
};

describe("useUploadEach", () => {
  it("takes in what was added and changed while it runs", async () => {
    let now = values([file("a.pdf")]);
    mockUpload.mockImplementationOnce(async () => {
      now = values([file("a.pdf"), file("b.pdf")], { categoryId: "c" });
      return { data: { id: "a" } };
    });
    const { result, onDone } = hook();
    await act(() => result.current.upload(now, () => now));

    expect(mockUpload.mock.calls.map(([sent]) => [sent.file.name, sent.categoryId])).toEqual([["a.pdf", null], ["b.pdf", "c"]]);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("keeps the window open with a failed file, and sends only that one again", async () => {
    const now = values([file("a.pdf"), file("b.pdf")], { newFolderName: "Visas" });
    mockUpload.mockResolvedValueOnce({ data: { id: "a" } }).mockRejectedValueOnce(new Error("Minified React error 441"));
    const { result, onDone } = hook();
    await act(() => result.current.upload(now, () => now));

    expect(onDone).not.toHaveBeenCalled();
    expect(JSON.stringify(result.current.statuses)).not.toContain("Minified");
    expect(result.current.uploading).toBe(false);

    await act(() => result.current.upload(now, () => now));
    expect(mockUpload).toHaveBeenCalledTimes(3);
    expect(mockFolder).toHaveBeenCalledTimes(1);
    expect(mockUpload.mock.lastCall[0]).toMatchObject({ folderId: "new" });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("sends nothing more once the window closed", async () => {
    const now = values([file("a.pdf"), file("b.pdf")]);
    const { result, onDone } = hook();
    mockUpload.mockImplementationOnce(async () => {
      result.current.stop();
      return { data: { id: "a" } };
    });
    await act(() => result.current.upload(now, () => now));

    expect(mockUpload).toHaveBeenCalledTimes(1);
    expect(onDone).not.toHaveBeenCalled();
  });
});
