import { Settings01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import { type EffectiveAccess } from "@/models/access";
import {
  canSeeSettingsItem,
  settingsGroups,
  type SettingsMenuGroupKey,
  type SettingsMenuItemKey,
} from "@/components/modules/settings/config/settings.config";
import { compareNames } from "@/lib/compareNames";

/**
 * How the settings pages are named in the reader's language: the menu's own words (`settings` catalogue) and
 * the subtitle that says which area a page is in.
 */
export type SearchPageLabels = {
  label: (key: SettingsMenuItemKey | SettingsMenuGroupKey) => string;
  section: (groupTitle: string) => string;
  /** The page's other words, separated by commas. */
  words: (key: PageWordsKey) => string;
};

/** A destination in the app, offered by name. */
export type SearchPage = {
  label: string;
  href: string;
  /** The settings area it belongs to, as a subtitle; absent for the app's top-level pages. */
  section?: string;
  /** The icon the page has in the sidebar, so a row is found by its shape before its name is read. */
  icon?: IconSvgElement;
  /** Other words it is found by. */
  words?: string[];
};

/** The sidebar's Settings item: every settings page is reached through it. */
const SETTINGS_ICON = Settings01Icon;

/** Pages a reader also finds by other words ("holidays" finds Public holidays): each names its words in the catalogue. */
export const PAGE_WORDS = {
  "/dashboard": "home",
  "/organization/people": "people",
  "/calendar": "calendar",
  "/settings/time/public-holidays": "publicHolidays",
  "/settings/time/leave-type": "leave",
  "/settings/people/roles": "roles",
  "/settings/people/attributes": "fields",
  "/settings/general/offices": "offices",
  "/settings/general/job-catalog": "jobCatalog",
  "/settings/admin/logs": "logs",
  "/processes": "processes",
} as const;

export type PageWordsKey = (typeof PAGE_WORDS)[keyof typeof PAGE_WORDS];

/**
 * The pages index: the app's own destinations, as the sidebar already offers them to this reader,
 * plus every settings page whose resources the reader holds. **UX only** — `canAccess` decides what is
 * offered, and the destination refuses a reader on its own as it always has.
 * It never decides which entities are searched.
 */
export const buildSearchPages = (
  appPages: SearchPage[],
  access: EffectiveAccess | null | undefined,
  labels: SearchPageLabels,
  attendanceOn = true,
): SearchPage[] => {
  const settingsPages = settingsGroups.flatMap((group) =>
    group.items
      .filter((item) => Boolean(item.resources?.length || item.grants?.length) && canSeeSettingsItem(access, item, attendanceOn))
      .flatMap((item) =>
        item.href
          ? [{
              label: labels.label(item.labelKey),
              href: item.href,
              section: labels.section(labels.label(group.titleKey)),
              icon: SETTINGS_ICON,
            }]
          : [],
      ),
  );
  return [...appPages, ...settingsPages].map((page) => {
    const key = PAGE_WORDS[page.href as keyof typeof PAGE_WORDS];
    return key ? { ...page, words: labels.words(key).split(",").map((word) => word.trim()).filter(Boolean) } : page;
  });
};

/** The pages a term finds — by name or by one of its other words, a match at the start first. */
export const matchSearchPages = (pages: SearchPage[], term: string): SearchPage[] => {
  const needle = term.trim().toLowerCase();
  if (!needle) return pages;

  const rank = (page: SearchPage): number => {
    const names = [page.label, ...(page.words ?? [])].map((name) => name.toLowerCase());
    if (names.some((name) => name.startsWith(needle))) return 0;
    if (names.some((name) => name.split(/\s+/).some((word) => word.startsWith(needle)))) return 1;
    if (names.some((name) => name.includes(needle))) return 2;
    return -1;
  };

  return pages
    .map((page) => ({ page, rank: rank(page) }))
    .filter(({ rank }) => rank >= 0)
    .sort((a, b) => a.rank - b.rank || compareNames(a.page.label, b.page.label))
    .map(({ page }) => page);
};
