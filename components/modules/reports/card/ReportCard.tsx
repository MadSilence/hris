"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Calendar03Icon, Link01Icon, PinIcon } from "@hugeicons/core-free-icons";
import { Avatar, AvatarFallback } from "@/components/desact/avatar";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { Illustration, type Scene } from "@/components/illustrations";
import { cn } from "@/lib/cn";
import { useDateFormatter } from "@/lib/date";
import { ReportChart, type BuiltChart } from "../charts";
import { hoverNames, type CardSharing } from "./cardSharing";
import { ReportCardMenu, type ReportCardActions } from "./ReportCardMenu";

/** The card's body: a chart, or one of its states. */
export type ReportCardBody =
  | { state: "loading" }
  | { state: "failed"; onRetry: () => void }
  | {
      state: "noData";
      /** One line, saying why. */
      reason: string;
      scene: Scene;
      /** Only when data can be added and the reader may open the place where it is entered. */
      action?: { label: string; href: string };
    }
  | { state: "chart"; chart: BuiltChart };

export type ReportCardProps = {
  title: string;
  /** "A third of us are engineers · today" — a finding and the period, or the period alone. */
  line: string;
  /** Live numbers, counted again on every opening; or the day the numbers are of. */
  asOf?: string | null;
  pinned?: boolean;
  body: ReportCardBody;
  actions?: ReportCardActions;
  /** The bottom line, kept for sharing; a ready report nobody shared has none. */
  sharing?: CardSharing;
  /** A click anywhere but the menu opens the report. */
  onOpen?: () => void;
  /** A click on the bottom line opens Share. */
  onOpenShare?: () => void;
  className?: string;
};

/** The skeleton waits two seconds: a card that fills in sooner never flashes one. */
const SKELETON_AFTER_MS = 2000;

const useShownAfter = (ms: number, active: boolean) => {
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    if (!active) {
      setShown(false);
      return;
    }
    const timer = window.setTimeout(() => setShown(true), ms);
    return () => window.clearTimeout(timer);
  }, [ms, active]);
  return shown;
};

/** A name of up to two lines, then "…" — and only then its whole text in the light tooltip. */
const CardTitle: React.FC<{ text: string }> = ({ text }) => {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [open, setOpen] = React.useState(false);
  return (
    <Tooltip
      open={open}
      onOpenChange={(next) => {
        const el = ref.current;
        setOpen(next && Boolean(el && el.scrollHeight > el.clientHeight + 0.5));
      }}
    >
      <TooltipTrigger asChild>
        <span ref={ref} className="line-clamp-2 text-report-title text-primary">
          {text}
        </span>
      </TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  );
};

export const LiveMark: React.FC = () => {
  const t = useTranslations("reports.card");
  return (
    <span className="inline-flex items-center gap-2 text-hint text-tertiary">
      <span aria-hidden className="size-2 rounded-pill bg-status-approved-fill ring-4 ring-status-approved-bg" />
      {t("live")}
    </span>
  );
};

export const DateTag: React.FC<{ date: string }> = ({ date }) => {
  const formatDate = useDateFormatter();
  return (
    <span className="inline-flex h-6 items-center gap-1.5 rounded-tag bg-mist px-2 text-hint font-medium text-secondary">
      <Icon icon={Calendar03Icon} size="sm" className="size-3.5" />
      {formatDate(date, { style: "medium" })}
    </span>
  );
};

const SharingLine: React.FC<{ sharing: CardSharing; onClick?: () => void }> = ({ sharing, onClick }) => {
  const t = useTranslations("reports.card");
  const formatDate = useDateFormatter();
  const { audience, publicLink } = sharing;
  const who =
    audience.kind === "ONLY_YOU"
      ? t("sharing.onlyYou")
      : audience.kind === "ONE"
        ? t("sharing.withOne", { name: audience.name })
        : audience.kind === "TEAMS"
          ? t("sharing.withTeams", { count: audience.count })
          : audience.kind === "PEOPLE"
            ? t("sharing.withPeople", { count: audience.count })
            : audience.kind === "MIXED"
              ? t("sharing.withMixed", { count: audience.count })
              : audience.canEdit
                ? t("sharing.youCanEdit")
                : t("sharing.youCanView");
  const right = publicLink
    ? audience.kind === "ONLY_YOU"
      ? publicLink.endsOn
        ? t("sharing.publicLinkEnds", { date: formatDate(publicLink.endsOn, { style: "medium", hideYear: true }) })
        : t("sharing.publicLink")
      : t("sharing.publicLinkAnd", { who })
    : who;
  const { shown, more } = hoverNames(sharing.names);
  const counted = audience.kind === "TEAMS" || audience.kind === "PEOPLE" || audience.kind === "MIXED";

  const rightText = (
    <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
      {publicLink ? <Icon icon={Link01Icon} size="sm" className="size-3.5 shrink-0" /> : null}
      {right}
    </span>
  );
  return (
    <div
      data-slot="report-card-sharing"
      className={cn("flex h-4 items-center justify-between gap-4 text-hint text-tertiary", onClick && "cursor-pointer")}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
    >
      <span className="flex min-w-0 items-center gap-1.5">
        {sharing.sharedBy ? (
          <>
            <Avatar className="size-5">
              <AvatarFallback name={sharing.sharedBy} />
            </Avatar>
            <span className="truncate">{t("sharing.sharedBy", { name: sharing.sharedBy })}</span>
          </>
        ) : sharing.views !== undefined ? (
          t("sharing.views", { count: sharing.views })
        ) : null}
      </span>
      {counted && shown.length > 0 ? (
        <Tooltip>
          <TooltipTrigger asChild>{rightText}</TooltipTrigger>
          <TooltipContent>
            {[...shown, ...(more > 0 ? [t("sharing.andMore", { count: more })] : [])].map((name) => (
              <span key={name} className="block">
                {name}
              </span>
            ))}
          </TooltipContent>
        </Tooltip>
      ) : (
        rightText
      )}
    </div>
  );
};

