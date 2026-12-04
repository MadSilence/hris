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
 * The People table's grid (the package of 2026-12-01, P15): **40 · minmax(220, 1.5fr) · 180 · 140 · 130 ·
 * minmax(160, 1fr) · 220** for checkbox · Name · Job title · Department · Team · Manager · Status. Job title, Department
 * and Team are a tight group; Name and Manager take the free width. A column the board does not draw keeps the width it
 * had (the designers' round 2, PE2): Email 240, a date 110, Two-step 140; every other column — an attribute, a
 * reference — shares the free width like Manager.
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

const sysKey = (id: string): string | null => (id.startsWith("sys:") ? id.slice(4) : null);

export function columnTrack(id: string): Track {
  const key = sysKey(id);
  return (key && SYSTEM_TRACKS[key]) || OTHER_TRACK;
}

/** The grid's columns for these visible columns, the checkbox first. */
export function gridTemplate(ids: string[]): string {
  return [CHECK_TRACK.css, ...ids.map((id) => columnTrack(id).css)].join(" ");
}

/** The least width of the columns — under it the table scrolls sideways with the checkbox and Name held (QA23). */
export function gridMinWidth(ids: string[]): number {
  return CHECK_TRACK.min + ids.reduce((sum, id) => sum + columnTrack(id).min, 0);
}

/**
 * The 14 px icon before a column title (P16): Name `user`, Job title `briefcase-01`, Department `building-03`, Team
 * `user-group`, Manager `user`, Status `activity-01` as drawn; the rest by their kind.
 */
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
