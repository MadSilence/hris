import { render, screen, waitFor } from "@testing-library/react";
import { PreviewDocumentModal } from "./PreviewDocumentModal";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import { partialMock } from "@/test/types";

const file = (name: string, mimeType: string) =>
  partialMock<DocumentDTO>({ id: name, name, mimeType, createdAt: "2026-05-04T10:00:00Z", visibility: "HR_ONLY" });

const open = (document: DocumentDTO) => {
  const fetchDocument = jest.fn(() => new Promise<Blob>(() => undefined));
  render(<PreviewDocumentModal isOpen document={document} getDownloadUrl={(id) => `/download/${id}`}
    fetchDocument={fetchDocument} onCloseAction={jest.fn()} />);
  return fetchDocument;
};

describe("PreviewDocumentModal", () => {
  it("offers the download of a file it cannot show, and does not read it", () => {
    const fetchDocument = open(file("Salaries.csv", "text/csv"));

    expect(screen.getByText("This type of file can’t be shown here.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Download instead" })).toHaveAttribute("href", "/download/Salaries.csv");
    expect(fetchDocument).not.toHaveBeenCalled();
  });

  it("reads a picture to show it", async () => {
    const fetchDocument = open(file("Badge.png", "image/png"));

    await waitFor(() => expect(fetchDocument).toHaveBeenCalledWith("Badge.png"));
    expect(screen.queryByText("This type of file can’t be shown here.")).toBeNull();
  });
});
