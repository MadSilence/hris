import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { hrisDocumentsService } from "@/api/modules/documents/services/hrisDocumentsService";
import { ApiError } from "@/components/clients/exceptions";
import { useCreateDocumentsFolder } from "../../hooks/documentsFolder/useCreateDocumentsFolder";
import type { usePersonalDocuments } from "../../hooks/document/usePersonalDocuments";
import { FolderWindows } from "./FolderWindows";

jest.mock("@/api/modules/documents/services/hrisDocumentsService", () => ({ hrisDocumentsService: { createFolder: jest.fn(), updateFolderLook: jest.fn() } }));
jest.mock("../../hooks/documentsFolder/useDocumentsFolderDeleteImpact", () => ({ useDocumentsFolderDeleteImpact: () => ({}) }));
jest.mock("../../hooks/useRefreshDocuments", () => ({ useRefreshDocuments: () => ({ folders: jest.fn() }) }));
jest.mock("../modals/DeleteDocumentsFolderModal", () => ({ DeleteDocumentsFolderModal: () => null }));
jest.mock("../modals/RenameDocumentsFolderModal", () => ({ RenameDocumentsFolderModal: () => null }));

const create = jest.mocked(hrisDocumentsService.createFolder);

const Window = ({ onClose }: { onClose: () => void }) => {
  const folder = useCreateDocumentsFolder();
  const docs = {
    createFolder: (name: string, look: { icon: string | null; color: string | null }) => folder.mutateAsync({ userId: "ann", name, parentId: null, ...look }),
    createFolderError: folder.error,
    resetCreateFolder: folder.reset,
  } as unknown as ReturnType<typeof usePersonalDocuments>;
  return <FolderWindows userId="ann" docs={docs} isOwnSpace ownerName="Ann" open={{ kind: "create" }} onClose={onClose} />;
};

it("makes a folder with its colour in one call, and stays open with nothing made when that is refused", async () => {
  const onClose = jest.fn();
  render(<QueryClientProvider client={new QueryClient()}><Window onClose={onClose} /></QueryClientProvider>);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Papers" } });
  const colours = within(screen.getByRole("radiogroup", { name: "Color" })).getAllByRole("radio");
  fireEvent.click(colours[colours.length - 1]);
  const press = () => act(async () => { fireEvent.submit(document.querySelector("form") as HTMLFormElement); });

  create.mockRejectedValueOnce(new ApiError("No", { status: 409 }));
  await press();
  expect(onClose).not.toHaveBeenCalled();

  create.mockResolvedValue({ id: "f1" });
  await press();
  expect(onClose).toHaveBeenCalled();
  expect(create).toHaveBeenCalledTimes(2);
  expect(create).toHaveBeenLastCalledWith("ann", { name: "Papers", parentId: null, icon: null, color: expect.any(String) });
  expect(hrisDocumentsService.updateFolderLook).not.toHaveBeenCalled();
});
