import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ApiError } from "@/components/clients/exceptions";
import { ActionStatus } from "@/components/models/ActionStatus";
import { ImportWindow } from "./ImportWindow";

const upload = jest.fn();
const google = jest.fn();
const toast = jest.fn();
jest.mock("sonner", () => ({ toast: Object.assign((text: string) => toast(text), { error: (text: string) => toast(text) }) }));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: { upload } }) }));
jest.mock("../actions", () => ({ importGoogleDocumentAction: (link: string) => google(link) }));

const onClose = jest.fn();
const file = (name: string, size = 10) => {
  const made = new File(["x"], name);
  Object.defineProperty(made, "size", { value: size });
  return made;
};
const choose = (...files: File[]) => fireEvent.change(screen.getByLabelText("Files to import"), { target: { files } });

describe("importing documents", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    upload.mockResolvedValue({ id: "i" });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ImportWindow onClose={onClose} />
      </QueryClientProvider>,
    );
  });

  it("closes at once and sends the files one by one", async () => {
    choose(file("A.docx"), file("B.DOCX"));
    expect(onClose).toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith("Importing 2 documents…");
    await waitFor(() => expect(upload).toHaveBeenCalledTimes(2));
  });

  it("names the file the server could not open, and still sends the next", async () => {
    upload.mockRejectedValueOnce(new ApiError("no", { status: 400, code: "D00033" }));
    choose(file("A.docx"), file("B.docx"));
    await waitFor(() => expect(upload).toHaveBeenCalledTimes(2));
    expect(toast).toHaveBeenLastCalledWith("A.docx can’t be imported. Use a .docx file or a Google Docs link");
  });

  it.each([
    ["Contract.pdf", 10, "Contract.pdf can’t be imported. Use a .docx file or a Google Docs link"],
    ["Big.docx", 21 * 1024 * 1024, "Big.docx is over 20 MB"],
  ])("sends nothing when one is wrong: %s", (name, size, words) => {
    choose(file("A.docx"), file(name, size));
    expect(screen.getByRole("alert")).toHaveTextContent(words);
    expect(upload).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("says how to open a Google document that is closed, and keeps the link", async () => {
    google.mockResolvedValue({ status: ActionStatus.ERROR, code: "D00069", errorMessage: "?" });
    fireEvent.change(screen.getByLabelText("Google Docs link"), { target: { value: " https://docs.google.com/document/d/1 " } });
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Import" })));
    expect(google).toHaveBeenCalledWith("https://docs.google.com/document/d/1");
    expect(screen.getByRole("alert")).toHaveTextContent("In Google Docs, press Share and choose “Anyone with the link”");
    expect(onClose).not.toHaveBeenCalled();
  });
});
