import {
  Briefcase01Icon, Building03Icon, CheckListIcon, Clock01Icon, FilterHorizontalIcon, HierarchySquare02Icon,
  Megaphone01Icon, RouteIcon, Settings01Icon, UserGroupIcon, UserIcon, UserMultipleIcon, WorkHistoryIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import type { AccessAction, AccessScope, ResourceCode } from "@/models/access";
import type { Messages } from "@/i18n/messages";

type Words = Messages["roles"];
export type RowId = keyof Words["rows"];
export type LevelId = Exclude<keyof Words["levels"], "none" | "everything">;
export type GroupId = keyof Words["groups"];
export type MuteKind = keyof Words["mute"]["kinds"];

/** Whose records a box is about. */
export const COLUMNS = ["own", "reports", "team", "department", "company", "other"] as const;
export type Column = (typeof COLUMNS)[number];
/** The boxes that say one level each; `other` carries its own conditions per level. */
export type PlainColumn = Exclude<Column, "other">;

export const COLUMN_ICON: Record<Column, IconSvgElement> = {
  own: UserIcon,
  reports: HierarchySquare02Icon,
  team: UserGroupIcon,
  department: Briefcase01Icon,
  company: Building03Icon,
  other: FilterHorizontalIcon,
};

export type Grant = readonly [ResourceCode, AccessAction];
/** `grants`: what this level holds on top of the ones before it. */
export type Level = { id: LevelId; grants: readonly Grant[] };

export type GridRow = {
  id: RowId;
  group: GroupId;
  levels: readonly Level[];
  /** About people, so it has a box per column; the others are for the whole company only. */
  people: boolean;
  /** What the Own box offers where it is not the same; none — the row has no Own box. */
  own?: readonly Level[];
  /** Everyone sees their own without any role saying so. */
  ownForEveryone?: boolean;
  /** The checkbox under the levels: ending somebody's sign-in. */
  blocks?: boolean;
  /** Six checkboxes in place of levels. */
  mute?: boolean;
  /** No role can be given it. */
  ownerOnly?: boolean;
  /** Admin's own: no other role can be given it. */
  adminOnly?: boolean;
};

const level = (id: LevelId, ...grants: Grant[]): Level => ({ id, grants });
const on = (action: AccessAction, ...codes: ResourceCode[]): Grant[] => codes.map((code) => [code, action] as const);

/** See, a middle level with its own word, Manage. */
const three = (middle: LevelId, ...codes: ResourceCode[]): Level[] => [
  level("sees", ...on("VIEW", ...codes)),
  level(middle, ...on("EDIT", ...codes)),
  level("manages", ...on("MANAGE", ...codes)),
];
/** See, and everything else. */
const two = (...codes: ResourceCode[]): Level[] => [
  level("sees", ...on("VIEW", ...codes)),
  level("manages", ...on("EDIT", ...codes), ...on("MANAGE", ...codes)),
];

const people = (id: RowId, group: GroupId, levels: Level[], rest: Partial<GridRow> = {}): GridRow =>
  ({ id, group, levels, people: true, ...rest });
const company = (id: RowId, group: GroupId, levels: Level[], rest: Partial<GridRow> = {}): GridRow =>
  ({ id, group, levels, people: false, ...rest });

const PROFILES = three("changes", "PEOPLE.PROFILE");
const SEES_SALARY = level("sees", ["PEOPLE.SALARY", "VIEW"]);
const SEES_TIMESHEETS = level("sees", ["PEOPLE.ATTENDANCE", "VIEW"]);

export const GRID_ROWS: readonly GridRow[] = [
  people("profiles", "people", PROFILES, { own: PROFILES.slice(0, 2), blocks: true }),
  people("documents", "people", three("changes", "PEOPLE.DOCUMENTS")),
  people("notes", "people", three("writes", "PEOPLE.NOTES"), { own: [] }),
  people("salary", "people", [SEES_SALARY, level("changes", ["PEOPLE.SALARY", "EDIT"])], { own: [SEES_SALARY], ownForEveryone: true }),
  people("timeOff", "time", three("requests", "PEOPLE.TIME_OFF"), { own: [] }),
  people("calendar", "time", [level("sees", ["PEOPLE.CALENDAR", "VIEW"])]),
  // Logging for others is a right of its own; logging one's own time is not.
  people("attendance", "time", [
    SEES_TIMESHEETS,
    level("logs", ["PEOPLE.ATTENDANCE_FOR_OTHERS", "EDIT"]),
    level("manages", ["PEOPLE.ATTENDANCE", "MANAGE"]),
  ], { own: [SEES_TIMESHEETS, level("logs", ["PEOPLE.ATTENDANCE", "EDIT"])] }),
  people("processes", "lifecycle", three("starts", "PEOPLE.LIFECYCLE_PROCESSES")),
  company("templates", "lifecycle", two("PEOPLE.LIFECYCLE_TEMPLATES")),
  company("reviews", "reviews", three("runs", "REVIEWS.CYCLE", "REVIEWS.FORM")),
  people("results", "reviews", [level("sees", ["REVIEWS.RESULT", "VIEW"])], { ownForEveryone: true }),
  company("forms", "forms", three("sends", "FORMS.FORM")),
  people("answers", "forms", [level("sees", ["PEOPLE.FORMS", "VIEW"])], { ownForEveryone: true }),
  company("news", "hub", [level("writes", ["HUB.NEWS", "EDIT"]), level("manages", ["HUB.NEWS", "MANAGE"])]),
  company("handbook", "hub", [level("writes", ["HUB.HANDBOOK", "EDIT"]), level("manages", ["HUB.HANDBOOK", "MANAGE"])]),
  company("departments", "company", two("ORG.DEPARTMENT")),
  company("teams", "company", two("ORG.TEAM")),
  company("offices", "company", two("ORG.OFFICE")),
  company("legalEntities", "company", two("ORG.LEGAL_ENTITY")),
  company("holidays", "company", [
    level("sees", ...on("VIEW", "ORG.PUBLIC_HOLIDAY_CALENDAR")),
    level("manages", ["ORG.PUBLIC_HOLIDAY_CALENDAR", "EDIT"], ["ORG.PUBLIC_HOLIDAY_CALENDAR", "MANAGE"]),
  ]),
  company("jobs", "company", two("JOBS.FAMILY", "JOBS.LEVEL", "JOBS.TITLE")),
  company("reports", "company", three("creates", "REPORTS.REPORT")),
  company("company", "admin", two("SETTINGS.GENERAL")),
  company("fields", "admin", two("PEOPLE.ATTRIBUTES")),
  company("policies", "admin", two("PEOPLE.TIME_OFF_POLICIES")),
  company("roles", "admin", two("ROLES.ROLE")),
  company("docCategories", "admin", [level("manages", ["PEOPLE.DOCUMENT_CATEGORIES", "MANAGE"])]),
  company("docTemplates", "admin", [level("manages", ["PEOPLE.DOCUMENT_TEMPLATES", "MANAGE"])]),
  company("flows", "admin", [level("sees", ["SETTINGS.AUTOMATIONS", "VIEW"]), level("manages", ["SETTINGS.AUTOMATIONS", "MANAGE"])]),
  company("logs", "admin", [level("sees", ["SETTINGS.AUDIT_LOG", "VIEW"])]),
  company("billing", "admin", [level("manages", ["SETTINGS.BILLING", "MANAGE"])], { ownerOnly: true }),
  company("sso", "admin", [level("manages", ["SETTINGS.IDENTITY", "MANAGE"])]),
  company("integrations", "admin", [level("manages", ["SETTINGS.INTEGRATIONS", "MANAGE"])]),
  company("aiClients", "admin", [level("uses", ["ASSISTANT.MCP", "VIEW"])]),
  company("assistant", "admin", [level("uses", ["ASSISTANT.CHAT", "VIEW"])]),
  company("impersonation", "admin", [level("manages", ["SETTINGS.IMPERSONATION", "MANAGE"])], { adminOnly: true }),
  company("mute", "admin", [], { mute: true }),
];

export const MUTE_KINDS: readonly { id: MuteKind; code: ResourceCode }[] = [
  { id: "approvals", code: "NOTIFICATION.APPROVALS" },
  { id: "orgChanges", code: "NOTIFICATION.ORG_CHANGES" },
  { id: "policies", code: "NOTIFICATION.POLICIES" },
  { id: "documents", code: "NOTIFICATION.DOCUMENTS" },
  { id: "news", code: "NOTIFICATION.COMPANY_NEWS" },
];

export const GROUP_ICON: Record<GroupId, IconSvgElement> = {
  people: UserMultipleIcon,
  time: Clock01Icon,
  lifecycle: RouteIcon,
  reviews: WorkHistoryIcon,
  forms: CheckListIcon,
  hub: Megaphone01Icon,
  company: HierarchySquare02Icon,
  admin: Settings01Icon,
};
export const GROUPS = Object.keys(GROUP_ICON) as GroupId[];

/** The columns a row has a box in. */
export const columnsOf = (row: GridRow): readonly Column[] =>
  !row.people ? ["company"] : row.own?.length === 0 ? COLUMNS.slice(1) : COLUMNS;

export const levelsIn = (row: GridRow, column: Column): readonly Level[] => (column === "own" && row.own) || row.levels;

/** What each plain column is stored as: the narrow scope, then the one with everything under it. */
export const COLUMN_SCOPES: Record<PlainColumn, readonly [AccessScope, AccessScope?]> = {
  own: ["SELF"],
  reports: ["DIRECT_REPORTS", "ALL_REPORTS"],
  team: ["MY_TEAM"],
  department: ["MY_DEPARTMENT", "MY_DEPARTMENT_SUBTREE"],
  company: ["COMPANY"],
};
