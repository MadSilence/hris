"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Calendar03Icon, Cancel01Icon, InformationCircleIcon, SquareLock02Icon } from "@hugeicons/core-free-icons";
import type { ReportResult } from "@/api/modules/reports/dto";
import { Avatar, AvatarFallback } from "@/components/desact/avatar";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Illustration, type Scene } from "@/components/illustrations";
import { cn } from "@/lib/cn";
import { useDateFormatter } from "@/lib/date";
import { ReportChart, type BuiltChart } from "../charts";
import { DateTag, LiveMark, ReportCardMenu, type ReportCardActions } from "../card";
import { MeasureDefinition, type DefinedMeasure } from "./MeasureDefinition";
import { ReportTableColumns, ReportWindowTable, ReportWindowTotal, type DrillTarget } from "./ReportWindowTable";
import type { EngineNote } from "./reportView";

/** What the window's body shows: the chart and its numbers, or one of its states. */
export type WindowBody =
  | { state: "loading" }
  | { state: "error"; error: unknown; onRetry: () => void }
  | { state: "tooBig"; onEdit?: () => void }
  | { state: "goneField"; onEdit?: () => void }
  | { state: "noData"; reason: string; title?: string; scene: Scene; action?: { label: string; href: string } }
  | { state: "nobody"; onReset: () => void }
  | { state: "chart"; chart: BuiltChart; result: ReportResult };

/** The skeleton waits two seconds: a report that comes sooner never flashes one. */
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

/**
 * The report window's frame: a dialog larger than the dialog sizes — a whole report, not a form. It grows to 1150 × 1000
 * and keeps at least 96 from the sides and 32 from the top, which a small screen reaches first.
 */
export const ReportWindowDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}> = ({ open, onOpenChange, children }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent
      hideClose
      data-slot="report-window"
      className="flex h-[calc(100vh-64px)] max-h-[1000px] w-[calc(100vw-192px)] max-w-[1150px] flex-col gap-0 overflow-hidden rounded-simple-dialog p-0 sm:max-w-[1150px]"
    >
      {children}
    </DialogContent>
  </Dialog>
);

/** The lock is for what the reader's rights left out; the rest says what it is about. */
const NOTE_ICONS: Partial<Record<EngineNote["kind"], IconSvgElement>> = {
  NO_HISTORY: Calendar03Icon,
  GROUPS_NOT_SHOWN: InformationCircleIcon,
};

const EngineLine: React.FC<{ note: EngineNote }> = ({ note }) => {
  const t = useTranslations("reports.window.notes");
  const formatDate = useDateFormatter();
  const text =
    note.kind === "NARROWED"
      ? t("narrowed", { count: note.count, field: note.field })
      : note.kind === "NARROWED_DATASET"
        ? t("narrowedDataset", { count: note.count, dataset: note.dataset })
        : note.kind === "LEFT_OUT"
        ? t("leftOut", { field: note.field })
        : note.kind === "LEFT_OUT_UNNAMED"
        ? t("leftOutUnnamed", { count: note.count })
        : note.kind === "GROUPS_NOT_SHOWN"
        ? t("groupsNotShown", { count: note.count })
          : t("noHistory", { field: note.field, date: formatDate(note.from, { style: "medium" }) });
  return (
    <p data-slot="report-engine-note" className="flex items-center gap-2 rounded-popover bg-mist px-3.5 py-2.5 text-label font-normal text-secondary">
      <Icon icon={NOTE_ICONS[note.kind] ?? SquareLock02Icon} size="sm" className="shrink-0 text-tertiary" />
      {text}
    </p>
  );
};

const BodyState: React.FC<{
  scene: Scene;
  title: string;
  line: string;
  action?: React.ReactNode;
}> = ({ scene, title, line, action }) => (
  <div data-slot="report-window-state" className="flex flex-1 flex-col items-center justify-center py-12 text-center">
    <Illustration scene={scene} size="m" />
    <p className="mt-3.5 text-report-state text-primary">{title}</p>
    <p className="mt-1.5 max-w-md text-body text-secondary">{line}</p>
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);

