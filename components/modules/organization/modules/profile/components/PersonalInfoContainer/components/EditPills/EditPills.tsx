import * as React from "react";
import { useTranslations } from "next-intl";
import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";

/*
 * The record's one edit control, in the bottom-right corner of the tab: "Edit" while reading, then
 * "N changes · Cancel · Save" in the same spot. Pill-shaped on purpose — it floats over the page like the Filter pill.
 */
const PLACE = "absolute bottom-0 right-10 flex items-center rounded-pill bg-card shadow-dialog";

/**
 * Holds a pill at the bottom of the window while the page scrolls under it. It takes no room of its own, so it has to
 * be the last child of a column that fills the page — `mt-auto` keeps it at the page's foot when the tab is short.
 */
const Dock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="sticky bottom-[calc(var(--page-padding-y)+28px)] z-10 mt-auto h-0">{children}</div>
);

export const EditPill: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const tCommon = useTranslations("common");
  return (
    <Dock>
      <button
        type="button"
        onClick={onClick}
        className={`${PLACE} h-12 gap-2 border border-field pl-[18px] pr-[22px] text-record font-medium text-primary hover:bg-subtle`}
      >
        <Icon icon={PencilEdit02Icon} className="size-[18px]" />
        {tCommon("actions.edit")}
      </button>
    </Dock>
  );
};

export const ChangesPill: React.FC<{
  /** Fields that differ from what was loaded; with none the pill says only Cancel · Save. */
  changeCount: number;
  isSaving: boolean;
  /** What the server said when the save was refused. The draft stays, so it can be fixed. */
  error?: string | null;
  onCancel: () => void;
  onSave: () => void;
  /** What a screen reader calls the region; Personal info's by default. */
  label?: string;
}> = ({ changeCount, isSaving, error, onCancel, onSave, label }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  return (
    <Dock>
      <div
        role="region"
        aria-label={label ?? t("profile.record.editing")}
        className={`${PLACE} h-14 max-w-[calc(100%-5rem)] gap-2 border border-divider px-2.5`}
      >
        {error && (
          <span role="alert" className="min-w-0 truncate pl-3.5 text-body text-danger-text" title={error}>
            {error}
          </span>
        )}
        {changeCount > 0 && (
          <span className="shrink-0 pl-3.5 pr-2 text-body font-medium text-secondary">
            {t("profile.record.changes", { count: changeCount })}
          </span>
        )}
        <Button type="button" variant="ghost" className="rounded-pill" onClick={onCancel} disabled={isSaving}>
          {tCommon("actions.cancel")}
        </Button>
        <Button
          type="button"
          className="rounded-pill"
          onClick={onSave}
          loading={isSaving}
          loadingLabel={tCommon("actions.saving")}
        >
          {tCommon("actions.save")}
        </Button>
      </div>
    </Dock>
  );
};
