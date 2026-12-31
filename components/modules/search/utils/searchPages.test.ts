import { Home01Icon, Settings01Icon } from "@hugeicons/core-free-icons";
import type { EffectiveAccess } from "@/models/access";
import en from "@/messages/en/search.json";
import { PAGE_WORDS, type PageWordsKey } from "@/lib/pageWords";
import { buildSearchPages, matchSearchPages } from "./searchPages";

const labels = { label: (key: string) => key, section: (groupTitle: string) => groupTitle, words: (key: PageWordsKey) => en.pages.words[key] };

const owner: EffectiveAccess = {
  systemOwner: true, admin: true,
  permissions: {},
  fields: {},
  moduleSummary: {},
  accessHash: "h",
};

/** "Go to" rows carry the icon their page has in the sidebar, so the list is scanned by shape. */
describe("buildSearchPages icons", () => {
  it("keeps an app page's own sidebar icon", () => {
    const pages = buildSearchPages([{ label: "Home", href: "/dashboard", icon: Home01Icon }], null, labels);
    expect(pages[0].icon).toBe(Home01Icon);
  });

  it("gives every settings page the Settings item's icon", () => {
    const settings = buildSearchPages([], owner, labels);
    expect(settings.length).toBeGreaterThan(0);
    expect(settings.every((page) => page.icon === Settings01Icon)).toBe(true);
  });
});

describe("a page's other words", () => {
  const pages = buildSearchPages([{ label: "Organization", href: "/organization/people" }], owner, labels);

  it("find it, whole or by any word's beginning", () => {
    expect(matchSearchPages(pages, "staff").map((page) => page.href)).toEqual(["/organization/people"]);
    expect(matchSearchPages(pages, "bank hol").map((page) => page.href)).toEqual(["/settings/time/public-holidays"]);
  });

  it("belong to pages that exist", () => {
    const own = ["/dashboard", "/organization/people", "/calendar", "/processes"];
    const settings = buildSearchPages([], owner, labels).map((page) => page.href);
    expect(Object.keys(PAGE_WORDS).filter((href) => ![...own, ...settings].includes(href))).toEqual([]);
  });
});
