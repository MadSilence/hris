/**
 * Next 16 prunes a page that cannot fill every parallel slot above it (404, with everything green); this runs Next's
 * own `normalizeCatchAllRoutes` over `app/`. It reads Next internals by path: after an upgrade repoint it, do not
 * delete it.
 */
import fs from "node:fs";
import path from "node:path";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { normalizeCatchAllRoutes } = require("next/dist/server/lib/router-utils/normalize-catchall-routes");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { normalizeAppPath } = require("next/dist/shared/lib/router/utils/app-paths");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { findMissingCanonicalInterceptionRoutes } = require("next/dist/shared/lib/router/utils/interception-routes");

const APP_DIR = path.join(__dirname, "..", "app");
const PAGE_FILE = /^(page|default)\.(tsx|ts|jsx|js)$/;

/** Every `page` and `default` file of `app/`, as Next names them: `/(app)/@modal/default`. */
function routeFiles(dir: string, prefix = ""): { pages: string[]; defaults: string[] } {
  const pages: string[] = [];
  const defaults: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name.startsWith("_")) continue; // a private folder is not a route
      const nested = routeFiles(path.join(dir, entry.name), `${prefix}/${entry.name}`);
      pages.push(...nested.pages);
      defaults.push(...nested.defaults);
    } else {
      const match = PAGE_FILE.exec(entry.name);
      if (match) (match[1] === "page" ? pages : defaults).push(`${prefix}/${match[1]}`);
    }
  }
  return { pages, defaults };
}

function check() {
  const { pages, defaults } = routeFiles(APP_DIR);
  const appPaths: Record<string, string[]> = {};
  for (const page of pages) (appPaths[normalizeAppPath(page)] ??= []).push(page);
  const canonical = findMissingCanonicalInterceptionRoutes(JSON.parse(JSON.stringify(appPaths)));
  const { unmatchedAppPages, incompatibleParallelRouteSlots } = normalizeCatchAllRoutes(appPaths, undefined, {
    strictRouteMatching: true,
    defaultAppPaths: defaults,
  });
  return { pages, routes: appPaths, unmatchedAppPages, incompatibleParallelRouteSlots, canonical };
}

describe("strict route matching (Next 16, no looseRouteMatching)", () => {
  const result = check();

  it("reads the app's pages", () => {
    // A guard on the walker itself: if it found nothing, every assertion below would pass on nothing.
    expect(result.pages).toEqual(expect.arrayContaining(["/(root-auth)/login/page", "/(app)/tasks/page"]));
  });

  it("leaves no page without a complete route", () => {
    expect(result.unmatchedAppPages).toEqual([]);
  });

  it("has no layout whose slots a route cannot fill", () => {
    expect(result.incompatibleParallelRouteSlots).toEqual([]);
  });

  it("has a page behind every intercepted address", () => {
    expect(result.canonical).toEqual([]);
  });

  it.each(["/login", "/welcome", "/sign/[token]", "/joining", "/company-login", "/signup", "/403", "/"])(
    "keeps %s, a page outside (app)",
    (route) => {
      expect(result.routes[route]?.length ?? 0).toBeGreaterThan(0);
    },
  );

  it("draws nothing in the modal slot on a soft move inside the app", () => {
    // Every app address needs a `@modal` page, so navigating closes a post instead of leaving the slot in its default.
    // A new section without its `@modal` pair (EmptySlot.tsx says how) is named here.
    const appRoutes = Object.entries(result.routes).filter(([, paths]) =>
      paths.some((p) => p.startsWith("/(app)/") && !p.startsWith("/(app)/@modal/")),
    );
    expect(appRoutes.length).toBeGreaterThan(20);
    const withoutSlot = appRoutes
      .filter(([, paths]) => !paths.some((p) => p.startsWith("/(app)/@modal/")))
      .map(([route]) => route)
      .filter((route) => route !== "/[...rest]"); // an unknown address: a slot page here would reach outside the app
    expect(withoutSlot).toEqual([]);
  });

  it("keeps the slot inside the app", () => {
    // The failure: a slot page reaching addresses outside `(app)` (the root catch-all).
    const leaked = Object.entries(result.routes)
      .filter(([, paths]) => paths.some((p) => p.startsWith("/(app)/@modal/")))
      .filter(([, paths]) => !paths.some((p) => p.startsWith("/(app)/") && !p.startsWith("/(app)/@modal/")))
      .map(([route]) => route)
      .filter((route) => !route.startsWith("/(...)")); // the intercepted post: a partial update, its own matching
    expect(leaked).toEqual([]);
  });
});
