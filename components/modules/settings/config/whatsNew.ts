import type { Messages } from "@/i18n/messages";

/** One update of noddo; its words are `whatsNew.items.<key>` in the `settings` catalogue. */
export type WhatsNewItem = { key: keyof Messages["settings"]["whatsNew"]["items"] & string; date: string };

/** What noddo has added, newest first. The Settings home shows the first four. */
export const whatsNew: WhatsNewItem[] = [
  { key: "lifecycle", date: "2026-12-16" },
  { key: "forms", date: "2026-12-15" },
  { key: "attendance", date: "2026-12-11" },
  { key: "reports", date: "2026-12-10" },
];
