"use client";

import * as React from "react";
import { toast } from "sonner";
import { reasonOf } from "@/lib/errors/errorMessages";
import { useTranslations } from "next-intl";
import { Cancel01Icon, PencilEdit02Icon, SlidersHorizontalIcon, AiMagicIcon } from "@hugeicons/core-free-icons";
import type { ReportDefinition } from "@/api/modules/reports/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Illustration } from "@/components/illustrations";
import { SaveBeforeLeavingDialog } from "@/components/ui/SaveBeforeLeavingDialog";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useOptionalCompanyData } from "@/components/providers/CompanyDataProvider/companyDataContext";
import { ToolWindowHeader } from "@/components/modules/automations/editor/frame/ToolBlock";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { dateToISO } from "@/lib/date";
import { cn } from "@/lib/cn";
import { buildChart, hasNoData, ReportChart } from "../charts";
// Past the folder's index on purpose: it also carries the report window, and with it the server actions.
import { ReportTableColumns, ReportWindowTable, ReportWindowTotal } from "../window/ReportWindowTable";
import { noDataReason, noDataTitleKey, zeroIsEmpty, type NoDataReason } from "../card";
import { useCreateReport, useReport, useReportRun, useUpdateReport } from "../hooks";
import type { ReadyReport } from "../ready/readyReports";
import type { EditorDataset } from "./editorCatalogue";
import {
  chartOf,
  chartsThatFit,
  fromDefinition,
  isComplete,
  isList,
  listWhen,
  toDefinition,
  withMeasure,
  type EditorSettings,
  type MeasureChoice,
  type MeasureFacts,
} from "./editorModel";
import { ReportAiComposer, ReportAiWindow, reportAiDraft, type ReportAiTurn } from "./ai";
import { useChatEcho } from "@/components/modules/assistant";
import { EditorSettingsPanel } from "./EditorSettingsPanel";
import { ReportSentence } from "./ReportSentence";
import { useEditorDatasets } from "./useEditorDatasets";
import { useEditorWords } from "./useEditorWords";

/** What the editor opens on: a blank report, a ready one, or a saved one. */
export type EditorSource =
  /** `aiPrompt`: Draft with AI on the start window — the editor opens on noddo AI, already asking. */
  | { kind: "scratch"; aiPrompt?: string }
  /** `copy`: Edit on a ready report — the reader's own copy of it, not a new draft. */
  | { kind: "template"; report: ReadyReport; dropped?: string[]; copy?: boolean }
  | { kind: "saved"; id: string }
  /** A report drafted in the chat: unsaved until Save report, its noddo AI going on with that chat. */
  | { kind: "drafted"; key: string; name: string; definition: ReportDefinition; conversationId: string | null };

/** Nothing for the first two seconds, then the skeletons: a quick load never flashes a shape. */
const useAfter = (ms: number) => {
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const timer = setTimeout(() => setShown(true), ms);
    return () => clearTimeout(timer);
  }, [ms]);
  return shown;
};

/** What the picked measure is, from the dataset that offers it; a company's own field is a number on a day. */
export const factsOf = (
  measure: MeasureChoice | null,
  datasets: EditorDataset[],
): MeasureFacts | null => {
  if (!measure) return null;
  if (measure.field) return { kind: "STOCK", percent: false };
  const found = datasets
    .find((d) => d.dataset === measure.dataset)
    ?.measures.find((m) => m.id === measure.id);
  return found ? { kind: found.kind, percent: found.percent } : null;
};

/**
 * New report and Edit: a large window over the page — the name and Save on top, Settings joined to its tool block on
 * the left, the report on the right redrawn on every change. Closing with changes asks first. A ready report or one
 * shared to view is saved as the person's own copy.
 */
export const ReportEditor: React.FC<{
  open: boolean;
  source: EditorSource | null;
  onClose: () => void;
  /** The report saved, by its id; the caller opens it. */
  onSaved?: (id: string) => void;
}> = ({ open, source, onClose, onSaved }) => {
  // Close, Esc and a click outside all ask the body, which knows whether anything changed.
  const requestClose = React.useRef<() => void>(onClose);
  return (
    <Dialog open={open && source !== null}>
      {source ? (
        <DialogContent
          hideClose
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            // Esc in the name field takes the old name back; it does not leave.
            if (!(event.target as Element | null)?.closest?.("[data-rename]"))
              requestClose.current();
          }}
          onPointerDownOutside={(event) => {
            event.preventDefault();
            const target = event.target as Element | null;
            if (!target?.closest?.("[data-sonner-toaster]")) requestClose.current();
          }}
          className={cn(
            "inset-6 flex w-auto max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-report bg-card p-0 sm:max-w-none",
            "min-[1500px]:inset-x-[200px] min-[1500px]:inset-y-14",
          )}
        >
          <EditorBody
            key={
              source.kind === "saved"
                ? source.id
                : source.kind === "template"
                  ? source.report.key
                  : source.kind === "drafted"
                    ? `drafted:${source.key}`
                    : "scratch"
            }
            source={source}
            onClose={onClose}
            onSaved={onSaved}
            closeRef={requestClose}
          />
        </DialogContent>
      ) : null}
    </Dialog>
  );
};

