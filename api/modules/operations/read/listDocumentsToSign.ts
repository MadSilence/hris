import { hrisApiSigningService } from "@/api/modules/signing/services";
import type { EnvelopeDTO } from "@/api/modules/signing/dto";
import { cut, type Operation } from "../operation";

/** A signing without its signers' emails or a declined signer's reason: neither answers "who has not signed yet". */
export const signingView = (e: EnvelopeDTO) => ({
  title: e.title,
  status: e.status,
  sentAt: e.sentAt,
  dueOn: e.expiresAt,
  signers: [...e.signers]
    .sort((a, b) => a.order - b.order)
    .map((s) => ({ name: s.name, status: s.status, ...(s.isGuest ? { guest: true } : {}), askedAt: s.pendingSince, signedAt: s.signedAt })),
});

/** The Documents section's Out for signature view. */
export const listDocumentsToSign: Operation<{ personId?: string }> = {
  name: "list_documents_out_for_signature",
  description:
    "Lists documents out for signature, the closest due date first — across everyone whose documents you may see, or about one person. Each has the document, its status (SENT is waiting for signatures; DECLINED and EXPIRED ended without them and nobody has sent the document again), whom it is about, when it was sent and is due, and its signers in order: SIGNED, PENDING (their turn now) or WAITING (somebody signs before them). Documents the person asking has to sign themselves are in list_waiting_on_me.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid", description: "Only documents about this person." } },
    additionalProperties: false,
  },
  handler: async ({ personId }) => {
    const rows = await hrisApiSigningService.sectionSignings(personId ? { personIds: [personId] } : {});
    return cut(
      [...rows]
        .sort((a, b) => a.envelope.expiresAt.localeCompare(b.envelope.expiresAt))
        .map((r) => ({ ...signingView(r.envelope), personId: r.envelope.subjectUserId, personName: r.personName })),
    );
  },
};
