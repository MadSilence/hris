import type { IconSvgElement } from "@hugeicons/react";
import {
  Activity01Icon,
  Briefcase01Icon,
  Building03Icon,
  Calendar03Icon,
  Location01Icon,
  Mail01Icon,
  TextIcon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { fittedTrack, type FittedTrack } from "@/components/ui/FittedColumns";

/**
 * The People table's grid: checkbox · Name · Job title · Department · Team · Manager · Status, then what the reader
 * adds, each column fitted to its content (`FittedColumns`); past the least widths the table scrolls sideways with
 * Name held.
 */
type Track = FittedTrack;

export const CHECK_TRACK: Track = { css: "40px", min: 40 };

const CAP: Record<string, number> = {
  first_name: 320,
  job: 240,
  department: 240,
  team: 240,
  manager: 240,
  status: 140,
};
const OTHER_CAP = 200;

/** The narrowest each column pulls in to — beside noddo's panel at 1710 the standard set fits without scrolling. */
const LEAST: Record<string, number> = {
  first_name: 196,
  job: 150,
  team: 100,
  office: 100,
  manager: 128,
  hire_date: 104,
  status: 90,
};
const OTHER_LEAST = 100;

/** Before anything is measured (the skeleton, the first paint): a likely width, so the grid barely moves after. */
const GUESS: Record<string, number> = {
  first_name: 260,
  job: 180,
  department: 140,
  team: 130,
  manager: 180,
  status: 120,
  email: 200,
  pronouns: 120,
  gender: 120,
};
const DATE_GUESS = 110;
const OTHER_GUESS = 160;

const sysKey = (id: string): string | null => (id.startsWith("sys:") ? id.slice(4) : null);

/** The widest a column grows to fit its content. */
export const columnCap = (id: string): number => {
  const key = sysKey(id);
  return (key && CAP[key]) || OTHER_CAP;
};

/** The track of one column; `natural` is its measured content width, padding included. */
export function columnTrack(id: string, natural?: number): Track {
  const key = sysKey(id);
  const least = (key && LEAST[key]) || OTHER_LEAST;
  const guess = (key && (GUESS[key] ?? (DATE_KEYS.has(key) ? DATE_GUESS : undefined))) || OTHER_GUESS;
  return fittedTrack({ cap: columnCap(id), least, guess }, natural);
}

/** The grid's columns for these visible columns, the checkbox first; `widths` are the measured ones by column id. */
export function gridTemplate(ids: string[], widths?: ReadonlyMap<string, number>): string {
  return [CHECK_TRACK.css, ...ids.map((id) => columnTrack(id, widths?.get(id)).css)].join(" ");
}

/** The least width of the columns — under it the table scrolls sideways with the checkbox and Name held. */
export function gridMinWidth(ids: string[]): number {
  return CHECK_TRACK.min + ids.reduce((sum, id) => sum + columnTrack(id).min, 0);
}

/** The icon before a column title: the system columns as drawn; the rest by their kind. */
const SYSTEM_ICONS: Record<string, IconSvgElement> = {
  first_name: UserIcon,
  job: Briefcase01Icon,
  level: Briefcase01Icon,
  department: Building03Icon,
  team: UserGroupIcon,
  manager: UserIcon,
  status: Activity01Icon,
  email: Mail01Icon,
  office: Location01Icon,
};

const DATE_KEYS = new Set(["created_at", "updated_at", "hire_date", "probation_end", "contract_end", "termination_date", "date_of_birth"]);

export function columnIcon(id: string): IconSvgElement {
  const key = sysKey(id);
  if (key && SYSTEM_ICONS[key]) return SYSTEM_ICONS[key];
  if (key && DATE_KEYS.has(key)) return Calendar03Icon;
  return TextIcon;
}
