/** The Link page window's working copy, for a template or for one process, and its rules. No React. */
import type { LinkPage, LinkPagePerson, LinkPageRole, LinkPageShownPerson, LinkPageWho, ProcessLinkPage, TemplateLinkPage } from "@/models/lifecycle";
import { clockOf } from "@/components/ui/TimePicker/parseTime";

export const MESSAGE_MAX = 300;
const FIRST_TIME = "09:00";

export type PersonLook = { name: string; avatarUrl: string | null };

/** One chip of "Who you'll meet". */
export type WhoChip = {
  key: string;
  who: LinkPageWho;
  /** In a process: the person standing in the role now; null for a role nobody fills, or one just added. */
  shown: LinkPageShownPerson | null;
  /** Which stored line it came from; null for one added in the window. */
  entry: number | null;
};

export type PlanRow = { key: string; time: string; what: string; where: string };

export type LinkPageDraft = {
  welcomeOn: boolean;
  text: string;
  signedBy: LinkPageWho;
  /** In a process: who signs now, until another signer is picked. */
  signer: LinkPageShownPerson | null;
  dayOn: boolean;
  rows: PlanRow[];
  meetOn: boolean;
  chips: WhoChip[];
};

let seq = 0;
const nextKey = () => `k${++seq}`;

export const EMPTY_PAGE: LinkPage = {
  welcome: { on: false, text: null, signedBy: { role: "LINE_MANAGER" } },
  firstDay: { on: false, rows: [] },
  meet: { on: false, people: [] },
};

const rowsOf = (page: LinkPage): PlanRow[] =>
  page.firstDay.rows.map((r) => ({ key: nextKey(), time: r.time ?? "", what: r.what ?? "", where: r.where ?? "" }));

export const chipOf = (who: LinkPageWho): WhoChip => ({ key: nextKey(), who, shown: null, entry: null });

export const draftOfTemplate = ({ page }: Pick<TemplateLinkPage, "page">): LinkPageDraft => ({
  welcomeOn: page.welcome.on,
  text: page.welcome.text ?? "",
  signedBy: page.welcome.signedBy,
  signer: null,
  dayOn: page.firstDay.on,
  rows: rowsOf(page),
  meetOn: page.meet.on,
  chips: page.meet.people.map((who, entry) => ({ ...chipOf(who), entry })),
});

/** A process reads with real people: teammates are several chips of one line; a role nobody fills keeps its own name. */
export const draftOfProcess = ({ page, text, signedBy, people }: ProcessLinkPage): LinkPageDraft => ({
  ...draftOfTemplate({ page }),
  text: text ?? page.welcome.text ?? "",
  signer: signedBy,
  chips: page.meet.people.flatMap((who, entry) => {
    const shown = people.filter((p) => p.entry === entry);
    return shown.length ? shown.map((p) => ({ ...chipOf(who), entry, shown: p })) : [{ ...chipOf(who), entry }];
  }),
});

export const addRow = (rows: PlanRow[]): PlanRow[] => [...rows, { key: nextKey(), time: rows.length ? "" : FIRST_TIME, what: "", where: "" }];

/** Switched on for the first time, the plan starts with one line and the people with the roles everybody has. */
export const withDay = (d: LinkPageDraft, on: boolean): LinkPageDraft => ({ ...d, dayOn: on, rows: on && d.rows.length === 0 ? addRow([]) : d.rows });
const FIRST_ROLES: LinkPageRole[] = ["LINE_MANAGER", "MENTOR", "TEAM_LEAD", "TEAMMATES"];
export const withMeet = (d: LinkPageDraft, on: boolean): LinkPageDraft => ({
  ...d,
  meetOn: on,
  chips: on && d.chips.length === 0 ? FIRST_ROLES.map((role) => chipOf({ role })) : d.chips,
});

export type RowProblem = "time" | "what";
export type LinkPageProblems = { message: "empty" | "long" | null; rows: Record<string, RowProblem>; plan: boolean; people: boolean };

export const problemsOf = (d: LinkPageDraft, length: number): LinkPageProblems => ({
  message: !d.welcomeOn ? null : d.text.trim() === "" ? "empty" : length > MESSAGE_MAX ? "long" : null,
  rows: d.dayOn
    ? Object.fromEntries(
        d.rows.flatMap((r): [string, RowProblem][] => (r.what.trim() === "" ? [[r.key, "what"]] : clockOf(r.time) === null ? [[r.key, "time"]] : [])),
      )
    : {},
  plan: d.dayOn && d.rows.length === 0,
  people: d.meetOn && d.chips.length === 0,
});

export const anyProblem = (p: LinkPageProblems): boolean => p.message !== null || p.plan || p.people || Object.keys(p.rows).length > 0;

/** A line of several people that lost some of them becomes the people who are left. */
const peopleOf = (d: LinkPageDraft, first: LinkPageDraft): LinkPageWho[] =>
  d.chips.flatMap((chip, i) => {
    if (chip.entry === null) return [chip.who];
    const same = (c: WhoChip) => c.entry === chip.entry;
    if (d.chips.filter(same).length < first.chips.filter(same).length && chip.shown) return [{ role: "PERSON" as const, userId: chip.shown.id }];
    return d.chips.findIndex(same) === i ? [chip.who] : [];
  });

/**
 * What is stored. A process's message reads with its fields filled in; left as it was, it goes back as written, so it
 * still follows the profile.
 */
export const pageOf = (d: LinkPageDraft, first: LinkPageDraft, stored: LinkPage): LinkPage => ({
  welcome: { on: d.welcomeOn, text: d.text === first.text ? stored.welcome.text : d.text.trim() || null, signedBy: d.signedBy },
  firstDay: {
    on: d.dayOn,
    rows: d.rows
      .filter((r) => r.what.trim() !== "" && clockOf(r.time) !== null)
      .map((r) => ({ time: r.time, what: r.what.trim(), where: r.where.trim() || null })),
  },
  meet: { on: d.meetOn, people: peopleOf(d, first) },
});

const said = (d: LinkPageDraft) =>
  JSON.stringify([d.welcomeOn, d.text, d.signedBy, d.dayOn, d.rows.map((r) => [r.time, r.what, r.where]), d.meetOn, d.chips.map((c) => [c.who, c.entry, c.shown?.id])]);
export const sameLinkPageDraft = (a: LinkPageDraft, b: LinkPageDraft): boolean => said(a) === said(b);

/** Everybody the page names, for the pages that show it before it is read again. */
export const namedPeople = (page: LinkPage, known: Record<string, PersonLook>): LinkPagePerson[] =>
  [page.welcome.signedBy, ...page.meet.people].flatMap((w) => (w.userId && known[w.userId] ? [{ id: w.userId, ...known[w.userId] }] : []));
