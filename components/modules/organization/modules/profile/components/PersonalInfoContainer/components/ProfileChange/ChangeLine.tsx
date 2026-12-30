"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CancelCircleIcon, HourglassIcon, UserCheck01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import type { ProfileChange } from "@/models/profileChanges";

/** What a row needs to know of its field's change: it is the reader's own, waiting or declined. */
export type RowChange = {
  change?: ProfileChange;
  onTakeBack?: (change: ProfileChange) => void;
  /** Said under the field once it is changed; a section where every field waits says it once at its top. */
  approvalNote?: boolean;
  /** In the window that asks for the field: nothing to compare with and to undo, and the approval is said at once. */
  asked?: boolean;
};

const LinkButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button type="button" onClick={onClick} className="font-medium text-accent-text underline-offset-4 hover:underline">{children}</button>
);

/**
 * Under the person's own field: that its change waits for approval, or who declined it. `value` is what waits where the
 * field still holds an older value, in one line of words.
 */
export const ChangeLine: React.FC<{
  change: ProfileChange;
  value?: React.ReactNode;
  /** The field shows the older value. */
  held: boolean;
  onTakeBack?: (change: ProfileChange) => void;
  onChange: () => void;
}> = ({ change, value, held, onTakeBack, onChange }) => {
  const t = useTranslations("profileChanges");
  if (change.status === "DECLINED") {
    return (
      <span className="mt-0.5 flex items-start gap-1.5 text-label font-normal text-status-declined-text">
        <Icon icon={CancelCircleIcon} className="mt-[3px] size-3.5 shrink-0" />
        <span className="min-w-0 [overflow-wrap:anywhere]">
          {change.comment
            ? t("declined.withComment", { name: change.decidedBy ?? "", comment: change.comment })
            : t("declined.line", { name: change.decidedBy ?? "" })}
          {" · "}
          <LinkButton onClick={onChange}>{t("declined.change")}</LinkButton>
        </span>
      </span>
    );
  }
  return (
    <span className="mt-0.5 flex items-start gap-1.5 text-label font-normal text-status-pending-text">
      <Icon icon={HourglassIcon} className="mt-[3px] size-3.5 shrink-0 text-status-pending-fill" />
      <span className="min-w-0 [overflow-wrap:anywhere]">
        {change.empties
          ? t("waiting.clearing")
          : !held
            ? t("waiting.line")
            : value
              ? t.rich("waiting.value", { value: () => value })
              : t("waiting.change")}
        {onTakeBack && (
          <>
            {" · "}
            <LinkButton onClick={() => onTakeBack(change)}>{t("waiting.takeBack")}</LinkButton>
          </>
        )}
      </span>
    </span>
  );
};

/** Said in Edit, before Save: of one field under it, or of a whole section at its top. */
export const ApprovalNote: React.FC<{ section?: boolean }> = ({ section = false }) => {
  const t = useTranslations("profileChanges");
  return (
    <p className={section ? "flex items-center gap-1.5 pb-1 text-label text-secondary" : "mt-1.5 flex items-center gap-1.5 text-label font-normal text-secondary"}>
      <Icon icon={UserCheck01Icon} size="sm" className="shrink-0" />
      {section ? t("note.section") : t("note.one")}
    </p>
  );
};