const LoadingBody: React.FC = () => {
  const shown = useShownAfter(SKELETON_AFTER_MS, true);
  if (!shown) return null;
  return (
    <div aria-hidden className="flex flex-col gap-14">
      <div className="flex flex-col gap-3.5">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-4 w-[170px]" />
            <Skeleton className="h-4 flex-1" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
    </div>
  );
};

export type ReportWindowViewProps = {
  title: string;
  /** The finding and the period: "A third of us are engineers · today". */
  line: string;
  /** The day the numbers are of; none for live numbers. */
  asOf?: string | null;
  /** A report shared to view: who shared it, and Save a copy in place of Edit. */
  viewOnly?: { sharedBy: string | null; onSaveCopy?: () => void } | null;
  onEdit?: () => void;
  menu?: ReportCardActions;
  /** The quick-change chips and their note, shown under the subtitle while the header is pointed at or focused. */
  quick?: React.ReactNode;
  /** Keep the chips out at rest too: the view was changed, and the reader should see from what. */
  quickPinned?: boolean;
  notes?: EngineNote[];
  body: WindowBody;
  /** The measure "How it is counted" explains; none on a list of people. */
  measure?: { id: DefinedMeasure; name: string } | null;
  onDrill?: (target: DrillTarget) => void;
  /** The drawn chart, for Picture. */
  chartRef?: React.Ref<HTMLDivElement>;
  /** The people behind a number, in place of the report. */
  people?: React.ReactNode;
  onClose: () => void;
};

/**
 * A report, opened: the name with Live or its day, the finding and the period, Edit · ⋯ · ×; the quick changes; the
 * chart at the window's width and its numbers under it; the footer with whose people these are and how the measure
 * is counted. A number opens the people behind it in the same window.
 */
