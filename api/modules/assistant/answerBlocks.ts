import type { Tool } from "@anthropic-ai/sdk/resources/messages";
import { parseFilter } from "@/api/modules/operations/read/searchPeople";
import { NOT_VISIBLE } from "@/api/modules/operations/operation";
import type { OperationAnswers } from "@/api/modules/operations/answers";
import { WITHHELD } from "@/api/modules/operations/healthScope";
import { settingsGroups } from "@/components/modules/settings/config/settings.config";
import type {
  ChangeRow,
  ChartPoint,
  DataBlock,
  FigureStyle,
  HolidayRow,
  PageKey,
  PageView,
  PeopleRow,
  Place,
  SettingKey,
  TableCell,
  TaskRow,
  TeamRow,
  WaitingRow,
} from "@/components/modules/assistant/model/blocks";

/**
 * The answer's blocks. The model only picks — which results, which rows, which page, which choices — through the
 * `show` tool; every fact drawn is read from what the tools returned in this turn, so a number or a date on screen is
 * never one the model wrote.
 */
export const SHOW_TOOL_NAME = "show";

const SOURCES = [
  "search_people",
  "get_person",
  "list_time_off_requests",
  "list_whos_out",
  "list_requests_awaiting_me",
  "get_time_off_balances",
  "list_public_holidays",
  "run_report",
  "search_help",
  "read_help_article",
  "get_scheduled_changes",
  "list_my_tasks",
  "list_org_units",
  "list_expiring_documents",
  "list_person_documents",
  "list_scheduled_changes",
  "get_team_staffing",
  "list_automation_runs",
  "list_person_reviews",
  "get_role",
] as const satisfies readonly (keyof OperationAnswers)[];
type Source = (typeof SOURCES)[number];

const PARTIAL_MAX = 200;

const PAGES = [
  "people", "orgChart", "calendar", "myTimeOff", "tasks", "inbox", "reports", "documents", "agents", "hub",
  "handbook", "hubPosts", "attendance", "salary", "processes", "reviews", "forms", "person", "roles", "role", "settings", "setting",
] as const;
const VIEWS = ["byTeam", "byDepartment", "joinedThisYear", "leftThisYear", "compare", "profileFields", "people", "documents", "trash", "archived"] as const;

/** The pages of Settings that are built, each by its key in the menu. */
const SETTINGS = new Map(
  settingsGroups.flatMap((group) => group.items).flatMap(({ labelKey, href }) =>
    (href ? [[labelKey.slice("settingsMenu.items.".length) as SettingKey, href] as const] : [])),
);

export const SHOW_TOOL: Tool = {
  name: SHOW_TOOL_NAME,
  description:
    "Shows the answer's facts to the person as the app's own blocks, drawn from what your tools returned in this answer. " +
    "Call it once, together with your final sentence. blocks: up to three results to draw, each by the tool that returned " +
    "it, with ids to show only some rows (a person, request, task, unit or article id, or a holiday's date) and, for " +
    "run_report, the chart to draw. page: the place in noddo the answer is about, drawn as a button that opens it: every \"where\", \"how\", \"open\" and \"take me to\" answer carries one. " +
    "Its id is the role's (page role) or the person's (page person), read with a tool in this answer; setting names a page of Settings (page setting). " +
    "view opens the page at one part: compare (page roles), profileFields or people (page role), byTeam or byDepartment (orgChart), joinedThisYear or leftThisYear (page people), documents (page person), trash (pages documents, handbook and hubPosts), archived (pages forms, agents, reviews, roles and handbook, and page setting for departments, teams, legalEntitiesOffices, jobCatalog, timeOff, documentTemplates and processTemplates). "
    + "handbook is the company hub's handbook, where its trash and archived pages are; hubPosts is the list of posts under Manage hub. " +
    "choices: two or three short answers the person can press when you need to ask back. " +
    "partial: one plain sentence on what could not be checked and why, in the person's words, shown under the answer.",
  input_schema: {
    type: "object",
    properties: {
      blocks: {
        type: "array",
        maxItems: 3,
        items: {
          type: "object",
          properties: {
            source: { type: "string", enum: [...SOURCES] },
            ids: { type: "array", items: { type: "string", maxLength: 64 }, maxItems: 25 },
            chart: { type: "string", enum: ["bar", "line", "donut"] },
          },
          required: ["source"],
          additionalProperties: false,
        },
      },
      page: {
        type: "object",
        properties: {
          page: { type: "string", enum: [...PAGES] },
          view: { type: "string", enum: [...VIEWS] },
          id: { type: "string", maxLength: 64 },
          setting: { type: "string", enum: [...SETTINGS.keys()] },
        },
        required: ["page"],
        additionalProperties: false,
      },
      choices: { type: "array", items: { type: "string", maxLength: 60 }, minItems: 2, maxItems: 3 },
      choicesArePeople: { type: "boolean" },
      partial: { type: "string", maxLength: PARTIAL_MAX },
    },
    additionalProperties: false,
  },
};

