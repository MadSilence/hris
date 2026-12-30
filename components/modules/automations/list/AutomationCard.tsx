"use client";

import * as React from "react";
import Link from "next/link";
import {
  Archive02Icon,
  Clock01Icon,
  Copy01Icon,
  Delete02Icon,
  PencilEdit02Icon,
  PauseIcon,
  PowerIcon,
  UserIcon,
  UserSwitchIcon,
  ArrowTurnBackwardIcon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { useAutomationWords } from "./seams";
import { AutomationIcon, AutomationStatusBadge, stoppedByItself, triggerLineIcon } from "@/components/modules/automations/shared";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { useBrokenWords } from "../brokenWords";
import type { AutomationSummary } from "@/models/automations";
import { formatShortDate, useDateStyle, useDisplayLanguage, parseMoment } from "@/lib/date";
import { cn } from "@/lib/cn";
import { automationsHref, isPausedOwner, menuFor, pauseFixFor, type MenuItem, type PauseFix } from "./listModel";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { KindLine } from "./KindLine";
import { useWhen } from "./format";

export type CardAction = MenuItem | PauseFix | "seeWhy";

const MENU_ICONS: Record<MenuItem, IconSvgElement> = {
  edit: PencilEdit02Icon,
  duplicate: Copy01Icon,
  turnOff: PauseIcon,
  turnOn: PowerIcon,
  runHistory: Clock01Icon,
  changeOwner: UserSwitchIcon,
  archive: Archive02Icon,
  delete: Delete02Icon,
  unarchive: ArrowTurnBackwardIcon,
};

const PAUSE_FIX_ICONS: Record<PauseFix, IconSvgElement> = {
  makeMeOwner: UserIcon,
  fixStep: Wrench01Icon,
  turnOn: PowerIcon,
};

/**
 * One flow on the list, in the card Agents & flows shares with agents. The card opens the automation; the ⋯ menu, the
 * pause button and "See why" sit above that link. A viewer (`canManage` false) sees no ⋯, no pause button and no
 * "See why". `showOwner`, on Company only: on Mine every card is the reader's own.
 */
export const AutomationCard: React.FC<{
  automation: AutomationSummary;
  canManage: boolean;
  showOwner?: boolean;
  onAction: (action: CardAction, automation: AutomationSummary) => void;
}> = ({ automation, canManage, showOwner = false, onAction }) => {
  const t = useTranslations("automationsList");
  const tShared = useTranslations("automations");
  const words = useAutomationWords();
  const { user: viewer } = useCurrentUser();
  const fix = canManage ? pauseFixFor(automation, viewer?.id) : null;
  const menu = canManage ? menuFor(automation) : [];
  const trigger = automation.trigger;
  const startsWhen = trigger ? words.triggerLine(trigger) : "";

  return (
    <article
      data-test="automation-card"
      data-status={automation.status}
      className={cn(
        "group @container relative flex h-full min-h-[212px] flex-col gap-3 rounded-card border border-divider bg-card p-5 shadow-card",
        "transition-shadow duration-(--duration-hover) hover:shadow-raised focus-within:shadow-raised",
      )}
    >
      {/* The whole card opens the automation; what sits above it is lifted over the link. */}
      <Link
        href={automationsHref.open(automation.id)}
        aria-label={automation.name}
        className="absolute inset-0 rounded-card focus-visible:shadow-focus focus-visible:outline-none"
      />

      {/* One grid so the status is one element: on a narrow card it drops under the name, beside the kind, and the name
          keeps its words whole. */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-start gap-x-3">
        <span className="row-span-2 inline-flex size-10 shrink-0 items-center justify-center rounded-control bg-mist text-secondary">
          <AutomationIcon icon={automation.icon} trigger={trigger} size={20} />
        </span>
        <Tooltip>
          <TooltipTrigger asChild>
            <h3 className="col-start-2 line-clamp-2 min-w-0 text-card-title break-words text-primary">{automation.name}</h3>
          </TooltipTrigger>
          <TooltipContent>{automation.name}</TooltipContent>
        </Tooltip>
        <KindLine agent={false} className="col-start-2 row-start-2 justify-self-start" />
        <span className="col-start-3 row-start-1 inline-flex @max-[320px]:col-start-2 @max-[320px]:row-start-2 @max-[320px]:justify-self-end">
          <AutomationStatusBadge status={automation.status} stopped={stoppedByItself(automation)} />
        </span>
        <span className="col-start-4 row-start-1 -ml-2 flex shrink-0 items-center">
          {menu.length > 0 ? (
            <span className="relative z-10">
              <RowActionsMenu label={t("card.actions", { name: automation.name })} stopPropagation className="min-w-[184px]">
                {menu.map((item) =>
                  item === "delete" ? (
                    <RowActionDestructive
                      key={item}
                      icon={<Icon icon={MENU_ICONS[item]} size="sm" />}
                      onClick={() => onAction(item, automation)}
                    >
                      {t(`menu.${item}`)}
                    </RowActionDestructive>
                  ) : (
                    <RowAction key={item} icon={<Icon icon={MENU_ICONS[item]} size="sm" />} onClick={() => onAction(item, automation)}>
                      {t(`menu.${item}`)}
                    </RowAction>
                  ),
                )}
              </RowActionsMenu>
            </span>
          ) : null}
        </span>
      </div>

      <div className="flex min-w-0 items-center gap-2 text-body text-secondary">
        {startsWhen ? (
          <>
            <Icon icon={triggerLineIcon(trigger)} size="sm" className="shrink-0 text-tertiary" />
            <span className="min-w-0 flex-1 truncate">{startsWhen}</span>
          </>
        ) : (
          <span className="flex-1" />
        )}
        {showOwner ? <OwnerAvatar automation={automation} /> : null}
      </div>

      {/* The last thing it did, or why it does nothing now. */}
      <div className="mt-auto flex flex-col gap-1 rounded-popover bg-canvas px-3.5 py-3">
        <LastLabel automation={automation} />
        {automation.status === "PAUSED" && automation.pause ? (
          <PauseSentence automation={automation} viewerId={viewer?.id} />
        ) : automation.status === "PAUSED" ? (
          <p className="line-clamp-2 text-body text-primary">{t("card.pausedLine")}</p>
        ) : (
          <LastLine automation={automation} canManage={canManage} onSeeWhy={() => onAction("seeWhy", automation)} />
        )}
        {fix ? (
          <Button type="button" variant="secondary" size="sm" className="relative z-10 mt-1 w-fit" onClick={() => onAction(fix, automation)}>
            <Icon icon={PAUSE_FIX_ICONS[fix]} size="sm" />
            {tShared(`pause.${fix}`)}
          </Button>
        ) : null}
      </div>
    </article>
  );
};

/** The box's first line, label and day on one line: "Last run · Wed, 2 Dec", "Draft · edited 9 Dec". */
const LastLabel: React.FC<{ automation: AutomationSummary }> = ({ automation }) => {
  const t = useTranslations("automationsList");
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  const when = useWhen();
  const failed = automation.status === "ACTIVE" && Boolean(automation.lastRun?.failed);
  let label: string | null;
  let at: string | null = null;
  switch (automation.status) {
    case "ARCHIVED":
      label = t("card.archivedLabel");
      at = automation.archivedAt ? t("card.when", { when: formatShortDate(automation.archivedAt, { language, dateStyle }) }) : null;
      break;
    case "DRAFT":
      // The status chip already says Draft.
      label = null;
      at = automation.updatedAt
        ? t("card.draftEdited", { date: formatShortDate(parseMoment(automation.updatedAt), { language, dateStyle }) })
        : null;
      break;
    case "PAUSED":
      label = t(stoppedByItself(automation) ? "card.stoppedLabel" : "card.pausedLabel");
      at = automation.pause?.at ? t("card.pausedSince", { date: formatShortDate(automation.pause.at, { language }) }) : null;
      break;
    default:
      label = t("card.lastRunLabel");
      at = failed && automation.lastRun
        ? t("card.failedOn", { date: formatShortDate(automation.lastRun.at, { language }) })
        : automation.lastRun?.at
          ? t("card.when", { when: when(automation.lastRun.at, true, new Date(), true) })
          : null;
  }
  return (
    <span className="flex min-w-0 items-center gap-1 text-hint">
      {label && <span className="shrink-0 font-medium text-secondary">{label}</span>}
      {at ? <span className={cn("truncate", failed ? "text-status-declined-text" : "text-tertiary")}>{at}</span> : null}
    </span>
  );
};

const PauseSentence: React.FC<{ automation: AutomationSummary; viewerId?: string }> = ({ automation, viewerId }) => {
  const t = useTranslations("automations");
  const tList = useTranslations("automationsList");
  const language = useDisplayLanguage();
  const broken = useBrokenWords();
  const pause = automation.pause!;
  const someone = tList("card.someone");
  const text = isPausedOwner(automation, viewerId)
    ? t("pause.OWNER_LACKS_RIGHT_YOU")
    : pause.reason === "MANUAL"
      ? t("pause.MANUAL", { name: pause.by?.name ?? someone, date: formatShortDate(pause.at, { language }) })
      : pause.reason === "TARGET_GONE"
        ? t("pause.TARGET_GONE", { what: broken(pause.detail) })
        : t(`pause.${pause.reason}`, { name: automation.owner?.name ?? pause.by?.name ?? someone });
  return <p className="line-clamp-2 text-body text-primary">{text}</p>;
};

/** The box's second line: who archived it, that a draft is its owner's alone, or how often it ran — with "See why" on a failure. */
const LastLine: React.FC<{ automation: AutomationSummary; canManage: boolean; onSeeWhy: () => void }> = ({
  automation,
  canManage,
  onSeeWhy,
}) => {
  const t = useTranslations("automationsList");
  if (automation.status === "ARCHIVED") {
    const name = automation.archivedBy?.name ?? "";
    return <p className="line-clamp-2 text-body text-primary">{t("card.archivedLine", { hasName: name ? "yes" : "no", name })}</p>;
  }
  if (automation.status === "DRAFT") {
    return (
      <p className="line-clamp-2 text-body text-primary">
        {automation.ownerGone ? t("card.draftOwnerGone", { owner: automation.owner?.name ?? "" }) : t("card.draftLine")}
      </p>
    );
  }
  const runs = automation.lastRun?.at
    ? t("card.runsLine", { runs: automation.runs, waiting: automation.waiting })
    : t("card.noRunsLine", { waiting: automation.waiting });
  return (
    <p className="flex min-w-0 items-center gap-1.5 text-body text-primary">
      <span className="truncate">{runs}</span>
      {automation.lastRun?.failed && canManage ? (
        <>
          <span aria-hidden className="text-tertiary">·</span>
          <button
            type="button"
            onClick={onSeeWhy}
            className="relative z-10 shrink-0 text-status-declined-text underline underline-offset-2 hover:no-underline"
          >
            {t("card.seeWhy")}
          </button>
        </>
      ) : null}
    </p>
  );
};

/** The owner's face at the end of the trigger line; the tooltip names them. */
const OwnerAvatar: React.FC<{ automation: AutomationSummary }> = ({ automation }) => {
  const t = useTranslations("automationsList");
  const name = automation.owner?.name ?? null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          aria-label={name ? t("card.ownerLabel", { name }) : t("card.noOwner")}
          className="relative z-10 shrink-0 rounded-pill focus-visible:shadow-focus focus-visible:outline-none"
        >
          <PersonAvatar name={name} size={24} />
        </span>
      </TooltipTrigger>
      <TooltipContent className="border-inverse bg-inverse text-on-inverse">
        {name
          ? t.rich("card.ownerTooltip", { name, muted: (chunks) => <span className="text-strong">{chunks}</span> })
          : t("card.noOwner")}
      </TooltipContent>
    </Tooltip>
  );
};