const CardSkeleton: React.FC = () => (
  <div aria-hidden className="flex w-full flex-col gap-3">
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} className="flex items-center gap-3">
        <Skeleton className="h-3 w-[150px]" />
        <Skeleton className="h-3 flex-1" />
      </div>
    ))}
  </div>
);

/**
 * One card for every report, wherever reports are listed: its name, the finding and period, Live or the day it is of,
 * the menu, the chart in the middle of the free space, and the bottom line kept for sharing. 348 high, always — it
 * never grows; the whole card is one click target.
 */
export const ReportCard: React.FC<ReportCardProps> = ({
  title,
  line,
  asOf,
  pinned = false,
  body,
  actions,
  sharing,
  onOpen,
  onOpenShare,
  className,
}) => {
  const t = useTranslations("reports.card");
  const skeleton = useShownAfter(SKELETON_AFTER_MS, body.state === "loading");

  if (body.state === "failed") {
    return (
      <div
        data-slot="report-card"
        data-state="failed"
        className={cn(
          "flex h-[348px] flex-col items-center justify-center gap-1.5 rounded-report bg-card px-6 pt-[22px] pb-5 text-center shadow-report",
          className,
        )}
      >
        <Illustration scene="something-broke" size="s" />
        <p className="text-report-state text-primary">{t("failed.title")}</p>
        <p className="text-label font-normal text-secondary">{t("failed.line")}</p>
        <Button type="button" variant="secondary" size="sm" className="mt-2.5" onClick={body.onRetry}>
          {t("failed.retry")}
        </Button>
      </div>
    );
  }

  const chartHeight = sharing ? 190 : 200;
  return (
    <div
      data-slot="report-card"
      data-state={body.state}
      role={onOpen ? "link" : undefined}
      tabIndex={onOpen ? 0 : undefined}
      aria-label={onOpen ? t("open", { name: title }) : undefined}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (onOpen && e.target === e.currentTarget && e.key === "Enter") onOpen();
      }}
      className={cn(
        "relative flex h-[348px] min-w-0 flex-col gap-3.5 rounded-report bg-card px-6 pt-[22px] pb-5 shadow-report",
        onOpen && "cursor-pointer outline-none transition-shadow hover:shadow-popover focus-visible:shadow-focus",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span className="flex min-w-0 flex-col gap-0.5">
          <CardTitle text={title} />
          <span className="truncate text-hint text-tertiary">{line}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2.5">
          {pinned ? <Icon icon={PinIcon} size="sm" className="text-accent-text" label={t("pinned")} /> : null}
          {asOf ? <DateTag date={asOf} /> : <LiveMark />}
          {actions ? <ReportCardMenu actions={actions} reportName={title} /> : null}
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-center">
        {body.state === "loading" ? (
          skeleton ? <CardSkeleton /> : null
        ) : body.state === "noData" ? (
          <div className="flex flex-col items-center text-center">
            <Illustration scene={body.scene} size="s" keepSmall />
            <p className="mt-3 font-heading text-card-title text-primary">{t("noData.title")}</p>
            <p className="mt-1 text-label font-normal text-secondary">{body.reason}</p>
            {body.action ? (
              <Button asChild variant="secondary" size="sm" className="mt-4">
                <Link href={body.action.href} onClick={(e) => e.stopPropagation()}>{body.action.label}</Link>
              </Button>
            ) : null}
          </div>
        ) : (
          <ReportChart chart={body.chart} size="card" height={chartHeight} />
        )}
      </div>

      {sharing ? <SharingLine sharing={sharing} onClick={onOpenShare} /> : null}
    </div>
  );
};