export type ShowInput = {
  blocks?: { source: Source; ids?: string[]; chart?: "bar" | "line" | "donut" }[];
  page?: { page: PageKey; view?: PageView; id?: string; setting?: SettingKey };
  choices?: string[];
  choicesArePeople?: boolean;
  partial?: string;
};

/** The model's one line on what it could not check; anything longer is cut, never a paragraph under the answer. */
export const partialOf = (show: ShowInput | null | undefined): string | null => {
  const text = typeof show?.partial === "string" ? show.partial.replace(/\s+/g, " ").trim() : "";
  return text ? text.slice(0, PARTIAL_MAX) : null;
};

/** One tool call of this turn and what it returned. */
export type ToolRun = { name: string; input: unknown; value: unknown };

export type BlockContext = { personId: string | null; today: string | null };

type Obj = Record<string, unknown>;
type KeysOf<T> = T extends unknown ? keyof T : never;
type FieldOf<T, K extends PropertyKey> = T extends unknown ? (K extends keyof T ? T[K] : undefined) : never;
/** Any field some variant of the value has, and no other: a field no variant has does not compile. */
type Fields<T> = unknown extends T ? Obj : { [K in KeysOf<Extract<T, object>>]?: FieldOf<Extract<T, object>, K> };
type ItemOf<T> = unknown extends T ? unknown : Extract<T, readonly unknown[]> extends readonly (infer E)[] ? E : never;
const obj = <T>(v: T): Fields<T> => (typeof v === "object" && v !== null ? v : {}) as Fields<T>;
const arr = <T>(v: T): ItemOf<T>[] => (Array.isArray(v) ? v : []) as ItemOf<T>[];
const str = (v: unknown): string | null => (typeof v === "string" && v !== NOT_VISIBLE && v !== WITHHELD ? v : null);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const refName = (v: unknown): string | null => str(v) ?? str(obj(v).name);
const failed = (v: unknown) => "error" in obj(v);

const PEOPLE = "/organization/people";
const profileHref = (id: string) => `${PEOPLE}/${encodeURIComponent(id)}`;

/** The filters the search ran, else the ones the model wrote: a department the search took as its branch, so does the list. */
const peopleHref = (filters: unknown, applied?: unknown): string => {
  const parsed = Array.isArray(applied)
    ? applied
    : arr(filters).map((f) => (typeof f === "string" ? parseFilter(f) : null)).filter(Boolean);
  return parsed.length ? `${PEOPLE}?f=${encodeURIComponent(JSON.stringify(parsed))}` : PEOPLE;
};

/** Every result of one tool in this turn, the latest last; a refusal draws nothing. */
const resultsOf = <N extends keyof OperationAnswers>(runs: ToolRun[], name: N) =>
  runs.filter((r) => r.name === name && !failed(r.value)) as { name: N; input: unknown; value: OperationAnswers[N] }[];

const picked = <T>(rows: T[], idOf: (row: T) => (string | null | undefined)[], ids?: string[]) => {
  if (!ids || ids.length === 0) return rows;
  const wanted = new Set(ids);
  return rows.filter((row) => idOf(row).some((id) => id != null && wanted.has(id)));
};

/**
 * A list's count, and — when the model picked some rows of a longer result — the whole result's, so the block says
 * "5 of 7" instead of letting the sentence's count and the rows disagree.
 */
const counted = (shown: number, whole: number | null, ids?: string[]) =>
  ids?.length ? { total: shown, ...(whole !== null && whole > shown ? { of: whole } : {}) } : { total: whole ?? shown };

const uniqueBy = <T>(rows: T[], key: (row: T) => string) => {
  const seen = new Set<string>();
  return rows.filter((row) => {
    const k = key(row);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

type Known = { name: string; avatarUrl: string | null };

/** Names and faces the turn has seen, by person id, so a request's row says whose it is. */
const knownPeople = (runs: ToolRun[]): Map<string, Known> => {
  const known = new Map<string, Known>();
  const add = (p: Obj) => {
    const id = str(p.id);
    const name = str(p.name);
    if (id && name) known.set(id, { name, avatarUrl: str(p.avatarUrl) });
  };
  for (const r of resultsOf(runs, "search_people")) arr(obj(r.value).people).forEach((p) => add(obj(p)));
  for (const r of resultsOf(runs, "get_person")) add(obj(r.value));
  for (const r of resultsOf(runs, "get_role")) arr(obj(obj(r.value).people).items).forEach((p) => add(obj(p)));
  return known;
};

const peopleFromSearch = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "search_people").at(-1);
  if (!last) return null;
  const value = obj(last.value);
  const rows: PeopleRow[] = picked(arr(value.people).map(obj), (p) => [str(p.id)], ids)
    .map((p) => ({
      id: str(p.id),
      name: str(p.name) ?? "",
      avatarUrl: str(p.avatarUrl),
      line: refName(p["sys:job"]),
      value: refName(p["sys:department"]) ? { kind: "text" as const, text: refName(p["sys:department"]) as string } : null,
      leftOn: p["sys:status"] === "ARCHIVED" ? str(p["sys:termination_date"]) : null,
    }))
    .filter((p) => p.name);
  if (rows.length === 0) return null;
  const whole = num(value.total) ?? arr(value.people).length;
  return { kind: "people", rows, ...counted(rows.length, whole, ids), hidden: 0, place: { kind: "people", href: peopleHref(obj(last.input).filters, value.appliedFilters) } };
};

const peopleFromRequests = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const known = knownPeople(runs);
  const all = resultsOf(runs, "list_time_off_requests").flatMap((r) => arr(obj(r.value).items).map(obj));
  const rows = uniqueBy(picked(all, (q) => [str(q.id), str(q.personId)], ids), (q) => String(q.id));
  if (rows.length === 0) return null;
  let hidden = 0;
  const people: PeopleRow[] = [];
  for (const q of rows) {
    const policy = str(q.policyName);
    if (!policy) {
      hidden++;
      continue;
    }
    const personId = str(q.personId);
    const person = personId ? known.get(personId) : undefined;
    const name = person?.name ?? policy;
    people.push({
      id: personId,
      name,
      avatarUrl: person?.avatarUrl ?? null,
      line: name === policy ? null : policy,
      dot: str(q.policyColor),
      value: str(q.startDate) ? { kind: "dates", start: q.startDate as string, end: str(q.endDate) } : null,
    });
  }
  return { kind: "people", rows: people, total: people.length, hidden, place: { kind: "calendar", href: "/calendar" } };
};

