import type { ReportDefinition, ReportFieldDTO, ReportPublicationDTO } from "@/api/modules/reports/dto";
import type { ShareCandidate, ShareGranteeKind } from "@/components/ui/ShareDialog";
import type { SearchKind, SearchResponse } from "@/models/search";

/** The public page on the company's own address. Short: it is read aloud and pasted into chats. */
export const PUBLIC_REPORT_PATH = "/report-link";

export const publicReportUrl = (origin: string, token: string) => `${origin}${PUBLIC_REPORT_PATH}/${encodeURIComponent(token)}`;

/**
 * The last day a link works. An end picked as a date is stored as the next midnight, when it stops; that midnight's
 * own date would read a day late.
 */
export const lastDayOfLink = (expiresAt: string): string => {
  const day = expiresAt.slice(0, 10);
  if (!/^T?00:00(:00(\.0+)?)?$/.test(expiresAt.slice(10))) return day;
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

/** The link on screen: the newest one that still works. */
export const liveLinkOf = (publications: ReportPublicationDTO[] | undefined): ReportPublicationDTO | null =>
  (publications ?? [])
    .filter((p) => p.state === "LIVE")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;

/** Every field a definition reads — what may leave with the link: dimensions, a table's columns, measured fields. */
export const fieldsOfDefinition = (definition: ReportDefinition | undefined): string[] => {
  if (!definition) return [];
  const ids = [
    ...(definition.groupBy ?? []).map((d) => d.field),
    ...(definition.columns ?? []),
    ...(definition.measures ?? []).map((m) => m.field ?? null),
  ].filter((id): id is string => Boolean(id));
  return [...new Set(ids)];
};

/** Whether the measures themselves are pay — the salary dataset's, or the cost of logged time — with no money field. */
export const measuresPay = (definition: ReportDefinition | undefined): boolean =>
  Boolean(definition) &&
  (definition?.dataset === "SALARY" || (definition?.measures ?? []).some((m) => m.id === "cost"));

/** The fields that need the second yes before they leave: money and the catalogue's sensitive ones. */
export const sensitiveFieldsOf = (fieldIds: string[], catalogue: ReportFieldDTO[] | undefined): ReportFieldDTO[] =>
  (catalogue ?? []).filter((f) => fieldIds.includes(f.id) && (f.sensitive || f.type === "MONEY"));

const KIND_OF: Partial<Record<SearchKind, ShareGranteeKind>> = {
  PEOPLE: "PERSON",
  TEAM: "TEAM",
  DEPARTMENT: "DEPARTMENT",
  ROLE: "ROLE",
};

/** The searchable kinds a report can be shared with, in the order the field lists them. */
export const GRANTEE_SEARCH_KINDS: SearchKind[] = ["PEOPLE", "TEAM", "DEPARTMENT", "ROLE"];

export const candidatesOf = (response: SearchResponse): ShareCandidate[] =>
  response.groups.flatMap((group) => {
    const kind = KIND_OF[group.kind];
    return kind
      ? group.items.map((item) => ({
          kind,
          id: item.id,
          name: item.title,
          subtitle: item.subtitle ?? null,
          avatarUrl: item.avatarUrl ?? null,
        }))
      : [];
  });
