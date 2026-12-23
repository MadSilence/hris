"use client";

import { parseMoment, useShortDates, useTimeFormatter } from "@/lib/date";
import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { ChangesDiff, ErasedValues } from "@/components/modules/settings/modules/logs/components/ChangesDiff/ChangesDiff";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/desact/table";
import { Skeleton } from "@/components/desact/skeleton";
import { Badge } from "@/components/desact/badge";
import type { ActivityCatalog } from "@/models/activityLog";
import type { ActivityLogEntry } from "@/models/activityLog";
import { hasMessageForCode, messageForCode } from "@/lib/errors/errorMessages";
import { NodRing } from "@/components/desact/nod";

const COLUMNS = 6;

/**
 * The company's journal, read-only; a row opens in place. People are chips built from the names snapshotted on
 * the row, so an actor deleted since keeps the name and loses the link.
 */
export const LogsTable: React.FC<{
  items: ActivityLogEntry[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  /** The module and object words in the reader's language; the code, made readable, until it arrives. */
  catalog?: ActivityCatalog;
  query: string;
}> = ({ items, isLoading, isLoadingMore, hasMore, onLoadMore, query, catalog }) => {
  const t = useTranslations("settings.logs.table");
  const shortDates = useShortDates();
  const words = React.useMemo(() => {
    const modules = new Map((catalog?.modules ?? []).map((m) => [m.code, m.label]));
    const entities = new Map((catalog?.entities ?? []).map((e) => [e.code, e.label]));
    return {
      module: (code: string) => modules.get(code) ?? humanise(code),
      entity: (code: string | null) => (code && entities.get(code)) || humanise(code),
    };
  }, [catalog]);
  const time = useTimeFormatter();
  const [expanded, setExpanded] = React.useState<Set<string>>(new Set());
  const scroller = React.useRef<HTMLDivElement | null>(null);
  const sentinel = React.useRef<HTMLDivElement | null>(null);

  /*
   * A sentinel below the last row, observed with the scroll container as `root`. Against the viewport (the
   * default) it may never fire inside a table with its own scrollbar, and the list would stop at fifty rows.
   */
  React.useEffect(() => {
    const root = scroller.current;
    const target = sentinel.current;
    if (!root || !target || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isLoadingMore) onLoadMore();
      },
      { root, rootMargin: "300px" },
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
    <div ref={scroller} className="min-h-0 flex-1 overflow-auto">
      <Table stickyHeader>
        <TableHeader className="sticky top-0 z-10 bg-page">
          <TableRow>
            <TableHead className="w-[9rem]">{t("when")}</TableHead>
            <TableHead className="w-[14rem]">{t("who")}</TableHead>
            <TableHead>{t("what")}</TableHead>
            <TableHead className="w-[16rem]">{t("onWhat")}</TableHead>
            <TableHead className="w-[14rem]">{t("aboutWhom")}</TableHead>
            <TableHead className="w-10"/>
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading &&
            Array.from({ length: 8 }).map((_, index) => (
              <TableRow key={`skeleton-${index}`} className="hover:bg-transparent">
                {Array.from({ length: COLUMNS }).map((__, cell) => (
                  <TableCell key={cell}>
                    <Skeleton className="h-4 w-full"/>
                  </TableCell>
                ))}
              </TableRow>
            ))}

          {!isLoading &&
            items.map((row) => {
              const open = expanded.has(row.id);
              return (
                <React.Fragment key={row.id}>
                  <TableRow
                    className="cursor-pointer align-top"
                    onClick={() => toggle(row.id)}
                    aria-expanded={open}
                  >
                    <TableCell className="whitespace-nowrap text-body text-tertiary">
                      {formatWhen(row.createdAt, shortDates.date, time)}
                    </TableCell>

                    <TableCell>
                      <Actor row={row}/>
                    </TableCell>

                    <TableCell>
                      <span className="text-body text-primary">{row.actionLabel}</span>
                      {row.module && (
                        <Badge variant="neutral" className="ml-2 font-normal">
                          {words.module(row.module)}
                        </Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-body">
                      {row.objectName ? (
                        <span className="text-primary">{row.objectName}</span>
                      ) : (
                        <span className="text-tertiary">{words.entity(row.objectType)}</span>
                      )}
                    </TableCell>

                    <TableCell>
                      {row.targetUserId || row.targetUserName ? (
                        <UserChip id={row.targetUserId} name={row.targetUserName ?? t("deletedPerson")} avatarUrl={row.targetAvatarUrl}/>
                      ) : (
                        <span className="text-body text-tertiary">—</span>
                      )}
                    </TableCell>

                    <TableCell>
                      <Icon
                        icon={ArrowRight01Icon}
                        size="sm"
                        className={`text-tertiary transition-transform duration-(--duration-menu) ${open ? "rotate-90" : ""}`}
                      />
                    </TableCell>
                  </TableRow>

                  {open && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={COLUMNS} className="bg-mist/30">
                        <RowDetail row={row}/>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })}

          {!isLoading && items.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={COLUMNS}>
                {/* Nothing to create from a journal: it is written by the rest of the product. */}
                <ListEmptyState
                  query={query}
                  scene="history"
                  title={t("emptyTitle")}
                  description={t("emptyDescription")}
                />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* `data-has-more` is not decoration: it is how to tell "the observer never fired"
          apart from "there was nothing left to fetch". */}
      <div ref={sentinel} data-has-more={hasMore}/>
      {isLoadingMore && (
        <div className="flex justify-center py-3"><NodRing size="sm" /></div>
      )}
    </div>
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
    const key = source as SourceKey;
    return t.has(key) ? t(key) : t("other");
  };
}

const capitalised = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);

const Actor: React.FC<{ row: ActivityLogEntry }> = ({ row }) => {
  const t = useTranslations("settings.logs.table");
  const sourceLabel = useSourceLabel();
  if (row.actorType === "SYSTEM" && !row.actorName) {
    return (
      <span className="text-body text-tertiary">
        {row.source ? capitalised(sourceLabel(row.source)) : t("system")}
      </span>
    );
  }

  return (
    <div className="min-w-0">
      <UserChip id={row.actorUserId} name={row.actorName ?? t("deletedPerson")} avatarUrl={row.actorAvatarUrl}/>
      {/* Decided by a person, applied by a process — the same shape impersonation uses. */}
      {row.source && (
        <div className="pl-8 text-hint text-tertiary">{t("appliedBy", { source: sourceLabel(row.source) })}</div>
      )}
      {row.impersonatedBy && (
        <div className="pl-8 text-hint text-status-pending-text">{t("impersonated")}</div>
      )}
    </div>
  );
};

const RowDetail: React.FC<{ row: ActivityLogEntry }> = ({ row }) => {
  const t = useTranslations("settings.logs.detail");
  const tCommon = useTranslations("common");
  const metadata = (row.metadata ?? {}) as Record<string, unknown>;
  const changes = metadata.changes as Record<string, unknown> | undefined;
  const exported = exportFacts(metadata);
  const erased = metadata.valuesErased === true ? erasedFields(metadata) : null;
  const shown = [...(exported ? EXPORT_KEYS : []), ...(erased ? ERASED_KEYS : [])];
  const rest = Object.fromEntries(
    Object.entries(metadata).filter(([key]) => key !== "changes" && key !== "traceId" && !shown.includes(key)),
  );
  const failure = failureSentence(metadata);

  return (
    <div className="space-y-4 py-2">
      {erased ? (
        <ErasedValues fields={erased}/>
      ) : (
        changes && Object.keys(changes).length > 0 && <ChangesDiff changes={changes}/>
      )}

      {failure && (
        <div className="text-body">
          <span className="text-tertiary">{t("error")}: </span>
          <span className="text-primary">{failure}</span>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-x-8 gap-y-1 text-hint text-tertiary md:grid-cols-4">
        <Fact label={t("action")} value={row.action}/>
        <Fact label={t("actorRole")} value={row.actorRole}/>
        <Fact label={t("actorType")} value={row.actorType}/>
        <Fact label={t("objectType")} value={row.objectType}/>
        <Fact label={t("ipAddress")} value={row.ipAddress}/>
        <Fact label={t("reference")} value={row.traceId}/>
        <Fact label={t("objectId")} value={row.objectId}/>
        <Fact label={t("device")} value={row.userAgent}/>
      </dl>

      {exported && (
        <dl className="grid grid-cols-2 gap-x-8 gap-y-1 text-hint text-tertiary md:grid-cols-4">
          <Fact label={t("export.format")} value={exported.format}/>
          <Fact label={t("export.rows")} value={String(exported.rows)}/>
          {exported.sheets.map(([code, count]) => (
            <Fact key={code} label={t("export.sheetRows", { sheet: sheetLabel(code, t) })} value={String(count)}/>
          ))}
        </dl>
      )}

      {row.mentions && row.mentions.length > 0 && (
        <dl className="grid grid-cols-1 gap-x-8 gap-y-1 text-hint sm:grid-cols-2">
          {row.mentions.map((m) => (
            <div key={m.key} className="min-w-0">
              <dt className="text-hint text-tertiary/70">{mentionLabel(m.key, t)}</dt>
              <dd className="truncate text-primary" title={m.id}>
                {m.name ?? tCommon("values.unknown")}
                {m.gone && <span className="text-tertiary"> · {t("deletedSince")}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {Object.keys(rest).length > 0 && (
        <details className="text-hint">
          <summary className="cursor-pointer text-tertiary">{t("rest")}</summary>
          <pre className="mt-2 overflow-auto rounded-tag bg-page p-3 text-hint leading-relaxed">
            {JSON.stringify(rest, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
};

/** The maps that keep a field's name with no value once the person is erased, and the mark that says so. */
const ERASED_MAPS = ["changes", "values", "previous"];
const ERASED_KEYS = [...ERASED_MAPS, "valuesErased"];

const erasedFields = (metadata: Record<string, unknown>): string[] => [
  ...new Set(ERASED_MAPS.flatMap((key) => {
    const map = metadata[key];
    return map && typeof map === "object" ? Object.keys(map) : [];
  })),
];

/**
 * A failure said as a sentence, beside the JSON: the refusal's own words from the errors
 * catalogue when the row carries its code, otherwise the technical text as it was recorded.
 */
export const failureSentence = (metadata: Record<string, unknown>): string | null => {
  const code = typeof metadata.errorCode === "string" ? metadata.errorCode : undefined;
  if (hasMessageForCode(code)) return messageForCode(code);
  return typeof metadata.error === "string" && metadata.error ? metadata.error : null;
};

const Fact: React.FC<{ label: string; value: string | null }> = ({ label, value }) =>
  value ? (
    <div className="min-w-0">
      <dt className="text-hint text-tertiary/70">{label}</dt>
      <dd className="truncate text-primary" title={value}>
        {value}
      </dd>
    </div>
  ) : null;

/** What a mention's id key is, for a reader: `managerIdFrom` → "Manager (before)". */
const MENTION_LABELS = {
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
} as const;

type DetailTranslator = ReturnType<typeof useTranslations<"settings.logs.detail">>;

const mentionLabel = (key: string, t: DetailTranslator): string => {
  const labelKey: (typeof MENTION_LABELS)[keyof typeof MENTION_LABELS] | undefined =
    MENTION_LABELS[key as keyof typeof MENTION_LABELS];
  return labelKey ? t(labelKey) : humanise(key.replace(/Id/, ""));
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

/**
 * "30 Nov, 08:34": the short date in the company's order — the year only for another year — and the company's
 * clock, "Nov 30, 8:34 AM" in the US.
 */
const formatWhen = (
  iso: string,
  date: (value: Date) => string,
  time: (value: Date) => string,
): string => {
  const at = parseMoment(iso);
  if (Number.isNaN(at.getTime())) return iso;
  return `${date(at)}, ${time(at)}`;
};
