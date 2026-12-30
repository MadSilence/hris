"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Copy01Icon, DashboardSquareAddIcon, DashboardSquareRemoveIcon, Csv01Icon, Delete02Icon, Download01Icon, Image01Icon, PinIcon, PinOffIcon, Share05Icon, Xls01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from "@/components/desact/dropdown-menu";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { useHint } from "@/components/modules/hints";

export type DownloadFormat = "XLSX" | "CSV" | "PICTURE";

/** What the ⋯ menu offers; an action left out is not shown — nothing is shown disabled. */
export type ReportCardActions = {
  pinned: boolean;
  /** The report's key or id, for the hints about one somebody keeps opening. */
  report?: string;
  onPin?: () => void;
  onUnpin?: () => void;
  /** The report stands on the reader's Home: the menu offers Remove from Home instead of Add to Home. */
  onHome?: boolean;
  onAddToHome?: () => void;
  onRemoveFromHome?: () => void;
  onSaveCopy?: () => void;
  onShare?: () => void;
  /** The formats this report downloads as, each with its handler. */
  download?: Partial<Record<DownloadFormat, () => void>>;
  /** The reader's own report only: last, in red, under a hairline; the caller asks first. */
  onDelete?: () => void;
};

const FORMAT_ICON = { XLSX: Xls01Icon, CSV: Csv01Icon, PICTURE: Image01Icon } as const;
const FORMAT_WORD = { XLSX: "excel", CSV: "csv", PICTURE: "picture" } as const;

/** How many items the menu would show — a menu of one item is never drawn. */
export const menuItemCount = (actions: ReportCardActions): number =>
  [
    actions.pinned ? actions.onUnpin : actions.onPin,
    actions.onHome ? actions.onRemoveFromHome : actions.onAddToHome,
    actions.onSaveCopy,
    actions.onShare,
    actions.download && Object.keys(actions.download).length > 0 ? true : undefined,
    actions.onDelete,
  ].filter(Boolean).length;

/**
 * The card's ⋯: Pin to the top (Unpin on a pinned report) · Add to Home (Remove from Home) · Save a copy · Share · Download ›, the formats on a second
 * level beside it; Delete last, on the reader's own report. Its clicks never open the card under it.
 */
export const ReportCardMenu: React.FC<{ actions: ReportCardActions; reportName: string; inWindow?: boolean }> = ({
  actions,
  reportName,
  inWindow = false,
}) => {
  const t = useTranslations("reports.card");
  const tHome = useTranslations("home.reportWidget.menu");
  const drawn = menuItemCount(actions) >= 2 && Boolean(actions.report);
  const about = { of: actions.report, report: actions.report };
  const pinHint = useHint("pin-report", drawn && !inWindow && !actions.pinned && Boolean(actions.onPin), about);
  const homeHint = useHint("report-on-home", drawn && inWindow && !actions.onHome && Boolean(actions.onAddToHome), about);
  if (menuItemCount(actions) < 2) return null;
  const formats = (Object.keys(FORMAT_ICON) as DownloadFormat[]).filter((f) => actions.download?.[f]);
  const pinAction = actions.pinned ? actions.onUnpin : actions.onPin;
  const homeAction = actions.onHome ? actions.onRemoveFromHome : actions.onAddToHome;
  return (
    <RowActionsMenu label={t("menuLabel", { name: reportName })} stopPropagation className="min-w-[160px]" hint={inWindow ? homeHint : pinHint}>
      {pinAction ? (
        <RowAction icon={<Icon icon={actions.pinned ? PinOffIcon : PinIcon} size="sm" />} onClick={pinAction}>
          {actions.pinned ? t("unpin") : t("pin")}
        </RowAction>
      ) : null}
      {homeAction ? (
        <RowAction icon={<Icon icon={actions.onHome ? DashboardSquareRemoveIcon : DashboardSquareAddIcon} size="sm" />} onClick={homeAction}>
          {actions.onHome ? tHome("remove") : tHome("add")}
        </RowAction>
      ) : null}
      {actions.onSaveCopy ? (
        <RowAction icon={<Icon icon={Copy01Icon} size="sm" />} onClick={actions.onSaveCopy}>
          {t("saveCopy")}
        </RowAction>
      ) : null}
      {actions.onShare ? (
        <RowAction icon={<Icon icon={Share05Icon} size="sm" />} onClick={actions.onShare}>
          {t("share")}
        </RowAction>
      ) : null}
      {formats.length > 0 ? (
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer">
            <Icon icon={Download01Icon} size="sm" />
            {t("download")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-[140px]" onClick={(e) => e.stopPropagation()}>
            {formats.map((format) => (
              <DropdownMenuItem key={format} className="cursor-pointer" onClick={actions.download?.[format]}>
                <Icon icon={FORMAT_ICON[format]} size="sm" />
                {t(FORMAT_WORD[format])}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      ) : null}
      {actions.onDelete ? (
        <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={actions.onDelete}>
          {t("delete")}
        </RowActionDestructive>
      ) : null}
    </RowActionsMenu>
  );
};