/** Who is away across the company: one row per absence, the total beside it, "Show all" opening the same week. */
const peopleFromWhosOut = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "list_whos_out").at(-1);
  if (!last) return null;
  const value = obj(last.value);
  const rows = picked(arr(value.items).map(obj), (a) => [str(a.personId)], ids);
  const people: PeopleRow[] = [];
  for (const a of rows) {
    const name = str(a.personName);
    if (!name) continue;
    const policy = str(a.policyName);
    people.push({
      id: str(a.personId),
      name,
      avatarUrl: str(a.avatarUrl),
      line: policy,
      dot: policy ? str(a.policyColor) : null,
      value: str(a.startDate) ? { kind: "dates", start: a.startDate as string, end: str(a.endDate) } : null,
    });
  }
  if (people.length === 0) return null;
  const whole = num(value.total) ?? arr(value.items).length;
  return { kind: "people", rows: people, ...counted(people.length, whole, ids), hidden: 0, place: { kind: "calendar", href: str(value.calendarHref) ?? "/calendar" } };
};

const personBlocks = (runs: ToolRun[], ids?: string[]): DataBlock[] => {
  const all = resultsOf(runs, "get_person").map((r) => obj(r.value));
  const rows = uniqueBy(picked(all, (p) => [str(p.id)], ids), (p) => String(p.id)).slice(0, 3);
  return rows.map((p) => {
    const fields = obj(p.fields);
    const id = String(p.id);
    const teams = arr(fields["sys:team"]).map((t) => str(t)).filter(Boolean);
    const status = str(p.status);
    const termination = str(fields["sys:termination_date"]);
    const hire = str(fields["sys:hire_date"]);
    const left = status === "ARCHIVED";
    const personStatus =
      termination && left
        ? { kind: "left" as const, date: termination }
        : termination
          ? { kind: "lastDay" as const, date: termination }
          : hire && status === "PROSPECTIVE"
            ? { kind: "starts" as const, date: hire }
            : null;
    const hidden = Object.values(fields).some((v) => v === NOT_VISIBLE) || p.email === NOT_VISIBLE;
    return {
      kind: "person",
      id,
      name: str(p.name) ?? "",
      avatarUrl: str(p.avatarUrl),
      job: refName(fields["sys:job"]),
      status: personStatus,
      manager: refName(fields["sys:manager"]),
      team: teams[0] ?? refName(fields["sys:department"]),
      email: left ? null : str(p.email),
      hidden,
      place: { kind: "profile", href: profileHref(id) },
    };
  });
};

const waitingBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "list_requests_awaiting_me").at(-1);
  if (!last) return null;
  const rows: WaitingRow[] = picked(arr(obj(last.value).items).map(obj), (q) => [str(q.id), str(q.personId)], ids)
    .filter((q) => str(q.id) && str(q.startDate))
    .map((q) => ({
      requestId: String(q.id),
      name: str(q.personName) ?? "",
      policy: str(q.policyName) ?? "",
      dot: str(q.policyColor),
      days: num(q.amount) ?? 0,
      start: String(q.startDate),
      end: str(q.endDate) ?? String(q.startDate),
    }));
  if (rows.length === 0) return null;
  const total = ids?.length ? rows.length : (num(obj(last.value).total) ?? rows.length);
  return { kind: "waiting", rows, total, place: { kind: "inbox", href: "/inbox" } };
};

