"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowDown01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { deviceOf } from "@/components/modules/sessions/components/deviceOf";
import { ChangesDiff } from "@/components/modules/settings/modules/logs/components/ChangesDiff/ChangesDiff";
import { DiffRow } from "@/components/modules/settings/modules/logs/components/ChangesDiff/DiffRows";
import { SALARY_KEYS, salaryFacts, SalaryLine } from "@/components/modules/settings/modules/logs/components/ChangesDiff/SalaryLine";
import { ERASED, useKeptValue } from "@/components/modules/settings/modules/logs/utils/erasedValue";
import { isOrdinaryLogin } from "@/components/modules/settings/modules/logs/utils/ordinaryLogins";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { cn } from "@/lib/cn";
import { addDays, isoToday, momentDay, useShortDates, useTimeFormatter } from "@/lib/date";
import { hasMessageForCode, messageForCode } from "@/lib/errors/errorMessages";
import type { ActivityCatalog, ActivityLogEntry } from "@/models/activityLog";

const GRID = "grid min-w-[680px] grid-cols-[64px_minmax(0,236fr)_minmax(0,408fr)_minmax(0,210fr)_16px] gap-x-6 px-[34px]";

type Props = {
  items: ActivityLogEntry[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  /** The module and object words in the reader's language; the code, made readable, until it arrives. */
  catalog?: ActivityCatalog;
  /** Narrowed by a filter or a search: a short list, drawn without lines between its rows. */
  narrowed?: boolean;
  /** In place of the rows: nothing found, nothing recorded, the load that failed. */
  instead?: React.ReactNode;
};

/**
 * The company's journal by day, read-only; a line opens in place. People go by the names kept on the line, so a person
 * deleted since keeps a name.
 */
export const LogsTable: React.FC<Props> = ({ items, isLoading, isLoadingMore, hasMore, onLoadMore, catalog, narrowed = false, instead }) => {
  const t = useTranslations("settings.logs.table");
  const words = React.useMemo(() => {
    const modules = new Map((catalog?.modules ?? []).map((m) => [m.code, m.label]));
    const entities = new Map((catalog?.entities ?? []).map((e) => [e.code, e.label]));
    return {
      module: (code: string) => modules.get(code) ?? humanise(code),
      entity: (code: string | null) => (code && entities.get(code)) || humanise(code),
    };
  }, [catalog]);
  const dayLabel = useDayLabel();
  const [expanded, setExpanded] = React.useState<Set<string>>(new Set());
  const sentinel = React.useRef<HTMLDivElement | null>(null);

  // The page scrolls inside `main`: against the viewport the margin that loads ahead of the reader would not count.
  React.useEffect(() => {
    const target = sentinel.current;
    if (!target || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isLoadingMore) onLoadMore();
      },
      { root: target.closest("main"), rootMargin: "300px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, onLoadMore, items.length]);

  const toggle = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <>
      <div role="table" aria-label={t("label")} aria-busy={isLoading || undefined} className="overflow-x-auto">
        <div role="rowgroup">
          <div role="row" className={cn(GRID, "h-11 items-center border-y border-divider text-body text-secondary")}>
            {(["time", "who", "what", "about"] as const).map((column) => (
              <span role="columnheader" key={column}>{t(column)}</span>
            ))}
            <span aria-hidden />
          </div>
        </div>
        {isLoading
          ? <LoadingRows />
          : byDay(items).map(({ day, rows }) => (
              <div role="rowgroup" key={day} aria-label={dayLabel(day)}>
                <div role="row" className={cn("min-w-[680px] px-[34px] pt-[18px] pb-1.5", !narrowed && "border-b border-divider")}>
                  <span role="rowheader" className="text-label font-semibold text-secondary">{dayLabel(day)}</span>
                </div>
                {rows.map((row) => (
                  <Line
                    key={row.id}
                    row={row}
                    words={words}
                    lined={!narrowed}
                    open={expanded.has(row.id)}
                    onToggle={() => toggle(row.id)}
                  />
                ))}
              </div>
            ))}
      </div>
      {!isLoading && instead}
      {/* `data-has-more` tells "the observer never fired" apart from "there was nothing left to fetch". */}
      <div ref={sentinel} data-has-more={hasMore} />
      {isLoadingMore && <div className="flex justify-center py-3"><NodRing size="sm" /></div>}
    </>
  );
};

/** Lines by the day of the reader's clock, in the order they come. */
const byDay = (items: ActivityLogEntry[]): { day: string; rows: ActivityLogEntry[] }[] => {
  const days: { day: string; rows: ActivityLogEntry[] }[] = [];
  for (const row of items) {
    const day = momentDay(row.createdAt);
    const last = days.at(-1);
    if (last?.day === day) last.rows.push(row);
    else days.push({ day, rows: [row] });
  }
  return days;
};

const useDayLabel = () => {
  const t = useTranslations("common");
  const shortDates = useShortDates();
  return (day: string) => {
    const today = isoToday();
    if (day === today) return t("values.today");
    return day === addDays(today, -1) ? t("relative.yesterday") : shortDates.date(day);
  };
};

const LoadingRows: React.FC = () => (
  <div role="rowgroup">
    {[0, 1, 2, 3, 4, 5].map((row) => (
      <div role="row" key={row} className={cn(GRID, "h-[52px] items-center border-b border-divider last:border-b-0")}>
        {["w-9", "w-32", "w-56", "w-24"].map((width) => (
          <span role="cell" key={width}><span className={cn("shimmer block h-3.5 max-w-full rounded-control bg-mist", width)} /></span>
        ))}
      </div>
    ))}
  </div>
);

type Words = { module: (code: string) => string; entity: (code: string | null) => string };

const Line: React.FC<{ row: ActivityLogEntry; words: Words; lined: boolean; open: boolean; onToggle: () => void }> = ({ row, words, lined, open, onToggle }) => {
  const t = useTranslations("settings.logs.table");
  const time = useTimeFormatter();
  const about = useAbout(words)(row);
  const quiet = isOrdinaryLogin(row);
  return (
    <>
      <div
        role="row"
        className={cn(GRID, "relative min-h-[52px] items-center py-2 text-body", open ? "bg-mist" : "hover:bg-accent-subtle", (lined || open) && "border-b border-divider")}
      >
        <span role="cell" className="text-tertiary">{time(row.createdAt)}</span>
        <span role="cell" className="min-w-0"><Actor row={row} /></span>
        <span role="cell" className={cn("min-w-0 [overflow-wrap:anywhere]", quiet ? "text-tertiary" : "text-primary")}>
          {row.summary ?? row.actionLabel}
          {row.module && <span className="text-label font-normal text-tertiary">{` · ${words.module(row.module)}`}</span>}
        </span>
        <span role="cell" className={cn("min-w-0 [overflow-wrap:anywhere]", about.kept ? "text-secondary" : "text-tertiary")}>{about.text}</span>
        <span role="cell" className="flex">
          <button
            type="button"
            aria-expanded={open}
            aria-label={t("details", { action: row.actionLabel })}
            onClick={onToggle}
            className="cursor-pointer text-tertiary outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus"
          >
            <Icon icon={open ? ArrowDown01Icon : ArrowRight01Icon} size="sm" />
          </button>
        </span>
      </div>
      {open && (
        <div role="row" className={cn("min-w-[680px] bg-mist", lined && "border-b border-divider")}>
          <div role="cell" className="pt-1 pr-[34px] pb-[22px] pl-[132px]"><Opened row={row} words={words} /></div>
        </div>
      )}
    </>
  );
};

type SourceKey = Parameters<ReturnType<typeof useTranslations<"settings.logs.table.sources">>>[0];

/**
 * A background process is journaled by its class name (`SystemActorContext`); the reader sees what it is — "the
 * scheduler" — or "a background process" when it has no label yet.
 */
export function useSourceLabel(): (source: string) => string {
  const t = useTranslations("settings.logs.table.sources");
  return (source) => {
    // An identity provider's connection adds its own id to the name.
    const key = (source.startsWith("SCIM") ? "SCIM" : source) as SourceKey;
    return t.has(key) ? t(key) : t("other");
  };
}

const capitalised = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);

/** Who did it, in words; `process` when no person did. */
const useWho = () => {
  const t = useTranslations("settings.logs.table");
  const sourceLabel = useSourceLabel();
  return (row: ActivityLogEntry): { name: string; process: boolean } => {
    const { guest, signerName } = row.metadata ?? {};
    // A guest has no account to be named by: the envelope knows them by the name it was sent to.
    if (guest === true && !row.actorName && typeof signerName === "string") {
      return { name: t("guest", { name: signerName }), process: false };
    }
    if (!row.actorName && (row.actorType === "SYSTEM" || row.actorType === "INTEGRATION")) {
      const nameless = row.actorType === "SYSTEM" ? t("system") : t("integration");
      return { name: row.source ? capitalised(sourceLabel(row.source)) : nameless, process: true };
    }
    const person = row.actorName ?? t("unknownPerson");
    return {
      name: row.impersonatedBy ? t("actingAs", { admin: row.impersonatedByName ?? t("unknownPerson"), person }) : person,
      process: false,
    };
  };
};

const Actor: React.FC<{ row: ActivityLogEntry }> = ({ row }) => {
  const t = useTranslations("settings.logs.table");
  const sourceLabel = useSourceLabel();
  const who = useWho()(row);
  if (who.process) return <span className="text-tertiary">{who.name}</span>;

  return (
    <>
      <span className="flex min-w-0 items-center gap-2 text-primary">
        {/* The face is of whoever really did it; the photo on the line is of the person they acted as. */}
        <PersonAvatar name={row.impersonatedBy ? row.impersonatedByName : who.name} avatarUrl={row.impersonatedBy ? null : row.actorAvatarUrl} size={24} />
        <span className="min-w-0 [overflow-wrap:anywhere]">{who.name}</span>
      </span>
      {/* Decided by a person, applied by a process. */}
      {row.source && <span className="block pl-8 text-hint text-tertiary">{t("appliedBy", { source: sourceLabel(row.source) })}</span>}
      {row.via === "mcp" && <span className="block pl-8 text-hint text-tertiary">{t("viaAssistant")}</span>}
    </>
  );
};

/** "Chrome on a Mac"; null where the line does not say. */
const useDevice = () => {
  const t = useTranslations("settings.logs.detail");
  return (row: ActivityLogEntry): string | null => {
    const { browser, device } = deviceOf(row.userAgent);
    if (browser && device) return t("browserOn", { browser, device });
    return browser ?? device;
  };
};

const peopleOf = (row: ActivityLogEntry) => row.targetPeople ?? [];

/** Whom or what a line is about; `kept` is false for the kind of thing alone and for a value removed with its person. */
const useAbout = (words: Words) => {
  const t = useTranslations("settings.logs.table");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const kept = useKeptValue();
  const device = useDevice();
  return (row: ActivityLogEntry): { text: string; kept: boolean } => {
    if (row.targetUserId || row.targetUserName) return { text: row.targetUserName ?? t("unknownPerson"), kept: true };
    const people = peopleOf(row);
    if (people.length > 3) return { text: tCommon("people.count", { count: people.length }), kept: true };
    if (people.length > 0) {
      const names = people.map((person) => person.name ?? t("unknownPerson"));
      return { text: new Intl.ListFormat(locale, { type: "conjunction" }).format(names), kept: true };
    }
    if (row.objectName) return { text: kept(row.objectName) ?? row.objectName, kept: row.objectName !== ERASED };
    const exported = exportFacts(row.metadata ?? {});
    if (exported) {
      return { text: row.objectType === "USER" ? tCommon("people.count", { count: exported.rows }) : t("rows", { count: exported.rows }), kept: true };
    }
    const from = isOrdinaryLogin(row) ? device(row) : null;
    return from ? { text: from, kept: true } : { text: words.entity(row.objectType), kept: false };
  };
};

/** What the line changed, then who, when and from where; what only support reads is one more press away. */
const Opened: React.FC<{ row: ActivityLogEntry; words: Words }> = ({ row, words }) => {
  const t = useTranslations("settings.logs.detail");
  const tTable = useTranslations("settings.logs.table");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const who = useWho();
  const device = useDevice()(row);
  const dayLabel = useDayLabel();
  const time = useTimeFormatter();
  const kept = useKeptValue();
  const [details, setDetails] = React.useState(false);
  const metadata = (row.metadata ?? {}) as Record<string, unknown>;
  const changes = row.changes ?? [];
  const exported = exportFacts(metadata);
  const salary = salaryFacts(row);
  const shown = [
    ...DIFF_KEYS,
    ...(exported ? EXPORT_KEYS : []),
    ...(metadata.bulk === true ? BULK_KEYS : []),
    ...(salary ? SALARY_KEYS : []),
  ];
  const rest = Object.fromEntries(
    // A line said whole has its counts in the sentence.
    Object.entries(metadata).filter(([key, value]) =>
      key !== "traceId" && !shown.includes(key) && !(row.summary && (typeof value === "number" || key === "name"))),
  );
  const failure = failureSentence(metadata);
  const people = peopleOf(row);
  // The line has room for the person alone.
  const thing = (row.targetUserId || row.targetUserName || people.length > 0) && row.objectName && row.objectName !== row.targetUserName ? row.objectName : null;

  return (
    <>
      <dl className="m-0 text-body">
        {thing && <DiffRow label={words.entity(row.objectType)}>{kept(thing)}</DiffRow>}
        {salary ? <SalaryLine facts={salary} /> : <ChangesDiff changes={changes} />}
        {people.length > 3 && (
          <DiffRow label={tTable("about")}>
            {new Intl.ListFormat(locale, { type: "conjunction" }).format(people.map((person) => person.name ?? tTable("unknownPerson")))}
          </DiffRow>
        )}
        {failure && <DiffRow label={t("error")}><span className={failure === ERASED ? "text-tertiary" : undefined}>{kept(failure)}</span></DiffRow>}
        {exported && (
          <>
            <DiffRow label={t("export.format")}>{exported.format}</DiffRow>
            <DiffRow label={t("export.rows")}>{exported.rows}</DiffRow>
            {exported.sheets.map(([code, count]) => (
              <DiffRow key={code} label={t("export.sheetRows", { sheet: sheetLabel(code, t) })}>{count}</DiffRow>
            ))}
          </>
        )}
        {(row.mentions ?? []).map((mention) => (
          <DiffRow key={mention.key} label={mentionLabel(mention.key, t)}>
            {mention.name ? kept(mention.name) : tCommon("values.unknown")}
            {mention.gone && <span className="text-tertiary"> · {t("deletedSince")}</span>}
          </DiffRow>
        ))}
      </dl>
      <p className="mt-3 mb-0 flex flex-wrap gap-x-4 gap-y-1 text-label font-normal text-tertiary">
        <span>{[who(row).name, row.actorRole].filter(Boolean).join(" · ")}</span>
        <span>{`${dayLabel(momentDay(row.createdAt))}, ${time(row.createdAt)}`}</span>
        {device && <span>{device}</span>}
        <button
          type="button"
          aria-expanded={details}
          onClick={() => setDetails((now) => !now)}
          className="cursor-pointer rounded-control font-medium text-accent-text outline-none hover:underline focus-visible:shadow-focus"
        >
          {t(details ? "hideTechnical" : "technical")}
        </button>
      </p>
      {details && (
        <>
          <dl className="m-0 mt-3 flex flex-col gap-1.5">
            <Fact label={t("ipAddress")} value={row.ipAddress} />
            <Fact label={t("reference")} value={row.traceId} />
            <Fact label={t("device")} value={row.userAgent} />
            <Fact label={t("action")} value={row.action} />
            <Fact label={t("actorType")} value={row.actorType} />
            <Fact label={t("objectType")} value={row.objectType} />
            <Fact label={t("objectId")} value={row.objectId} />
          </dl>
          {Object.keys(rest).length > 0 && (
            <pre className="mt-3 mb-0 overflow-auto rounded-tag bg-page p-3 font-mono text-hint leading-relaxed text-secondary">
              {JSON.stringify(rest, (_key, value: unknown) => (value === ERASED ? kept(ERASED) : value), 2)}
            </pre>
          )}
        </>
      )}
    </>
  );
};

const Fact: React.FC<{ label: string; value: string | null }> = ({ label, value }) =>
  value ? (
    <div className="flex items-start gap-3">
      <dt className="w-40 shrink-0 text-label font-normal text-tertiary">{label}</dt>
      <dd className="m-0 min-w-0 flex-1 font-mono text-hint text-secondary [overflow-wrap:anywhere]">{value}</dd>
    </div>
  ) : null;

/** Shown above as the change itself, whichever of these shapes the row was written in. */
const DIFF_KEYS = ["changes", "values", "previous", "valuesErased", "impersonatedByName"];
const BULK_KEYS = ["bulk", "field", "fieldName", "value", "valueText"];

/**
 * A failure said as a sentence, beside the JSON: the refusal's own words from the errors
 * catalogue when the row carries its code, otherwise the technical text as it was recorded.
 */
export const failureSentence = (metadata: Record<string, unknown>): string | null => {
  // A held answer names its refusal `failureCode`, a scheduled change `errorCode`.
  const code = [metadata.failureCode, metadata.errorCode].find((value): value is string => typeof value === "string");
  const params = Array.isArray(metadata.failureParams) ? metadata.failureParams.map(String) : undefined;
  if (hasMessageForCode(code)) return messageForCode(code, undefined, params);
  return typeof metadata.error === "string" && metadata.error ? metadata.error : null;
};

/** What a mention's id key is, for a reader: `managerIdFrom` → "Manager (before)". */
export const MENTION_LABELS = {
  policyId: "mentions.policyId",
  categoryId: "mentions.categoryId",
  folderId: "mentions.folderId",
  oldFolderId: "mentions.oldFolderId",
  newFolderId: "mentions.newFolderId",
  levelId: "mentions.levelId",
  familyId: "mentions.familyId",
  groupId: "mentions.groupId",
  calendarId: "mentions.calendarId",
  previousCalendarId: "mentions.previousCalendarId",
  leadId: "mentions.leadId",
  managerIdFrom: "mentions.managerIdFrom",
  managerIdTo: "mentions.managerIdTo",
  newManagerId: "mentions.newManagerId",
  parentId: "mentions.parentId",
  oldParentId: "mentions.oldParentId",
  assignableId: "mentions.assignableId",
  // The grantee of a shared report, one key per kind — and of a shared People view in older rows: the journal
  // keeps what happened.
  granteeUserId: "mentions.granteeUserId",
  teamId: "mentions.teamId",
  departmentId: "mentions.departmentId",
  roleId: "mentions.roleId",
  newPolicyId: "mentions.newPolicyId",
  targetCategoryId: "mentions.targetCategoryId",
  onBehalfOfUserId: "mentions.onBehalfOfUserId",
  delegateUserId: "mentions.delegateUserId",
  delegateUserIdFrom: "mentions.delegateUserIdFrom",
  delegatorUserId: "mentions.delegatorUserId",
  requestsReassignedToUserId: "mentions.requestsReassignedToUserId",
  tasksReassignedToUserId: "mentions.tasksReassignedToUserId",
  policiesReassignedToUserId: "mentions.policiesReassignedToUserId",
  automationRuleId: "mentions.automationRuleId",
  conflictRuleId: "mentions.conflictRuleId",
  assigneeUserId: "mentions.assigneeUserId",
  uploaderUserId: "mentions.uploaderUserId",
  askerUserId: "mentions.askerUserId",
  documentUserId: "mentions.documentUserId",
  authorUserId: "mentions.authorUserId",
  fromAuthorUserId: "mentions.fromAuthorUserId",
  managerUserId: "mentions.managerUserId",
  approverUserId: "mentions.approverUserId",
  fromApproverUserId: "mentions.fromApproverUserId",
  fromOwnerUserId: "mentions.fromOwnerUserId",
  mentorUserId: "mentions.mentorUserId",
  mentorUserIdFrom: "mentions.mentorUserIdFrom",
  leaverUserId: "mentions.leaverUserId",
  salaryExtraId: "mentions.salaryExtraId",
} as const;

type DetailTranslator = ReturnType<typeof useTranslations<"settings.logs.detail">>;

const mentionLabel = (key: string, t: DetailTranslator): string => {
  const labelKey: (typeof MENTION_LABELS)[keyof typeof MENTION_LABELS] | undefined =
    MENTION_LABELS[key as keyof typeof MENTION_LABELS];
  return labelKey ? t(labelKey) : humanise(key.replace(/(User)?Id/, "").replace(/([a-z])([A-Z])/g, "$1_$2"));
};

/**
 * What an export carried (`ExportAuditService`): the format, the main sheet's rows, and every other sheet's
 * count beside them by the sheet's code — `{ "permissions": 120 }`. Null for any row that is not an export.
 */
const EXPORT_KEYS = ["format", "rows", "sheets"];

type ExportFacts = { format: string; rows: number; sheets: Array<[string, number]> };

export const exportFacts = (metadata: Record<string, unknown>): ExportFacts | null => {
  const { format, rows, sheets } = metadata;
  if (typeof format !== "string" || typeof rows !== "number") return null;
  const others = sheets && typeof sheets === "object" && !Array.isArray(sheets)
    ? Object.entries(sheets as Record<string, unknown>)
      .filter((entry): entry is [string, number] => typeof entry[1] === "number")
    : [];
  return { format, rows, sheets: others };
};

const SHEET_LABELS = {
  summary: "export.sheets.summary",
  entries: "export.sheets.entries",
  sections: "export.sheets.sections",
  attributes: "export.sheets.attributes",
  options: "export.sheets.options",
  holidays: "export.sheets.holidays",
  assignedUsers: "export.sheets.assignedUsers",
  assignedPeople: "export.sheets.assignedPeople",
  people: "export.sheets.people",
  permissions: "export.sheets.permissions",
  generalInformation: "export.sheets.generalInformation",
  structure: "export.sheets.structure",
} as const;

const sheetLabel = (code: string, t: DetailTranslator): string => {
  const labelKey: (typeof SHEET_LABELS)[keyof typeof SHEET_LABELS] | undefined =
    SHEET_LABELS[code as keyof typeof SHEET_LABELS];
  return labelKey ? t(labelKey) : humanise(code.replace(/([a-z])([A-Z])/g, "$1_$2"));
};

const humanise = (code: string | null): string => {
  if (!code) return "—";
  const spaced = code.replace(/_/g, " ").toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};
