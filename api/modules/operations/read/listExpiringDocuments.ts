import { hrisApiSigningService } from "@/api/modules/signing/services";
import { cut, type Operation } from "../operation";

/**
 * The Documents section's Expiring view: the window is each category's reminder period, so "soon" is Java's to
 * decide, not a number the model picks.
 */
export const listExpiringDocuments = {
  name: "list_expiring_documents",
  description:
    "Lists documents that are expiring soon or have already expired, soonest first — across everyone whose documents " +
    "you may see, or for one person. Each item has the person, the document's name and category, its expiry date, its " +
    "state (EXPIRING or EXPIRED) and the day a replacement was asked for, if one was.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid", description: "Only this person's documents." } },
    additionalProperties: false,
  },
  handler: async ({ personId }) => {
    const rows = await hrisApiSigningService.sectionExpiring(personId ? { personIds: [personId] } : {});
    const sorted = [...rows].sort((a, b) => (a.document.expiresOn ?? "").localeCompare(b.document.expiresOn ?? ""));
    return cut(
      sorted.map((r) => ({
        documentId: r.document.id,
        name: r.document.name,
        category: r.document.categoryName,
        personId: r.personId,
        personName: r.personName,
        expiresOn: r.document.expiresOn ?? null,
        expiryState: r.document.expiryState ?? null,
        replacementAskedOn: r.askedOn,
      })),
    );
  },
} satisfies Operation<{ personId?: string }>;
