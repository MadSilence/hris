import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useDocumentTrash } from "@/components/modules/organization/modules/profile/modules/personalDocuments/components/PersonalDocumentsTrash";
import { useDeletePersonalDocument } from "./useDeletePersonalDocument";

const mockTrash: { id: string }[] = [];
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => Promise.resolve([...mockTrash]) } }),
}));
jest.mock("@/components/modules/assistant", () => ({ useAskAboutSelection: () => undefined }));
jest.mock(
  "@/components/modules/organization/modules/profile/modules/personalDocuments/actions/document/deletePersonalDocumentAction",
  () => ({
    deletePersonalDocumentAction: async ({ documentId }: { documentId: string }) => {
      mockTrash.push({ id: documentId });
      return { status: "SUCCESS" };
    },
  }),
);

// The way to Trash is drawn only while the trash is known to hold something, once the person has no other file.
it("has the trash read again when a document goes, so the last one leaves a way to it", async () => {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => ({ trash: useDocumentTrash("u1"), remove: useDeletePersonalDocument() }), { wrapper });
  await waitFor(() => expect(result.current.trash.data).toEqual([]));

  await act(async () => {
    await result.current.remove.mutateAsync({ userId: "u1", documentId: "d1" });
  });

  await waitFor(() => expect(result.current.trash.data).toEqual([{ id: "d1" }]));
});
