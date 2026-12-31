import { ForbiddenError } from "@/components/clients/exceptions";
import { hrisApiHubService } from "@/api/modules/hub/services";
import { hrisApiSigningService } from "@/api/modules/signing/services";
import { cut, NOT_VISIBLE, type Operation } from "../operation";

const contains = (name: string | null, query: string) => (name ?? "").toLowerCase().includes(query);

/** A trash the reader may not open is said as such; any other failure is the call's own. */
const ifAllowed = async <T>(read: () => Promise<T>): Promise<T | typeof NOT_VISIBLE> => {
  try {
    return await read();
  } catch (error) {
    if (error instanceof ForbiddenError) return NOT_VISIBLE;
    throw error;
  }
};

/** What waits in the two trashes, as far as the reader may bring it back or manage it. */
export const listTrash: Operation<{ query?: string }> = {
  name: "list_trash",
  description:
    "Lists what is in the two trashes and can still be restored, newest first: deleted documents of the people whose " +
    "documents you manage, and deleted posts and pages of the company hub you may change. Each has its name, when it " +
    "was deleted and the days left. Use it for \"restore the page X\", \"is X in the trash?\", \"what did we delete?\". " +
    "A document with canRestore false is of a deleted profile: it can only be downloaded. It restores nothing: name the link.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: { query: { type: "string", maxLength: 200, description: "Part of the name of what was deleted." } },
    additionalProperties: false,
  },
  handler: async ({ query }) => {
    const q = (query ?? "").trim();
    const [documents, hub] = await Promise.all([
      ifAllowed(async () => {
        const { rows, retentionDays } = await hrisApiSigningService.sectionTrash({ q: q || undefined });
        return {
          keptDays: retentionDays,
          link: "/documents?view=trash",
          ...cut(rows.map((r) => ({
            name: r.document.name,
            personId: r.personId,
            personName: r.personName,
            wasIn: r.folderName,
            deletedAt: r.document.deletedAt ?? null,
            daysLeft: r.daysLeft,
            canRestore: r.personId !== null,
          }))),
        };
      }),
      ifAllowed(async () => {
        const { trash } = await hrisApiHubService.removed();
        return {
          link: "/hub/handbook?view=trash",
          ...cut(trash.filter((i) => contains(i.title, q.toLowerCase())).map((i) => ({
            name: i.title,
            kind: i.type,
            deletedAt: i.removedAt,
            deletedBy: i.removedByName,
            daysLeft: i.daysLeft,
          }))),
        };
      }),
    ]);
    return { documents, hub };
  },
};
