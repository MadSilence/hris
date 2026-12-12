/**
 * @jest-environment node
 */
const getRootDocuments = jest.fn();
jest.mock("@/api/modules/documents/services/hrisDocumentsService", () => ({
  hrisDocumentsService: { getRootDocuments: (...args: unknown[]) => getRootDocuments(...args) },
}));

import { runOperation } from "../registry";

const PERSON = "11111111-1111-4111-8111-111111111111";

const doc = (id: string, createdAt: string, extra: Record<string, unknown> = {}) => ({
  id,
  name: `${id}.pdf`,
  mimeType: "application/pdf",
  sizeBytes: 1,
  userId: PERSON,
  uploadedBy: PERSON,
  createdAt,
  folderId: null,
  isStarred: false,
  categoryId: null,
  categoryName: null,
  visibility: "HR_ONLY",
  ...extra,
});

describe("list_person_documents", () => {
  it("reads every folder of the person, newest first, with the folder named and the expiry carried", async () => {
    getRootDocuments.mockResolvedValue({
      folderId: null,
      parentId: null,
      folders: [],
      folderNames: { f1: "Contracts" },
      documents: [
        doc("old", "2026-01-01T00:00:00Z", { folderId: "f1", categoryName: "Contract", visibility: "VISIBLE_TO_EMPLOYEE" }),
        doc("new", "2026-06-01T00:00:00Z", { expiresOn: "2026-12-20", expiryState: "EXPIRING" }),
      ],
    });

    const out = (await runOperation("panel", "list_person_documents", { personId: PERSON })) as {
      items: Record<string, unknown>[];
      total: number;
    };

    expect(getRootDocuments).toHaveBeenCalledWith(PERSON, true);
    expect(out.items.map((i) => i.id)).toEqual(["new", "old"]);
    expect(out.items[0]).toMatchObject({ folder: null, expiresOn: "2026-12-20", expiryState: "EXPIRING", visibleToPerson: false });
    expect(out.items[1]).toMatchObject({ folder: "Contracts", category: "Contract", expiresOn: null, visibleToPerson: true });
    expect(out.total).toBe(2);
  });
});
