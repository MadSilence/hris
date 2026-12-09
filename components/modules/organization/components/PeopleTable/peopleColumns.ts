import type { IconSvgElement } from "@hugeicons/react";
import {
  Activity01Icon,
  Briefcase01Icon,
  Building03Icon,
  Calendar03Icon,
  Location01Icon,
  Mail01Icon,
  SquareLock02Icon,
  TextIcon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";

/**
 * The People table's grid: checkbox · Name · Job title · Department · Team · Manager · Status. Job title, Department
 * and Team are a tight group; Name and Manager take the free width. Email, a date and Two-step have fixed widths; every
 * other column — an attribute, a reference — shares the free width like Manager.
 */
type Track = { css: string; min: number };

const fixed = (px: number): Track => ({ css: `${px}px`, min: px });
const free = (min: number, fr: number): Track => ({ css: `minmax(${min}px,${fr}fr)`, min });

export const CHECK_TRACK = fixed(40);

const SYSTEM_TRACKS: Record<string, Track> = {
  first_name: free(220, 1.5),
  job: fixed(180),
  department: fixed(140),
  team: fixed(130),
  manager: free(160, 1),
  status: fixed(220),
  email: fixed(240),
  created_at: fixed(110),
  updated_at: fixed(110),
  hire_date: fixed(110),
  probation_end: fixed(110),
  termination_date: fixed(110),
  date_of_birth: fixed(110),
  pronouns: fixed(120),
  two_step: fixed(140),
};

const OTHER_TRACK = free(160, 1);

/**
 * With noddo's panel beside the page every column may pull in to these widths and they share what is left evenly;
 * past them the table scrolls sideways as it does anyway. A column not named here gives up a fifth of its width.
 */
const COMPACT_MIN: Record<string, number> = {
  first_name: 196,
  job: 150,
  department: 100,
  team: 100,
  manager: 128,
  hire_date: 104,
  status: 90,
};

const compactTrack = (key: string | null, track: Track): Track => {
  const min = (key && COMPACT_MIN[key]) || Math.round(track.min * 0.8);
  return free(min, key === "first_name" ? 1.5 : 1);
};

const sysKey = (id: string): string | null => (id.startsWith("sys:") ? id.slice(4) : null);

export function columnTrack(id: string, compact = false): Track {
  const key = sysKey(id);
  const track = (key && SYSTEM_TRACKS[key]) || OTHER_TRACK;
  return compact ? compactTrack(key, track) : track;
}

/** The grid's columns for these visible columns, the checkbox first. */
export function gridTemplate(ids: string[], compact = false): string {
  return [CHECK_TRACK.css, ...ids.map((id) => columnTrack(id, compact).css)].join(" ");
}

/** The least width of the columns — under it the table scrolls sideways with the checkbox and Name held. */
export function gridMinWidth(ids: string[], compact = false): number {
  return CHECK_TRACK.min + ids.reduce((sum, id) => sum + columnTrack(id, compact).min, 0);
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
  two_step: SquareLock02Icon,
};

const DATE_KEYS = new Set(["created_at", "updated_at", "hire_date", "probation_end", "termination_date", "date_of_birth"]);

export function columnIcon(id: string): IconSvgElement {
  const key = sysKey(id);
  if (key && SYSTEM_ICONS[key]) return SYSTEM_ICONS[key];
  if (key && DATE_KEYS.has(key)) return Calendar03Icon;
  return TextIcon;
}
