import { fireEvent, render, screen } from "@testing-library/react";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import { partialMock } from "@/test/types";
import { DocumentPicker } from "./DocumentPicker";

const mockContent = jest.fn();
let mockDone: (uploaded: DocumentDTO[]) => void = () => undefined;
let mockMayEdit = true;

jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => mockMayEdit }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useOptionalCurrentUserId: () => "reader" }));
jest.mock("@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useDocumentsContent", () => ({
  useDocumentsContent: (args: unknown) => mockContent(args),
}));
jest.mock("@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/usePersonalDocuments/usePersonalDocuments", () => ({
  folderNamesOf: (content?: { folders: { id: string; name: string }[] }) => new Map((content?.folders ?? []).map((f) => [f.id, f.name])),
}));
jest.mock("@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/useDocumentCategories", () => ({
  useDocumentCategories: () => ({ data: [] }),
}));
jest.mock("@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useUploadEach", () => ({
  useUploadEach: ({ onDone }: { onDone: (uploaded: DocumentDTO[]) => void }) => {
    mockDone = onDone;
    return { upload: jest.fn(), uploading: false, statuses: {}, newFolder: null, error: null, reset: jest.fn() };
  },
}));
jest.mock("@/components/modules/organization/modules/profile/modules/personalDocuments/components/modals/UploadDocumentModal", () => ({
  UploadDocumentModal: () => <button type="button" onClick={() => mockDone([file("new", "fresh.pdf")])}>finish upload</button>,
}));

const file = (id: string, name: string, folderId: string | null = null) =>
  partialMock<DocumentDTO>({ id, name, folderId, sizeBytes: 1200, createdAt: "2026-06-12T10:00:00Z" });

const kate = { id: "kate", name: "Kate" };

beforeEach(() => {
  mockMayEdit = true;
  mockContent.mockReturnValue({
    data: { folders: [{ id: "f1", name: "IDs and permits" }, { id: "f2", name: "Empty" }], documents: [file("d1", "permit.pdf", "f1"), file("d2", "cv.pdf")] },
    isLoading: false,
    error: null,
  });
});

const openField = () => fireEvent.click(screen.getByRole("button", { name: /^Right to work/ }));

describe("DocumentPicker", () => {
  it("lists the folders that hold files, then the loose files, and picks one from inside a folder", () => {
    const onChange = jest.fn();
    render(<DocumentPicker rawValue={null} onChange={onChange} owner={kate} label="Right to work" />);
    openField();
    expect(screen.getByText("Kate’s Documents")).toBeInTheDocument();
    expect(screen.getByText("cv.pdf")).toBeInTheDocument();
    expect(screen.queryByText("Empty")).not.toBeInTheDocument();
    expect(screen.queryByText("permit.pdf")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("IDs and permits"));
    expect(screen.queryByText("cv.pdf")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("permit.pdf"));
    expect(onChange).toHaveBeenCalledWith("d1");
  });

  it("looks in every folder while something is typed", () => {
    render(<DocumentPicker rawValue={null} onChange={jest.fn()} owner={kate} label="Right to work" />);
    openField();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "PERM" } });
    expect(screen.getByText("permit.pdf")).toBeInTheDocument();
    expect(screen.queryByText("cv.pdf")).not.toBeInTheDocument();
  });

  it("names the picked file, and takes the uploaded one", () => {
    const onChange = jest.fn();
    render(<DocumentPicker rawValue={{ id: "d2", name: "cv.pdf", sizeBytes: 1200 }} onChange={onChange} owner={kate} label="Right to work" />);
    expect(screen.getByRole("button", { name: "Right to work: cv.pdf" })).toBeInTheDocument();
    openField();
    fireEvent.click(screen.getByRole("button", { name: "Upload a new one" }));
    fireEvent.click(screen.getByText("finish upload"));
    expect(onChange).toHaveBeenCalledWith("new");
  });

  it("offers no upload to a reader who may not add to the person's Documents", () => {
    mockMayEdit = false;
    render(<DocumentPicker rawValue={null} onChange={jest.fn()} owner={kate} label="Right to work" />);
    openField();
    expect(screen.queryByRole("button", { name: "Upload a new one" })).not.toBeInTheDocument();
  });
});