const EditorBody: React.FC<{
  source: EditorSource;
  onClose: () => void;
  onSaved?: (id: string) => void;
  closeRef: React.RefObject<() => void>;
}> = ({ source, onClose, onSaved, closeRef }) => {
  const t = useTranslations("reportEditor");
  const tReports = useTranslations("reports");
  const company = useOptionalCompanyData()?.company?.name ?? "";
  const today = React.useMemo(() => dateToISO(new Date()), []);
  const data = useEditorDatasets(true);
  const saved = useReport(source.kind === "saved" ? source.id : null);
  const words = useEditorWords(data.datasets);
  const create = useCreateReport();
  const update = useUpdateReport();
  const skeletons = useAfter(2000);

  // A draft from noddo AI becomes the base: what the settings cannot say of it — its sort, its other measures — stays.
  const [drafted, setDrafted] = React.useState<ReportDefinition | null>(null);
  const base: ReportDefinition | null = drafted ??
    (source.kind === "template"
      ? source.report.definition
      : source.kind === "saved"
        ? (saved.data?.definition ?? null)
        : source.kind === "drafted"
          ? source.definition
          : null);
  const startName =
    source.kind === "template"
      ? source.report.name
      : source.kind === "saved"
        ? (saved.data?.name ?? null)
        : source.kind === "drafted"
          ? source.name
          : null;
  const ready = !data.isLoading && (source.kind !== "saved" || Boolean(saved.data));

  const [settings, setSettings] = React.useState<EditorSettings | null>(null);
  const [name, setName] = React.useState<string | null>(null);
  const [named, setNamed] = React.useState(false);
  const [renaming, setRenaming] = React.useState(false);
  const firstPrompt = source.kind === "scratch" ? (source.aiPrompt ?? null) : null;
  const fromChat = source.kind === "drafted" ? source.conversationId : null;
  const chat = useChatEcho(fromChat);
  const [tool, setTool] = React.useState<"ai" | "settings" | null>(firstPrompt || fromChat ? "ai" : "settings");
  const [leaving, setLeaving] = React.useState(false);
  const snapshot = React.useRef<string | null>(null);
  /** The saved report's version as the settings were read from it: a refetch behind the editor must not move it. */
  const openedVersion = React.useRef<string | undefined>(undefined);
  const saving = create.isPending || update.isPending;

  // The settings start from the definition once it is here; a ready or saved report keeps its own name.
  React.useEffect(() => {
    if (!ready || settings) return;
    setSettings(fromDefinition(base, today));
    openedVersion.current = saved.data?.version;
    setName(startName);
    setNamed(startName !== null);
  }, [ready, settings, base, today, startName, saved.data?.version]);

  const facts = settings ? factsOf(settings.measure, data.datasets) : null;
  const definition = React.useMemo(
    () =>
      settings && (isComplete(settings) || isList(base))
        ? toDefinition(settings, facts, base)
        : null,
    [settings, facts, base],
  );
  const charts = settings ? chartsThatFit(settings, facts, base) : [];
  const chart = settings ? chartOf(settings, facts, base) : null;
  const shownName =
    (named ? name : settings ? words.autoName(settings, today) : null) ??
    name ??
    t("header.untitled");
  const state = JSON.stringify({ definition, name: shownName });
  if (settings && snapshot.current === null) snapshot.current = state;
  const dirty = snapshot.current !== null && snapshot.current !== state;

  const run = useReportRun(definition, null, definition !== null);

  // ── noddo AI: a draft lands on the report at once, unsaved, with Undo ─────────────────────────────
  const [aiValue, setAiValue] = React.useState("");
  const [aiTurns, setAiTurns] = React.useState<ReportAiTurn[]>([]);
  const [aiBusy, setAiBusy] = React.useState(false);
  const conversation = React.useRef<string | null>(fromChat);
  const aiUndo = React.useRef(
    new Map<number, { settings: EditorSettings; drafted: ReportDefinition | null }>(),
  );
  const askAi = async (prompt: string) => {
    if (!settings || aiBusy) return;
    const turnId = Date.now();
    setAiTurns((turns) => [...turns, { id: turnId, prompt, reply: null }]);
    setAiValue("");
    setAiBusy(true);
    try {
      const answer = await reportAiDraft(prompt, definition ?? base, conversation.current);
      conversation.current = answer.conversationId;
      const { reply } = answer;
      if ((reply.kind === "draft" || reply.kind === "cantDo") && reply.definition) {
        aiUndo.current.set(turnId, { settings, drafted });
        setDrafted(reply.definition);
        setSettings(fromDefinition(reply.definition, today));
      }
      setAiTurns((turns) => turns.map((turn) => (turn.id === turnId ? { ...turn, reply } : turn)));
      if (reply.kind === "draft" || reply.kind === "cantDo") chat.echo(prompt, reply.message);
    } catch {
      setAiTurns((turns) => turns.map((turn) => (turn.id === turnId ? { ...turn, reply: { kind: "error" } } : turn)));
    } finally {
      setAiBusy(false);
    }
  };
  const askedOnLoad = React.useRef(false);
  React.useEffect(() => {
    if (!firstPrompt || !settings || askedOnLoad.current) return;
    askedOnLoad.current = true;
    void askAi(firstPrompt);
    // Once, as soon as the editor has its settings.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstPrompt, settings]);
  const undoAi = (turnId: number) => {
    const before = aiUndo.current.get(turnId);
    if (before) {
      setSettings(before.settings);
      setDrafted(before.drafted);
    }
    setAiTurns((turns) => turns.map((turn) => (turn.id === turnId ? { ...turn, undone: true } : turn)));
  };

  /** A change of settings; one that moves the report to charts the picked one is not among says so, with Undo. */
  const change = (next: EditorSettings) => {
    if (!settings) return;
    const before = settings;
    const was = chartOf(before, facts, base);
    const nextFacts = factsOf(next.measure, data.datasets);
    const now = chartOf(next, nextFacts, base);
    setSettings(now === next.chart || next.chart === null ? next : { ...next, chart: now });
    if (was && now && was !== now && before.measure) {
      showUndoToast({
        message: t("chartChanged", { chart: t(`charts.${now}`) }),
        onUndo: () => setSettings(before),
      });
    }
  };

  const pickMeasure = (measure: MeasureChoice) => {
    if (settings) change(withMeasure(settings, measure, factsOf(measure, data.datasets)));
  };

  const save = (then?: () => void) => {
    if (saving || !definition) return;
    const done = (id: string, made: boolean) => {
      // A new report lands in Mine, which the page the reader stays on does not show.
      toast.success(made ? t("savedToMine") : t("saved"));
      onSaved?.(id);
      then?.();
      onClose();
    };
    const failed = (error: unknown) =>
      toast.error(t("saveFailed"), { description: reasonOf(error), action: { label: t("tryAgain"), onClick: () => save(then) } });
    const level = saved.data?.level;
    if (source.kind === "saved" && (level === "OWNER" || level === "EDIT")) {
      update.mutate(
        { id: source.id, body: { definition, version: openedVersion.current, ...(level === "OWNER" ? { name: shownName } : {}) } },
        { onSuccess: (report) => done(report.id, false), onError: failed },
      );
      return;
    }
    create.mutate(
      { name: shownName, description: null, definition },
      { onSuccess: (r) => done(r.id, true), onError: failed },
    );
  };

  // A report that cannot be saved yet closes without asking: the question's answer would only be to throw it away.
  const requestClose = () => (dirty && definition ? setLeaving(true) : onClose());
  React.useEffect(() => {
    closeRef.current = requestClose;
  });

  const failed = data.error || saved.error;
  const leftOut = source.kind === "template" ? (source.dropped ?? []) : [];
  const cannot =
    source.kind === "template" &&
    leftOut.length > 0 &&
    !settings?.measure &&
    !isList(base);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-divider py-4 pr-5 pl-7">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-w-0 items-center gap-2">
            {renaming ? (
              <NameField
                initial={shownName}
                label={t("header.nameLabel")}
                onDone={(next) => {
                  setRenaming(false);
                  if (next !== null && next.trim()) {
                    setName(next.trim());
                    setNamed(true);
                  }
                }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setRenaming(true)}
                aria-label={t("header.rename", { name: shownName })}
                className="group flex min-w-0 items-center gap-2 rounded-control text-left"
              >
                <DialogTitle className="truncate text-section-title text-primary">
                  {shownName}
                </DialogTitle>
                <Icon
                  icon={PencilEdit02Icon}
                  size="sm"
                  className="shrink-0 text-tertiary group-hover:text-primary"
                />
              </button>
            )}
            {source.kind === "scratch" || source.kind === "drafted" || (source.kind === "template" && !source.copy) ? (
              <StatusBadge status="draft" label={t("header.draft")} />
            ) : null}
          </div>
          {source.kind === "template" && source.copy ? (
            <p data-slot="editor-copy-line" className="text-label font-normal text-tertiary">
              {t("header.readyCopy")}
            </p>
          ) : null}
        </div>
        {/* Nothing is shown disabled: Save stands only once there is a report to save. */}
        {definition && !failed ? (
          <Button
            type="button"
            glyph="complete"
            loading={saving}
            loadingLabel={t("header.saving")}
            onClick={() => save()}
          >
            {t("header.save")}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("header.close")}
          onClick={requestClose}
        >
          <Icon icon={Cancel01Icon} />
        </Button>
      </header>

      <div className="flex min-h-0 flex-1 gap-0 bg-subtle p-5">
        {failed ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-center">
              <Illustration scene="something-broke" size="m" />
              <p className="text-card-title text-primary">{t("error.title")}</p>
              <p className="text-body text-secondary">{t("error.line")}</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-2"
                onClick={() => {
                  data.refetch();
                  void saved.refetch();
                }}
              >
                {t("error.retry")}
              </Button>
            </div>
          </div>
        ) : !settings ? (
          skeletons ? (
            <div className="flex flex-1 gap-4" aria-busy="true" data-test="editor-skeleton">
              <Skeleton className="h-full w-[452px] rounded-card bg-mist" />
              <Skeleton className="h-full flex-1 rounded-card bg-mist" />
            </div>
          ) : (
            <div className="flex-1" aria-busy="true" />
          )
        ) : (
          <>
            <div
              role="toolbar"
              aria-orientation="vertical"
              aria-label={t("tools.label")}
              className={cn(
                "flex w-[52px] shrink-0 flex-col gap-2 self-start rounded-card border border-divider bg-card p-1.5 shadow-raised",
                tool && "rounded-r-none shadow-dialog",
              )}
            >
              {(
                [
                  ["ai", AiMagicIcon, t("tools.ai")],
                  ["settings", SlidersHorizontalIcon, t("tools.settings")],
                ] as const
              ).map(([key, glyph, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-label={label}
                  aria-pressed={tool === key}
                  onClick={() => setTool((current) => (current === key ? null : key))}
                  className={cn(
                    "flex size-10 items-center justify-center rounded-control text-secondary outline-none transition-colors duration-(--duration-hover)",
                    "hover:bg-mist hover:text-primary focus-visible:shadow-focus",
                    tool === key &&
                      "bg-accent-muted text-accent-text hover:bg-accent-muted hover:text-accent-text",
                  )}
                >
                  <Icon icon={glyph} />
                </button>
              ))}
            </div>
            {tool === "ai" ? (
              <section
                aria-label={t("tools.ai")}
                className="flex w-[400px] shrink-0 flex-col overflow-hidden rounded-card rounded-tl-none border border-divider bg-card shadow-dialog"
              >
                <ToolWindowHeader title={t("tools.ai")} onClose={() => setTool(null)} closeLabel={t("tools.closeAi")} />
                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                  <ReportAiWindow turns={aiTurns} fromChat={Boolean(fromChat)} earlier={chat.earlier} onSubmit={(p) => void askAi(p)} onUndo={undoAi} />
                </div>
                <ReportAiComposer
                  value={aiValue}
                  busy={aiBusy}
                  asked={aiTurns.length > 0}
                  onChange={setAiValue}
                  onSubmit={(p) => void askAi(p)}
                />
              </section>
            ) : null}
            {tool === "settings" ? (
              <section
                aria-label={t("tools.settings")}
                className="flex w-[400px] shrink-0 flex-col overflow-hidden rounded-card rounded-tl-none border border-divider bg-card shadow-dialog"
              >
                <ToolWindowHeader
                  title={t("tools.settings")}
                  onClose={() => setTool(null)}
                  closeLabel={t("tools.close")}
                />
                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                  <EditorSettingsPanel
                    settings={settings}
                    facts={facts}
                    datasets={data.datasets}
                    charts={charts}
                    chart={chart}
                    words={words}
                    today={today}
                    onMeasure={pickMeasure}
                    onChange={change}
                    listWhen={listWhen(base)}
                  />
                </div>
              </section>
            ) : null}
            {/* The card hugs the report; the grey stage shows under a short one. */}
            <div className="scroll-thumb ml-5 min-w-0 flex-1 overflow-y-auto pb-1">
              <div className="flex flex-col rounded-card bg-card p-6 shadow-report">
                <ReportSentence settings={settings} base={base} words={words} today={today} />
                <hr className="my-4 border-divider" />
                {cannot ? (
                  <EmptyState
                    scene="templates"
                    title={t("templates.needsTitle", { field: words.fieldName(leftOut[0]) })}
                    description={t("templates.needsLine", {
                      field: words.fieldName(leftOut[0]),
                      company,
                    })}
                    compact
                  />
                ) : !settings.measure && !isList(base) ? (
                  tool === "ai" ? (
                    <div
                      className="flex flex-col items-center justify-center gap-1 py-16 text-center"
                      data-test="editor-ai-empty"
                    >
                      <p className="text-card-title text-primary">{t("ai.emptyTitle")}</p>
                      <p className="text-body text-secondary">{t("ai.emptyLine")}</p>
                    </div>
                  ) : (
                    <div
                      className="flex flex-col items-center justify-center gap-1 py-16 text-center"
                      data-test="editor-scratch"
                    >
                      <p className="text-card-title text-primary">{t("scratch.title")}</p>
                      <p className="text-body text-secondary">{t("scratch.line")}</p>
                      <p className="text-body text-tertiary">{t("scratch.shows")}</p>
                      <p className="mt-2 text-body text-tertiary">{t("scratch.or")}</p>
                      <Button type="button" variant="secondary" className="mt-2" onClick={() => setTool("ai")}>
                        <Icon icon={AiMagicIcon} />
                        {t("scratch.describe")}
                      </Button>
                    </div>
                  )
                ) : (
                  <>
                    {leftOut.length > 0 ? (
                      <p className="mb-3 rounded-tint bg-mist px-3 py-2 text-label font-normal text-secondary">
                        {t("templates.leftOut", { field: words.fieldName(leftOut[0]), company })}
                      </p>
                    ) : null}
                    <ReportPreview
                      run={run}
                      definition={definition}
                      chartTitle={tReports(`card.noData.${noDataTitleKey(noDataReason(definition ?? {}).reason)}`)}
                      noDataLine={(reason) => tReports(`card.noData.reasons.${reason}`)}
                    />
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <SaveBeforeLeavingDialog
        open={leaving}
        name={shownName}
        saving={saving}
        onKeepEditing={() => setLeaving(false)}
        // Open until the save is through: the editor closes on success, and a failure's toast shows over it.
        onSave={() => save(() => setLeaving(false))}
        onDontSave={() => {
          setLeaving(false);
          onClose();
        }}
      />
    </div>
  );
};

/** The name as a field in place: Enter keeps it, Esc and leaving without a change keep the old one. */
const NameField: React.FC<{
  initial: string;
  label: string;
  onDone: (name: string | null) => void;
}> = ({ initial, label, onDone }) => {
  const [value, setValue] = React.useState(initial);
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    ref.current?.select();
  }, []);
  return (
    <input
      ref={ref}
      data-rename
      aria-label={label}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => onDone(value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          onDone(value);
        }
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          onDone(null);
        }
      }}
      className="h-9 min-w-0 flex-1 rounded-control border border-accent bg-card px-2.5 text-section-title text-primary shadow-focus outline-none"
    />
  );
};

/** The report as the window draws it: the chart, then its table — or why there is nothing to draw. */
const ReportPreview: React.FC<{
  run: ReturnType<typeof useReportRun>;
  definition: ReportDefinition | null;
  chartTitle: string;
  noDataLine: (reason: NoDataReason) => string;
}> = ({ run, definition, chartTitle, noDataLine }) => {
  const result = run.data;
  if (run.error && !result)
    return <ErrorState error={run.error} compact onRetry={() => void run.refetch()} />;
  if (!result) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true">
        <Skeleton className="h-[360px] w-full rounded-tint" />
      </div>
    );
  }
  if (hasNoData(result, { zeroIsEmpty: zeroIsEmpty(definition) })) {
    return (
      <EmptyState
        scene="analytics"
        title={chartTitle}
        description={noDataLine(noDataReason(definition ?? {}).reason)}
        compact
      />
    );
  }
  const built = buildChart(definition, result, "window");
  return (
    <div
      className={cn("flex flex-col gap-6", run.isFetching && "opacity-70")}
      data-test="editor-report"
    >
      <ReportChart chart={built} size="window" />
      {built.kind !== "TABLE" ? (
        <ReportTableColumns>
          <div className="flex flex-col gap-2">
            <ReportWindowTable result={result} chart={built} accent />
            <ReportWindowTotal result={result} chart={built} />
          </div>
        </ReportTableColumns>
      ) : null}
    </div>
  );
};
