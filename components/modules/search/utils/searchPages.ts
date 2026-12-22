import { Settings01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import { type EffectiveAccess } from "@/models/access";
import {
  canSeeSettingsItem,
  settingsGroups,
  type SettingsMenuGroupKey,
  type SettingsMenuItemKey,
} from "@/components/modules/settings/config/settings.config";

/**
 * How the settings pages are named in the reader's language: the menu's own words (`settings` catalogue) and
 * the subtitle that says which area a page is in.
 */
export type SearchPageLabels = {
  label: (key: SettingsMenuItemKey | SettingsMenuGroupKey) => string;
  section: (groupTitle: string) => string;
};

/** A destination in the app, offered by name. */
export type SearchPage = {
  label: string;
  href: string;
  /** The settings area it belongs to, as a subtitle; absent for the app's top-level pages. */
  section?: string;
  /** The icon the page has in the sidebar, so a row is found by its shape before its name is read. */
  icon?: IconSvgElement;
};

/** The sidebar's Settings item: every settings page is reached through it. */
const SETTINGS_ICON = Settings01Icon;

/**
 * Other words a reader types for the same page ("holidays" → Public Holidays). Keyed by href so a
 * label can be renamed without losing them.
 */
const SYNONYMS: Record<string, string[]> = {
  "/dashboard": ["home", "dashboard"],
  "/organization/people": ["people", "directory", "employees", "staff"],
  "/calendar": ["calendar", "who is out", "absences"],
  "/settings/time/public-holidays": ["holidays", "bank holidays"],
  "/settings/time/leave-type": ["leave", "vacation", "time off", "policies", "absence"],
  "/settings/people/roles": ["roles", "permissions", "access"],
  "/settings/people/attributes": ["fields", "attributes", "custom fields"],
  "/settings/general/offices": ["offices", "legal entities", "companies"],
  "/settings/general/job-catalog": ["jobs", "positions", "titles", "levels"],
  "/settings/admin/logs": ["audit", "activity", "journal"],
  "/processes": ["onboarding", "offboarding", "checklists", "templates"],
};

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
): SearchPage[] => {
  const settingsPages = settingsGroups.flatMap((group) =>
    group.items
      .filter((item) => Boolean(item.resources?.length || item.grants?.length) && canSeeSettingsItem(access, item))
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
  return [...appPages, ...settingsPages];
};

/** The pages a term finds — by name or by a synonym, a match at the start first. */
export const matchSearchPages = (pages: SearchPage[], term: string): SearchPage[] => {
  const needle = term.trim().toLowerCase();
  if (!needle) return pages;

  const rank = (page: SearchPage): number => {
    const names = [page.label, ...(SYNONYMS[page.href] ?? [])].map((name) => name.toLowerCase());
    if (names.some((name) => name.startsWith(needle))) return 0;
    if (names.some((name) => name.split(/\s+/).some((word) => word.startsWith(needle)))) return 1;
    if (names.some((name) => name.includes(needle))) return 2;
    return -1;
  };

  return pages
    .map((page) => ({ page, rank: rank(page) }))
    .filter(({ rank }) => rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.page.label.localeCompare(b.page.label))
    .map(({ page }) => page);
};
