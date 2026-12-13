import type { WaitingOnMe } from "@/models/notifications/WaitingOnMe";
import { momentDay } from "@/lib/date";

/** One document waiting for the reader's signature, from either of the two places `/me/actions` lists them. */
export type ToSignRow = { envelopeId: string; title: string; dueOn: string | null; /** Who sent it, by name (never "HR"). */ from: string | null };

/**
 * What the reader has to sign: a signature a task stands for, and one sent from a profile that no task stands for.
 * Soonest due first, undated last; `/me/actions` lists only what still waits.
 */
export const toSignOf = (waiting: WaitingOnMe | undefined): ToSignRow[] => {
  if (!waiting) return [];
  const seen = new Set<string>();
  const rows: ToSignRow[] = [];
  for (const task of waiting.tasks ?? []) {
    if (task.kind !== "SIGN" || !task.envelopeId || seen.has(task.envelopeId)) continue;
    seen.add(task.envelopeId);
    rows.push({ envelopeId: task.envelopeId, title: task.title, dueOn: task.dueDate ?? null, from: task.requestedBy?.name ?? null });
  }
  for (const envelope of waiting.envelopes ?? []) {
    if (seen.has(envelope.id)) continue;
    seen.add(envelope.id);
    rows.push({ envelopeId: envelope.id, title: envelope.title, dueOn: envelope.expiresAt ? momentDay(envelope.expiresAt) : null, from: envelope.sentByName ?? null });
  }
  return rows.sort((a, b) => (a.dueOn ?? "9999").localeCompare(b.dueOn ?? "9999"));
};

/** The signing screen of one document — where Sign goes; signing is never done on Home. */
export const signHref = (envelopeId: string) => `/documents/sign/${envelopeId}`;