const balanceBlock = (runs: ToolRun[], ctx: BlockContext): DataBlock | null => {
  const last = resultsOf(runs, "get_time_off_balances").at(-1);
  if (!last) return null;
  const items = arr(obj(last.value).items).map(obj);
  if (items.length === 0) return null;
  const shown = items.filter((b) => str(b.policyName));
  const personId = str(obj(last.input).personId);
  const mine = personId !== null && personId === ctx.personId;
  const name = personId ? (knownPeople(runs).get(personId)?.name ?? null) : null;
  const pendingRow = shown.find((b) => (num(b.pending) ?? 0) > 0);
  const place: Place | null = personId
    ? { kind: mine ? "myTimeOff" : "theirTimeOff", href: `${profileHref(personId)}/time-off`, name: name ?? null }
    : null;
  return {
    kind: "balance",
    rows: shown.map((b) => ({
      name: String(b.policyName),
      dot: str(b.policyColor),
      until: str(b.periodEnd),
      left: num(b.current) ?? 0,
    })),
    pending: pendingRow ? { days: num(pendingRow.pending) ?? 0, policy: String(pendingRow.policyName) } : null,
    // One's own withheld policy is not a secret from oneself: their time off page shows it, uncounted here.
    hidden: mine ? 0 : items.length - shown.length,
    place: mine || name ? place : null,
  };
};

/** Only the days still ahead: a list of holidays answers "what is left". */
const datesBlock = (runs: ToolRun[], ctx: BlockContext, ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "list_public_holidays").at(-1);
  if (!last) return null;
  const value = obj(last.value);
  const items = arr(value.items ?? obj(value.holidays).items).map(obj);
  const today = ctx.today ?? "";
  const rows: HolidayRow[] = picked(items, (h) => [str(h.date)], ids)
    .filter((h) => str(h.date) && String(h.endDate ?? h.date) >= today)
    .map((h) => ({
      date: String(h.date),
      endDate: str(h.endDate),
      name: str(h.name) ?? "",
      halfDay: typeof h.dayPart === "string" && h.dayPart !== "FULL_DAY",
      calendar: str(h.calendarName),
    }));
  const unique = uniqueBy(rows, (h) => `${h.date}|${h.name}`);
  if (unique.length === 0) return null;
  return { kind: "dates", rows: unique, place: { kind: "calendar", href: "/calendar" } };
};

const helpBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const read = resultsOf(runs, "read_help_article").map((r) => obj(r.value));
  // What a search found is only listed when it is picked by its id: an answer names the articles it used.
  const found = ids?.length ? resultsOf(runs, "search_help").flatMap((r) => arr(obj(r.value).results).map(obj)) : [];
  const rows = uniqueBy(picked([...read, ...found], (a) => [str(a.slug)], ids), (a) => String(a.slug))
    .filter((a) => str(a.slug) && str(a.title))
    .slice(0, 3)
    .map((a) => ({ slug: String(a.slug), title: String(a.title), summary: str(a.summary) ?? "" }));
  return rows.length ? { kind: "help", rows } : null;
};

const changesBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "get_scheduled_changes").at(-1);
  if (!last) return null;
  const rows: ChangeRow[] = picked(arr(obj(last.value).items).map(obj), (c) => [str(c.id)], ids)
    .filter((c) => str(c.effectiveAt))
    .map((c) => ({
      kind: String(c.kind),
      labelKey: String(c.what ?? ""),
      fieldId: str(c.fieldId),
      value: str(c.value),
      subject: str(c.subject),
      effectiveAt: String(c.effectiveAt),
    }));
  if (rows.length === 0) return null;
  const personId = str(obj(last.input).personId);
  return { kind: "changes", rows, place: personId ? { kind: "profile", href: profileHref(personId) } : null };
};

/** The day of a timestamp, as the blocks carry dates. */
const day = (v: unknown): string | null => str(v)?.slice(0, 10) ?? null;

/** Everyone's scheduled changes in a window, soonest first; each row names whose change it is. */
const companyChangesBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "list_scheduled_changes").at(-1);
  if (!last) return null;
  const rows: ChangeRow[] = picked(arr(obj(last.value).items).map(obj), (c) => [str(c.personId)], ids)
    .filter((c) => str(c.effectiveAt))
    .map((c) => ({
      kind: String(c.kind),
      labelKey: String(c.what ?? ""),
      fieldId: str(c.fieldId),
      value: str(c.value),
      subject: null,
      effectiveAt: String(c.effectiveAt),
      person: str(c.personName),
    }))
    .sort((a, b) => a.effectiveAt.localeCompare(b.effectiveAt));
  return rows.length ? { kind: "changes", rows, place: null } : null;
};

/** Expiring and expired documents, soonest first: the person, the document, the day it expires. */
const expiringBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "list_expiring_documents").at(-1);
  if (!last) return null;
  const value = obj(last.value);
  const rows: PeopleRow[] = picked(arr(value.items).map(obj), (d) => [str(d.documentId), str(d.personId)], ids)
    .filter((d) => str(d.personName))
    .map((d) => ({
      id: str(d.personId),
      name: d.personName as string,
      line: [str(d.name), str(d.category)].filter(Boolean).join(" · ") || null,
      value: day(d.expiresOn) ? { kind: "dates", start: day(d.expiresOn) as string } : null,
    }));
  if (rows.length === 0) return null;
  return { kind: "people", rows, ...counted(rows.length, num(value.total) ?? arr(value.items).length, ids), hidden: 0 };
};

