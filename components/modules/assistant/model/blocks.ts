/**
 * The facts of an answer, drawn by the app from what a tool returned — never from the model's words. The server builds
 * them (`api/modules/assistant/answerBlocks.ts`) and the panel draws and words them; dates travel as `yyyy-MM-dd` and
 * every word around them is the catalogue's, so a block reads in the reader's language whatever the model wrote.
 */

import type { FigureUnit } from "@/lib/figureFormat";
import type { Messages } from "@/i18n/messages";

/** Where a block's link button goes, and which words it carries. */
export type PlaceKind =
  | "calendar"
  | "profile"
  | "report"
  | "reports"
  | "myTimeOff"
  | "theirTimeOff"
  | "organization"
  | "inbox"
  | "tasks"
  | "orgChart"
  | "people"
  | "rolePeople";

export type Place = { kind: PlaceKind; href: string; name?: string | null };

/** A short value on the right of a row: a range of days or a word from the data. */
export type RowValue = { kind: "dates"; start: string; end?: string | null } | { kind: "text"; text: string };

export type PeopleRow = {
  id?: string | null;
  name: string;
  avatarUrl?: string | null;
  /** The line under the name: a job title, a policy. */
  line?: string | null;
  /** A policy's colour, for the dot beside `line`. */
  dot?: string | null;
  value?: RowValue | null;
  /** The day someone who left left. */
  leftOn?: string | null;
};

export type PersonStatus = { kind: "left" | "lastDay" | "starts"; date: string };

export type BalanceRow = { name: string; dot?: string | null; until?: string | null; left: number };

export type ChartPoint = { label: string; value: number };

/** What a report's figures are written in; plain numbers say nothing. */
export type FigureStyle = { unit?: FigureUnit; currency?: string };

/** A table's cell; money comes as one amount per currency, never added across them. */
export type TableCell = string | number | null | { currency: string; amount: number }[];

export type HolidayRow = { date: string; endDate?: string | null; name: string; halfDay?: boolean; calendar?: string | null };

export type WaitingRow = {
  requestId: string;
  name: string;
  policy: string;
  dot?: string | null;
  days: number;
  start: string;
  end: string;
};

export type TaskRow = { title: string; about?: string | null; due?: string | null; late?: boolean };

export type TeamRow = { name: string; head?: string | null; size?: number | null; depth: number };

/** A scheduled change as the profile lists it; worded by the profile's own words for it. Never who scheduled it. */
export type ChangeRow = {
  kind: string;
  labelKey: string;
  fieldId: string | null;
  value: string | null;
  subject: string | null;
  effectiveAt: string;
  /** Whose change it is, when the answer is about more than one person. */
  person?: string | null;
};

export type HelpRow = { slug: string; title: string; summary: string };

/** A page "take me there" opens, with the view it is set to. */
export type PageKey = "people" | "orgChart" | "calendar" | "myTimeOff" | "tasks" | "inbox" | "reports" | "documents" | "agents" | "hub" | "handbook" | "hubPosts"
  | "attendance" | "salary" | "processes" | "reviews" | "forms" | "person" | "roles" | "role" | "settings" | "setting";
export type PageView = "byTeam" | "byDepartment" | "joinedThisYear" | "leftThisYear" | "compare" | "profileFields" | "people" | "documents" | "trash" | "archived";
/** A page of Settings, by its key in the settings menu. */
export type SettingKey = keyof Messages["navigation"]["settingsMenu"]["items"];

export type DataBlock =
  /** `of`: the whole result, when the model showed only some of it. */
  | { kind: "people"; rows: PeopleRow[]; total: number; of?: number; hidden: number; place?: Place | null }
  | {
      kind: "person";
      id: string;
      name: string;
      avatarUrl?: string | null;
      job?: string | null;
      status?: PersonStatus | null;
      manager?: string | null;
      team?: string | null;
      email?: string | null;
      /** Some of the profile is withheld from the reader. */
      hidden: boolean;
      place?: Place | null;
    }
  | { kind: "number"; figures: ({ value: number; label: string } & FigureStyle)[]; asOf?: string | null; from?: string | null; to?: string | null; place?: Place | null }
  | { kind: "balance"; rows: BalanceRow[]; pending?: { days: number; policy: string } | null; hidden: number; place?: Place | null }
  | {
      kind: "table";
      columns: { label: string; numeric: boolean; unit?: FigureUnit }[];
      rows: TableCell[][];
      totals?: TableCell[] | null;
      totalRows: number;
      place?: Place | null;
    }
  /** `groups`: how many the report has, when the chart leaves some out with no "Other" to hold them. */
  | ({
      kind: "chart";
      chart: "bar" | "line" | "donut";
      title: string;
      points: ChartPoint[];
      other?: number | null;
      groups?: number;
      place?: Place | null;
    } & FigureStyle)
  | { kind: "dates"; rows: HolidayRow[]; place?: Place | null }
  | { kind: "help"; rows: HelpRow[] }
  | { kind: "changes"; rows: ChangeRow[]; place?: Place | null }
  | { kind: "waiting"; rows: WaitingRow[]; total: number; place?: Place | null }
  | { kind: "tasks"; rows: TaskRow[]; total: number; place?: Place | null }
  | { kind: "teams"; rows: TeamRow[]; place?: Place | null }
  /** `name`: whose page it is, when it is one role's or one person's; `setting`: which page of Settings. */
  | { kind: "page"; page: PageKey; view?: PageView | null; href: string; name?: string; setting?: SettingKey }
  | { kind: "choices"; choices: { label: string; person: boolean }[] };
