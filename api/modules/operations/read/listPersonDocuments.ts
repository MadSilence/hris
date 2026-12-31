import { hrisDocumentsService } from "@/api/modules/documents/services/hrisDocumentsService";
import { cut, type Operation } from "../operation";

/** Every document of one person, in any folder, as their Documents tab lists them. */
export const listPersonDocuments = {
  name: "list_person_documents",
  description:
    "Lists a person's documents in any folder, newest first: each with its name, category, folder, when it was uploaded, " +
    "whether the person can see it, and its expiry date and state (VALID, EXPIRING or EXPIRED) when it has one.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid" } },
    required: ["personId"],
    additionalProperties: false,
  },
  handler: async ({ personId }) => {
    const content = await hrisDocumentsService.getRootDocuments(personId, true);
    const folders = new Map(content.folders.map((f) => [f.id, f.name]));
    const folderName = (id: string | null) => (id ? (content.folderNames?.[id] ?? folders.get(id) ?? null) : null);
    const documents = [...content.documents].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return cut(
      documents.map((d) => ({
        id: d.id,
        name: d.name,
        category: d.categoryName,
        folder: folderName(d.folderId),
        uploadedAt: d.createdAt,
        visibleToPerson: d.visibility === "VISIBLE_TO_EMPLOYEE",
        expiresOn: d.expiresOn ?? null,
        expiryState: d.expiryState ?? null,
        signedAt: d.signedAt ?? null,
      })),
    );
  },
} satisfies Operation<{ personId: string }>;