/** One person's documents: each by its name and its category or folder, with its expiry when it has one. */
const personDocumentsBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "list_person_documents").at(-1);
  if (!last) return null;
  const value = obj(last.value);
  const rows: PeopleRow[] = picked(arr(value.items).map(obj), (d) => [str(d.id)], ids)
    .filter((d) => str(d.name))
    .map((d) => ({
      name: d.name as string,
      line: str(d.category) ?? str(d.folder),
      value: day(d.expiresOn) ? { kind: "dates", start: day(d.expiresOn) as string } : null,
    }));
  if (rows.length === 0) return null;
  const personId = str(obj(last.input).personId);
  return {
    kind: "people",
    rows,
    ...counted(rows.length, num(value.total) ?? arr(value.items).length, ids),
    hidden: 0,
    place: personId ? { kind: "profile", href: `${profileHref(personId)}/documents` } : null,
  };
};

/** Who on the team is away in the window; a withheld leave type shows no word, as on the calendar. */
const staffingBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "get_team_staffing").at(-1);
  if (!last) return null;
  const absences = obj(obj(last.value).absences);
  const rows: PeopleRow[] = picked(arr(absences.items).map(obj), (a) => [str(a.personId)], ids)
    .filter((a) => str(a.personName))
    .map((a) => ({
      id: str(a.personId),
      name: a.personName as string,
      line: str(a.policyName),
      value: str(a.startDate) ? { kind: "dates", start: a.startDate as string, end: str(a.endDate) } : null,
    }));
  if (rows.length === 0) return null;
  return { kind: "people", rows, ...counted(rows.length, num(absences.total), ids), hidden: 0, place: { kind: "calendar", href: "/calendar" } };
};

/** Flow runs: the flow, whom it ran for, the day. */
const runsBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "list_automation_runs").at(-1);
  if (!last) return null;
  const value = obj(last.value);
  const rows: PeopleRow[] = picked(arr(value.items).map(obj), (r) => [str(r.id), str(r.automationId), str(r.personId)], ids)
    .filter((r) => str(r.automationName))
    .map((r) => ({
      name: r.automationName as string,
      line: str(r.personName),
      value: day(r.startedAt) ? { kind: "dates", start: day(r.startedAt) as string } : null,
    }));
  if (rows.length === 0) return null;
  return { kind: "people", rows, ...counted(rows.length, num(value.total) ?? arr(value.items).length, ids), hidden: 0 };
};

/** Each asked person's latest review cycle — one row per person, the day it was shared. */
const reviewsBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const known = knownPeople(runs);
  const rows: PeopleRow[] = [];
  const seen = new Set<string>();
  for (const r of resultsOf(runs, "list_person_reviews")) {
    const personId = str(obj(r.input).personId);
    if (!personId || seen.has(personId) || (ids?.length && !ids.includes(personId))) continue;
    seen.add(personId);
    const latest = arr(obj(r.value).items).map(obj).find((p) => str(p.cycleName));
    const cycle = latest ? (latest.cycleName as string) : null;
    const person = known.get(personId);
    const name = person?.name ?? str(obj(r.value).personName) ?? cycle;
    if (!name) continue;
    rows.push({
      id: personId,
      name,
      avatarUrl: person?.avatarUrl ?? null,
      line: name === cycle ? null : cycle,
      value: latest && day(latest.sharedAt) ? { kind: "dates", start: day(latest.sharedAt) as string } : null,
    });
  }
  return rows.length ? { kind: "people", rows, total: rows.length, hidden: 0 } : null;
};

const ROLES = "/settings/people/roles";
const roleHref = (id: string, tab?: string) => `${ROLES}/${encodeURIComponent(id)}${tab ? `?tab=${tab}` : ""}`;

/** The people who have one role. */
const rolePeopleBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const role = resultsOf(runs, "get_role").map((r) => obj(r.value)).filter((r) => str(r.id)).at(-1);
  if (!role) return null;
  const people = obj(role.people);
  const rows: PeopleRow[] = picked(arr(people.items).map(obj), (p) => [str(p.id)], ids)
    .filter((p) => str(p.name))
    .map((p) => ({ id: str(p.id), name: String(p.name), avatarUrl: str(p.avatarUrl) }));
  if (rows.length === 0) return null;
  return {
    kind: "people",
    rows,
    ...counted(rows.length, num(people.total), ids),
    hidden: 0,
    place: { kind: "rolePeople", href: roleHref(String(role.id), "people"), name: str(role.name) },
  };
};

const tasksBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "list_my_tasks").at(-1);
  if (!last) return null;
  const rows: TaskRow[] = picked(arr(obj(last.value).items).map(obj), (t) => [str(t.id)], ids)
    .filter((t) => str(t.title))
    .map((t) => ({ title: String(t.title), about: refName(t.about), due: str(t.dueDate), late: t.dueReached === true }));
  if (rows.length === 0) return null;
  const total = ids?.length ? rows.length : (num(obj(last.value).total) ?? rows.length);
  return { kind: "tasks", rows, total, place: { kind: "tasks", href: "/tasks" } };
};

/** Units under their parents, a sub-unit indented; a parent outside the list puts its unit at the top level. */
const teamsBlock = (runs: ToolRun[], ids?: string[]): DataBlock | null => {
  const last = resultsOf(runs, "list_org_units").at(-1);
  const kind = obj(last?.input).kind;
  if (!last || (kind !== "department" && kind !== "team")) return null;
  const units = picked(arr(obj(last.value).items).map(obj), (u) => [str(u.id)], ids).filter((u) => str(u.name));
  if (units.length === 0) return null;
  const inList = new Set(units.map((u) => String(u.id)));
  const children = new Map<string, Obj[]>();
  const roots: Obj[] = [];
  for (const u of units) {
    const parent = str(u.parentId);
    if (parent && inList.has(parent)) children.set(parent, [...(children.get(parent) ?? []), u]);
    else roots.push(u);
  }
  const rows: TeamRow[] = [];
  const walk = (u: Obj, depth: number) => {
    rows.push({ name: String(u.name), head: str(u.head), size: num(u.people), depth: Math.min(depth, 2) });
    for (const c of children.get(String(u.id)) ?? []) walk(c, depth + 1);
  };
  roots.forEach((u) => walk(u, 0));
  const view = kind === "team" ? "teams" : "departments";
  return { kind: "teams", rows, place: { kind: "orgChart", href: `/organization/chart?view=${view}` } };
};

type Figure = { value: number; currency?: string };

/** A measure's figures in one row: one, one per currency for money, or none when it is empty or hidden. */
const figuresOf = (value: unknown): Figure[] => {
  const one = num(value);
  if (one !== null) return [{ value: one }];
  return arr(value).map(obj).flatMap((a) => {
    const amount = num(a.amount);
    const currency = str(a.currency);
    return amount !== null && currency ? [{ value: amount, currency }] : [];
  });
};

const unitOf = (measure: Obj, currency?: string): FigureStyle =>
  currency ? { unit: "money", currency } : measure.percent === true ? { unit: "percent" } : {};

/** Groups a bar chart or a ring names before the rest folds into "Other". */
const NAMED_GROUPS = { bar: 5, donut: 2 } as const;

