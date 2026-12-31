"use client";

import { useTranslations } from "next-intl";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";

type ArchiveKind =
  | "FORM_ARCHIVE" | "PROCESS_TEMPLATE_ARCHIVE" | "REVIEW_FORM_ARCHIVE" | "AUTOMATION_ARCHIVE" | "DOCUMENT_TEMPLATE_ARCHIVE"
  | "TIME_OFF_POLICY_ARCHIVE";

/**
 * Archives at once, with Undo and no question. Held on the server: archiving pauses flows and stops runs, and unarchiving
 * turns none of them on again. Resolves `true` once held; a refusal is shown as a card.
 */
export const useArchiveWithUndo = (kind: ArchiveKind, invalidate: () => unknown) => {
  const t = useTranslations("common");
  return (target: { id: string; name: string }): Promise<boolean> =>
    holdWithUndo({ kind, targetId: target.id, message: t("archivedToast", { name: target.name }), name: target.name, invalidate });
};
