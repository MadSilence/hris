import type { ReportDefinition } from "@/api/modules/reports/dto";

/** A report drafted in the chat, on its way to the report editor: it is not saved anywhere until Save report. */
export type ReportDraftHandoff = { name: string; definition: ReportDefinition; conversationId: string | null };

const KEY = "noddo.reportDraft.";

/** The address that opens the report editor on a drafted report; the draft waits in this tab's session. */
export const reportDraftHref = (key: string, draft: ReportDraftHandoff): string => {
  try {
    sessionStorage.setItem(KEY + key, JSON.stringify(draft));
  } catch {
    // A browser that keeps nothing opens Reports without the draft; the card still holds it.
  }
  return `/reports?draft=${encodeURIComponent(key)}`;
};

/** The draft waiting under `key`; it stays, so a reload opens the editor on it again. */
export const readReportDraft = (key: string): ReportDraftHandoff | null => {
  try {
    const raw = sessionStorage.getItem(KEY + key);
    return raw ? (JSON.parse(raw) as ReportDraftHandoff) : null;
  } catch {
    return null;
  }
};