/** A report as a number, a table or a chart — whichever its shape is, or the chart the model asked for. */
const reportBlock = (runs: ToolRun[], ctx: BlockContext, chart?: "bar" | "line" | "donut"): DataBlock | null => {
  const last = resultsOf(runs, "run_report").at(-1);
  if (!last) return null;
  const r = obj(last.value);
  const columns = arr(r.columns).map(obj);
  const measures = columns.filter((c) => c.kind === "MEASURE");
  const dimensions = columns.filter((c) => c.kind !== "MEASURE");
  const rows = arr(r.rows).map(obj);
  const place: Place = { kind: "report", href: "/reports" };
  const rawOf = (row: Obj, key: unknown): unknown => obj(row.values)[String(key)];
  const asOf = str(r.asOf) ?? (r.timeMode === "RANGE" ? null : ctx.today);

  if (dimensions.length === 0) {
    const source = r.totals ? obj(r.totals) : (rows[0] ?? {});
    const figures = measures
      .flatMap((m) => figuresOf(rawOf(source, m.key)).map((f) => ({ value: f.value, label: str(m.label) ?? "", ...unitOf(m, f.currency) })))
      .slice(0, 3);
    if (figures.length === 0) return null;
    return { kind: "number", figures, asOf, from: str(r.from), to: str(r.to), place };
  }

  const labelOf = (row: Obj) =>
    arr(row.group)
      .map((g) => str(obj(g).label) ?? str(obj(g).value) ?? "")
      .join(" · ");
  const series = r.shape === "SERIES";
  const shape = chart ?? (series ? "line" : null);
  const measure = measures[0];
  const totalRows = num(r.totalRows) ?? rows.length;
  // A chart draws one currency; amounts in several stand side by side in a table instead.
  const currencies = new Set(measure ? rows.flatMap((row) => figuresOf(rawOf(row, measure.key)).map((f) => f.currency)) : []);
  if (shape && measure && currencies.size <= 1) {
    const groups = rows.map((row) => ({ label: labelOf(row), value: figuresOf(rawOf(row, measure.key))[0]?.value ?? null }));
    const drawn = (list: typeof groups) => list.filter((p): p is ChartPoint => p.value !== null);
    if (drawn(groups).length === 0) return null;
    const title = str(measure.label) ?? "";
    const unit = unitOf(measure, [...currencies][0]);
    const additive = measure.additive === true;
    // Periods keep their order, so too many of them make a line rather than the first few bars.
    if (shape === "line" || (series && groups.length > NAMED_GROUPS.bar + 1)) {
      return { kind: "chart", chart: "line", title, points: drawn(groups), ...unit, place };
    }

    const biggest = series ? groups : [...groups].sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
    const folded = (limit: number) => {
      const named = biggest.length > limit + 1 || totalRows > rows.length ? biggest.slice(0, limit) : biggest;
      const rest = biggest.slice(named.length);
      const cut = totalRows > rows.length ? (figuresOf(obj(r.cutSums)[String(measure.key)])[0]?.value ?? null) : 0;
      const known = cut !== null && [...named, ...rest].every((p) => p.value !== null);
      const some = named.length < totalRows;
      return { points: drawn(named), other: additive && known && some ? rest.reduce((sum, p) => sum + (p.value ?? 0), cut) : null, whole: known, some };
    };
    const ring = shape === "donut" && additive ? folded(NAMED_GROUPS.donut) : null;
    // A ring's shares need every part: with one hidden, or a measure that does not add up, bars say what is known.
    const { points, other, some } = ring?.whole ? ring : folded(NAMED_GROUPS.bar);
    return {
      kind: "chart",
      chart: ring?.whole ? "donut" : "bar",
      title,
      points,
      other,
      ...(some && other === null ? { groups: totalRows } : {}),
      ...unit,
      place: { kind: "reports", href: "/reports" },
    };
  }

  const measureCell = (row: Obj, key: unknown): TableCell => {
    const figures = figuresOf(rawOf(row, key));
    if (figures.length === 0) return null;
    return figures[0].currency ? figures.map((f) => ({ currency: f.currency ?? "", amount: f.value })) : figures[0].value;
  };
  const cell = (row: Obj, c: Obj, i: number): TableCell =>
    c.kind === "MEASURE" ? measureCell(row, c.key) : (str(obj(arr(row.group)[i]).label) ?? str(obj(arr(row.group)[i]).value));
  const tableColumns = [...dimensions, ...measures];
  const dimIndex = (c: Obj) => dimensions.indexOf(c);
  return {
    kind: "table",
    columns: tableColumns.map((c) => ({ label: str(c.label) ?? "", numeric: c.kind === "MEASURE", ...(c.percent === true ? { unit: "percent" as const } : {}) })),
    rows: rows.map((row) => tableColumns.map((c) => cell(row, c, dimIndex(c)))),
    totals: r.totals ? tableColumns.map((c) => (c.kind === "MEASURE" ? measureCell(obj(r.totals), c.key) : null)) : null,
    totalRows,
    place,
  };
};

/** The roles this turn has read, by id: a role's page is named from them, never from the model's words. */
const knownRoles = (runs: ToolRun[]): Map<string, string> => {
  const known = new Map<string, string>();
  const add = (role: Obj) => {
    if (str(role.id) && str(role.name)) known.set(String(role.id), String(role.name));
  };
  for (const r of resultsOf(runs, "get_role")) [obj(r.value), ...arr(obj(obj(r.value).roles).items).map(obj)].forEach(add);
  for (const name of ["who_may_access", "get_person_access"] as const) {
    for (const r of resultsOf(runs, name)) arr(obj(r.value).roles).map(obj).forEach(add);
  }
  return known;
};

/** A page whose id the turn has not read opens the list it is in: there is no name to say and no page to trust. */
const pageBlock = (asked: NonNullable<ShowInput["page"]>, runs: ToolRun[], ctx: BlockContext): Extract<DataBlock, { kind: "page" }> | null => {
  const { id } = asked;
  let page = asked.page;
  if (page === "role") {
    const name = id && knownRoles(runs).get(id);
    if (id && name) {
      const view = asked.view === "profileFields" || asked.view === "people" ? asked.view : null;
      return { kind: "page", page, view, name, href: roleHref(id, view === "profileFields" ? "field-access" : (view ?? undefined)) };
    }
    page = "roles";
  }
  if (page === "person") {
    const name = id && (id === ctx.personId ? null : knownPeople(runs).get(id)?.name);
    if (id && name) {
      const documents = asked.view === "documents";
      return { kind: "page", page, view: documents ? "documents" : null, name, href: `${profileHref(id)}${documents ? "/documents" : ""}` };
    }
    page = "people";
  }
  if (page === "setting") {
    const href = asked.setting && SETTINGS.get(asked.setting);
    if (asked.setting && href) {
      const archived = asked.view === "archived";
      if (asked.setting === "rolesAccess") return { kind: "page", page: "roles", view: archived ? "archived" : null, href: archived ? withView(ROLES, "archived") : ROLES };
      const opens = archived && WITH_ARCHIVE.has(asked.setting);
      return { kind: "page", page, view: opens ? "archived" : null, setting: asked.setting, href: opens ? withView(href, "archived") : href };
    }
    page = "settings";
  }
  if (!PAGES.includes(page)) return null;
  const view = asked.view && PAGE_VIEWS[page]?.includes(asked.view) ? asked.view : null;
  const href = pageHref(page, view ?? undefined, ctx);
  return { kind: "page", page, view, href: view === "archived" || view === "trash" ? withView(href, view) : href };
};

