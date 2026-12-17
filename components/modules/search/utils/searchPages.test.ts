import { Home01Icon, Settings01Icon } from "@hugeicons/core-free-icons";
import type { EffectiveAccess } from "@/models/access";
import { buildSearchPages } from "./searchPages";

const labels = { label: (key: string) => key, section: (groupTitle: string) => groupTitle };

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