export const ReportWindowView: React.FC<ReportWindowViewProps> = ({
  title,
  line,
  asOf,
  viewOnly,
  onEdit,
  menu,
  quick,
  quickPinned = false,
  notes = [],
  body,
  measure,
  onDrill,
  chartRef,
  people,
  onClose,
}) => {
  const t = useTranslations("reports.window");
  const isList = body.state === "chart" && body.chart.kind === "TABLE";
  const showDefinition = body.state === "chart" && !isList && measure;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {people ? (
        <>
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <DialogDescription className="sr-only">{line}</DialogDescription>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("close")}
            onClick={onClose}
            className="absolute top-7 right-7"
          >
            <Icon icon={Cancel01Icon} className="text-secondary" />
          </Button>
          {people}
        </>
      ) : (
        <>
          <div data-slot="report-window-header" className="group/header flex items-start justify-between gap-4 pt-7 pr-7 pl-10">
            <span className="flex min-w-0 flex-col gap-1">
              <span className="flex min-w-0 items-center gap-3">
                <DialogTitle className="line-clamp-2">{title}</DialogTitle>
                <span className="shrink-0">{asOf ? <DateTag date={asOf} /> : <LiveMark />}</span>
              </span>
              <DialogDescription className="text-body text-secondary">{line}</DialogDescription>
              {viewOnly ? (
                <span data-slot="report-shared-by" className="mt-1 flex items-center gap-1.5 text-hint text-tertiary">
                  {viewOnly.sharedBy ? (
                    <>
                      <Avatar className="size-5">
                        <AvatarFallback name={viewOnly.sharedBy} />
                      </Avatar>
                      {t("sharedByView", { name: viewOnly.sharedBy })}
                    </>
                  ) : (
                    t("youCanView")
                  )}
                </span>
              ) : null}
              {quick ? (
                // Out while the header is pointed at or holds keyboard focus, always on touch, and while one of its
                // lists is open — the list sits outside the header, and the chips must not vanish from under it. Plain
                // focus would not do: the window puts it on Edit as it opens, and the header would never be calm.
                <div
                  data-slot="report-quick"
                  className={cn(
                    "mt-3 group-has-[:focus-visible]/header:block group-hover/header:block pointer-coarse:block has-data-[state=open]:block",
                    quickPinned ? "block" : "hidden",
                  )}
                >
                  {quick}
                </div>
              ) : null}
            </span>
            <span className="flex shrink-0 items-center gap-1">
              {viewOnly ? (
                viewOnly.onSaveCopy ? (
                  <Button type="button" variant="secondary" onClick={viewOnly.onSaveCopy}>
                    {t("saveCopy")}
                  </Button>
                ) : null
              ) : onEdit ? (
                <Button type="button" variant="secondary" onClick={onEdit}>
                  {t("edit")}
                </Button>
              ) : null}
              {menu ? <ReportCardMenu actions={menu} reportName={title} inWindow /> : null}
              <Button type="button" variant="ghost" size="icon" aria-label={t("close")} onClick={onClose}>
                <Icon icon={Cancel01Icon} className="text-secondary" />
              </Button>
            </span>
          </div>

          {notes.length > 0 ? (
            <div className="flex flex-col gap-2 px-10 pt-4">
              {notes.map((note, i) => (
                <EngineLine key={`${note.kind}-${i}`} note={note} />
              ))}
            </div>
          ) : null}

          <ReportTableColumns>
            <div className="scroll-fade scroll-thumb flex min-h-0 flex-1 flex-col overflow-y-auto px-10 pt-10 pb-6">
              {body.state === "loading" ? (
                <LoadingBody />
              ) : body.state === "error" ? (
                <BodyState
                  scene="something-broke"
                  title={t("states.errorTitle")}
                  line={t("states.errorLine")}
                  action={
                    <Button type="button" variant="secondary" onClick={body.onRetry}>
                      {t("states.retry")}
                    </Button>
                  }
                />
              ) : body.state === "goneField" ? (
                <BodyState
                  scene="something-broke"
                  title={t("states.goneFieldTitle")}
                  line={t(body.onEdit ? "states.goneFieldLine" : "states.goneFieldLineViewer")}
                  action={
                    body.onEdit ? (
                      <Button type="button" variant="secondary" onClick={body.onEdit}>
                        {t("states.editReport")}
                      </Button>
                    ) : undefined
                  }
                />
              ) : body.state === "tooBig" ? (
                <BodyState
                  scene="analytics"
                  title={t("states.tooBigTitle")}
                  line={t("states.tooBigLine")}
                  action={
                    body.onEdit ? (
                      <Button type="button" variant="secondary" onClick={body.onEdit}>
                        {t("states.editReport")}
                      </Button>
                    ) : undefined
                  }
                />
              ) : body.state === "nobody" ? (
                <BodyState
                  scene="no-match"
                  title={t("states.nobodyTitle")}
                  line={t("states.nobodyLine")}
                  action={
                    <Button type="button" variant="secondary" onClick={body.onReset}>
                      {t("quick.reset")}
                    </Button>
                  }
                />
              ) : body.state === "noData" ? (
                <BodyState
                  scene={body.scene}
                  title={body.title ?? t("states.noDataTitle")}
                  line={body.reason}
                  action={
                    body.action ? (
                      <Button asChild variant="secondary">
                        <Link href={body.action.href}>{body.action.label}</Link>
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <div className="flex flex-col gap-14">
                  {isList ? null : (
                    <div ref={chartRef} data-slot="report-window-chart" className="bg-card">
                      <ReportChart chart={body.chart} size="window" height={340} />
                    </div>
                  )}
                  <ReportWindowTable result={body.result} chart={body.chart} onDrill={onDrill} />
                </div>
              )}
            </div>

            {body.state === "chart" ? <ReportWindowTotal result={body.result} chart={body.chart} className="mx-10 mt-2" /> : null}
          </ReportTableColumns>

          <div className="flex items-center justify-between gap-4 px-10 pt-3 pb-6">
            <span className="flex items-center gap-1.5 text-hint text-tertiary">
              <Icon icon={SquareLock02Icon} size="sm" className="size-3.5" />
              {t("footer.access")}
            </span>
            {showDefinition && measure ? <MeasureDefinition measure={measure.id} name={measure.name} /> : null}
          </div>
        </>
      )}
    </div>
  );
};