/** The settings pages whose list has an archive to open. */
const WITH_ARCHIVE = new Set<SettingKey>([
  "departments", "teams", "legalEntitiesOffices", "jobCatalog", "timeOff", "documentTemplates", "processTemplates",
]);

const withView = (href: string, view: "archived" | "trash"): string => `${href}${href.includes("?") ? "&" : "?"}view=${view}`;

const pageHref = (page: PageKey, view: PageView | undefined, ctx: BlockContext): string => {
  const year = (ctx.today ?? "").slice(0, 4);
  const span = (field: string) =>
    `${PEOPLE}?f=${encodeURIComponent(JSON.stringify([{ field, op: "between", value: `${year}-01-01`, valueTo: `${year}-12-31` }]))}`;
  switch (page) {
    case "people":
      if (view === "joinedThisYear" && year) return span("sys:hire_date");
      if (view === "leftThisYear" && year) return span("sys:termination_date");
      return PEOPLE;
    case "orgChart":
      return view === "byTeam" ? "/organization/chart?view=teams" : view === "byDepartment" ? "/organization/chart?view=departments" : "/organization/chart";
    case "calendar":
      return "/calendar";
    case "myTimeOff":
      return ctx.personId ? `${profileHref(ctx.personId)}/time-off` : PEOPLE;
    case "tasks":
      return "/tasks";
    case "inbox":
      return "/inbox";
    case "reports":
      return "/reports";
    case "documents":
      return "/documents";
    case "agents":
      return "/automations";
    case "hub":
      return "/hub";
    case "handbook":
      return "/hub/handbook";
    case "hubPosts":
      return "/hub/manage/posts";
    case "attendance":
      return "/attendance";
    case "salary":
      return "/salary";
    case "processes":
      return "/processes";
    case "reviews":
      return view === "archived" ? "/reviews/forms" : "/reviews";
    case "forms":
      return "/forms";
    case "roles":
    case "role":
      return view === "compare" ? `${ROLES}?tab=compare` : ROLES;
    case "person":
      return PEOPLE;
    case "settings":
    case "setting":
      return "/settings";
  }
};

/** Views each page can open with; anything else opens the page as it is, never with a view it does not have. */
const PAGE_VIEWS: Partial<Record<PageKey, readonly PageView[]>> = {
  people: ["joinedThisYear", "leftThisYear"],
  orgChart: ["byTeam", "byDepartment"],
  roles: ["compare", "archived"],
  documents: ["trash"],
  handbook: ["trash", "archived"],
  hubPosts: ["trash"],
  forms: ["archived"],
  agents: ["archived"],
  reviews: ["archived"],
};

export const blocksFor = (show: ShowInput, runs: ToolRun[], ctx: BlockContext): DataBlock[] => {
  const out: DataBlock[] = [];
  for (const b of show.blocks ?? []) {
    switch (b.source) {
      case "search_people": {
        const block = peopleFromSearch(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "get_person":
        out.push(...personBlocks(runs, b.ids));
        break;
      case "list_time_off_requests": {
        const block = peopleFromRequests(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "list_whos_out": {
        const block = peopleFromWhosOut(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "list_requests_awaiting_me": {
        const block = waitingBlock(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "get_time_off_balances": {
        const block = balanceBlock(runs, ctx);
        if (block) out.push(block);
        break;
      }
      case "list_public_holidays": {
        const block = datesBlock(runs, ctx, b.ids);
        if (block) out.push(block);
        break;
      }
      case "run_report": {
        const block = reportBlock(runs, ctx, b.chart);
        if (block) out.push(block);
        break;
      }
      case "search_help":
      case "read_help_article": {
        const block = helpBlock(runs, b.ids);
        if (block && !out.some((x) => x.kind === "help")) out.push(block);
        break;
      }
      case "get_scheduled_changes": {
        const block = changesBlock(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "list_my_tasks": {
        const block = tasksBlock(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "list_org_units": {
        const block = teamsBlock(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "list_expiring_documents": {
        const block = expiringBlock(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "list_person_documents": {
        const block = personDocumentsBlock(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "list_scheduled_changes": {
        const block = companyChangesBlock(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "get_team_staffing": {
        const block = staffingBlock(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "list_automation_runs": {
        const block = runsBlock(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "get_role": {
        const block = rolePeopleBlock(runs, b.ids);
        if (block) out.push(block);
        break;
      }
      case "list_person_reviews": {
        const block = reviewsBlock(runs, b.ids);
        if (block) out.push(block);
        break;
      }
    }
  }
  const blocks = out.slice(0, 4);
  const page = show.page && pageBlock(show.page, runs, ctx);
  if (page) blocks.push(page);
  const choices = (show.choices ?? []).map((c) => c.trim()).filter(Boolean).slice(0, 3);
  if (choices.length >= 2) blocks.push({ kind: "choices", choices: choices.map((label) => ({ label, person: show.choicesArePeople === true })) });
  return blocks;
};
