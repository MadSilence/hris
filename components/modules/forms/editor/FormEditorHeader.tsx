"use client";

import { useTranslations } from "next-intl";
import { ArchiveArrowUpIcon, ArrowLeft02Icon, SentIcon, Tick02Icon, ViewIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { FormIconTile } from "@/components/modules/forms/shared";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";
import type { FormCategory } from "@/models/forms";
import { CategoryPill } from "./CategoryPill";

export type SaveState = "saved" | "saving" | "notSaved" | "unsaved";

const BAR = "flex h-16 shrink-0 items-center gap-3 border-b border-divider bg-card pr-6 pl-6 xl:pr-16";

function BackButton({ onBack }: { onBack: () => void }) {
  const t = useTranslations("formsEditor");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("header.back")} onClick={onBack} className="text-tertiary">
          <Icon icon={ArrowLeft02Icon} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{t("header.back")}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Back · the form's icon, name and category · whether it is saved · Preview and Send. An archived form cannot be sent:
 * Unarchive stands in Send's place and brings it back.
 */
export function FormEditorHeader({
  name,
  colour,
  icon,
  category,
  archived,
  onCategory,
  onUnarchive,
  saveState,
  canEdit,
  busy,
  onBack,
  onRetry,
  onPreview,
  onSend,
  onSave,
  fromChat = false,
}: {
  name: string;
  colour: string;
  icon: string;
  category: FormCategory | null;
  archived: boolean;
  onCategory: (category: FormCategory) => void;
  onUnarchive: () => void;
  saveState: SaveState | null;
  canEdit: boolean;
  busy: boolean;
  onBack: () => void;
  onRetry: () => void;
  onPreview: () => void;
  onSend: () => void;
  /** A form drafted elsewhere is kept only when this is pressed; until then nothing saves on its own. */
  onSave?: () => void;
  fromChat?: boolean;
}) {
  const t = useTranslations("formsEditor");
  const tForms = useTranslations("forms");
  const shown = name.trim();
  return (
    <header className={BAR}>
      <BackButton onBack={onBack} />
      <FormIconTile colour={colour} icon={icon} size="sm" />
      <span className={cn("min-w-0 truncate font-heading text-section-title", shown ? "text-primary" : "text-tertiary")} title={shown || undefined}>
        {shown || tForms("untitled")}
      </span>
      {archived ? (
        <StatusBadge status="archived" label={tForms("archived")} />
      ) : (
        <CategoryPill value={category} readOnly={!canEdit} onChange={onCategory} />
      )}
      {fromChat && <span className="shrink-0 text-label font-normal text-tertiary">{t("header.fromChat")}</span>}
      {saveState && saveState !== "unsaved" && (
        <span
          role="status"
          className={cn(
            "flex shrink-0 items-center gap-1.5 text-label font-normal",
            saveState === "notSaved" ? "text-status-pending-text" : "text-tertiary",
          )}
        >
          {saveState === "saved" && <Icon icon={Tick02Icon} size="sm" />}
          {t(`header.${saveState}`)}
          {saveState === "notSaved" && (
            <Button type="button" variant="link" size="sm" onClick={onRetry}>
              {t("header.retry")}
            </Button>
          )}
        </span>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-2">
        {saveState === "unsaved" && onSave && (
          <Button type="button" variant="secondary" onClick={onSave} disabled={busy}>
            {t("header.save")}
          </Button>
        )}
        <Button type="button" variant="secondary" onClick={onPreview} disabled={busy} className="gap-1.5">
          <Icon icon={ViewIcon} size="sm" />
          {t("header.preview")}
        </Button>
        {canEdit &&
          (archived ? (
            <Button type="button" onClick={onUnarchive} disabled={busy} className="gap-1.5">
              <Icon icon={ArchiveArrowUpIcon} size="sm" />
              {tForms("page.archive.unarchive")}
            </Button>
          ) : (
            <Button type="button" onClick={onSend} disabled={busy} className="gap-1.5">
              <Icon icon={SentIcon} size="sm" />
              {tForms("send")}
            </Button>
          ))}
      </div>
    </header>
  );
}

/** The header while the form loads, or when it did not: Back alone works. */
export function FormEditorHeaderSkeleton({ onBack, loading }: { onBack: () => void; loading: boolean }) {
  const t = useTranslations("formsEditor");
  return (
    <header className={BAR}>
      <BackButton onBack={onBack} />
      {loading && (
        <>
          <Skeleton className="size-8 rounded-tag" />
          <Skeleton className="h-5 w-48" />
          <span className="sr-only" role="status">
            {t("header.loading")}
          </span>
        </>
      )}
    </header>
  );
}
