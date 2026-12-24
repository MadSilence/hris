/**
 * A help article that drifts from the screens is worse than none: the assistant repeats it with confidence. So every
 * article must parse, every link in it must land on an article or a page that exists in `app/`, and the generated
 * index must be what the articles say today.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { formatHelpIndexForPrompt, helpArticle, helpForRoute, helpIndex, searchHelp } from "@/content/help";
import { HELP_ARTICLES } from "@/content/help/generated";

const ROOT = path.resolve(__dirname, "..", "..");
const HELP_DIR = path.join(ROOT, "content", "help");
const SCRIPT = path.join(ROOT, "scripts", "help-index.mjs");

type Built = { slug: string; summary: string; routes: string[]; body: string; file: string };

/** The script runs in its own node: it is an ES module, and jest's transform would rewrite it into something else. */
const regenerate = (): { articles: Built[]; rendered: string; files: string[] } => {
  const program = `
    import { readArticles, renderIndex, articleFiles } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};
    const articles = readArticles();
    process.stdout.write(JSON.stringify({
      articles: articles.map((a) => ({ ...a, file: a.area + "/" + a.slug + ".md" })),
      rendered: renderIndex(articles),
      files: articleFiles().map((f) => f.area + "/" + f.file),
    }));`;
  return JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e", program], { encoding: "utf8" }));
};

type Segment = { kind: "static"; name: string } | { kind: "dynamic" } | { kind: "catchAll"; optional: boolean };

/** Every page of `app/` as URL segments: route groups and parallel slots are not in the URL. */
const appRoutes = (dir = path.join(ROOT, "app"), prefix: Segment[] = []): Segment[][] => {
  const routes: Segment[][] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      if (/^page\.(tsx|ts|jsx|js)$/.test(entry.name)) routes.push(prefix);
      continue;
    }
    const name = entry.name;
    // A private folder is not a route; a slot and an intercepting route render a page that exists elsewhere.
    if (name.startsWith("_") || name.startsWith("@") || name.startsWith("(.")) continue;
    let segment: Segment | null;
    if (/^\(.+\)$/.test(name)) segment = null;
    else if (/^\[\[\.\.\..+\]\]$/.test(name)) segment = { kind: "catchAll", optional: true };
    else if (/^\[\.\.\..+\]$/.test(name)) segment = { kind: "catchAll", optional: false };
    else if (/^\[.+\]$/.test(name)) segment = { kind: "dynamic" };
    else segment = { kind: "static", name };
    routes.push(...appRoutes(path.join(dir, name), segment ? [...prefix, segment] : prefix));
  }
  return routes;
};

const matchesRoute = (route: readonly Segment[], parts: readonly string[]): boolean => {
  if (route.length === 0) return parts.length === 0;
  const [head, ...rest] = route;
  if (head.kind === "catchAll") {
    for (let taken = head.optional ? 0 : 1; taken <= parts.length; taken++)
      if (matchesRoute(rest, parts.slice(taken))) return true;
    return false;
  }
  if (parts.length === 0) return false;
  const [part, ...others] = parts;
  // `*` in an article stands for an id, so only a dynamic segment takes it.
  const fits = head.kind === "dynamic" ? true : part !== "*" && head.name === part;
  return fits && matchesRoute(rest, others);
};

// The app's own catch-all draws "not found", so what only it matches is no page.
const ROUTES = appRoutes().filter((route) => !(route.length === 1 && route[0].kind === "catchAll"));
const pathParts = (href: string) =>
  href
    .split(/[?#]/)[0]
    .split("/")
    .filter((s) => s !== "");
const existsInApp = (href: string) => ROUTES.some((r) => matchesRoute(r, pathParts(href)));

const LINK = /\]\((\/[^)\s]*)\)/g;
const linksIn = (body: string) => [...body.matchAll(LINK)].map((m) => m[1]);
const isHelpLink = (href: string) => href === "/help" || href.startsWith("/help/") || href.startsWith("/help?");

/** `helpSlug="x"`, `helpSlug={"x"}`, `helpSlug: "x"` in the code that renders pages. */
const helpSlugsInCode = (): { file: string; slug: string }[] => {
  const found: { file: string; slug: string }[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(tsx?|jsx?)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
        scanned++;
        const text = fs.readFileSync(full, "utf8");
        for (const m of text.matchAll(/helpSlug\s*(?:=\s*\{?|:\s*)["'`]([^"'`]+)["'`]/g))
          found.push({ file: path.relative(ROOT, full), slug: m[1] });
      }
    }
  };
  let scanned = 0;
  walk(path.join(ROOT, "components"));
  walk(path.join(ROOT, "app"));
  expect(scanned).toBeGreaterThan(100);
  return found;
};

describe("help articles", () => {
  const built = regenerate();
  const slugs = new Set(built.articles.map((a) => a.slug));

  it("all parse, with complete front matter, a unique slug equal to the file name and a short summary", () => {
    // The script refuses a missing key, a wrong slug, a duplicate or a long summary; here it must have read them all.
    expect(built.files.length).toBeGreaterThan(20);
    expect(built.articles.map((a) => a.file).sort()).toEqual([...built.files].sort());
    for (const a of built.articles) {
      expect(a.summary.length).toBeLessThanOrEqual(160);
      expect({ slug: a.slug, sentences: a.summary.split(/[.!?]\s+(?=[A-Z])/).length }).toEqual({ slug: a.slug, sentences: 1 });
    }
  });

  it("have a generated index that is current — run `npm run help:index` after editing an article", () => {
    const onDisk = fs.readFileSync(path.join(HELP_DIR, "generated.ts"), "utf8").replace(/\r\n/g, "\n");
    expect(onDisk).toBe(built.rendered);
  });

  it("link only to articles that exist", () => {
    const dead = built.articles.flatMap((a) =>
      linksIn(a.body)
        .filter(isHelpLink)
        .filter((href) => !slugs.has(href.replace(/^\/help\/?/, "").split(/[?#/]/)[0]))
        .map((href) => `${a.file}: ${href}`),
    );
    expect(dead).toEqual([]);
  });

  it("name only routes and product links that are pages in app/", () => {
    expect(existsInApp("/organization/people/*/time-off")).toBe(true);
    expect(existsInApp("/settings/general/departments")).toBe(true);
    expect(existsInApp("/no-such-page")).toBe(false);
    const missing = built.articles.flatMap((a) => [
      ...a.routes.filter((r) => !existsInApp(r)).map((r) => `${a.file} routes: ${r}`),
      ...linksIn(a.body)
        .filter((href) => !isHelpLink(href))
        .filter((href) => !existsInApp(href))
        .map((href) => `${a.file} link: ${href}`),
    ]);
    expect(missing).toEqual([]);
  });

  it("are the target of every helpSlug in the code", () => {
    const dead = helpSlugsInCode()
      .filter(({ slug }) => !slugs.has(slug))
      .map(({ file, slug }) => `${file}: ${slug}`);
    expect(dead).toEqual([]);
  });
});

describe("the help module", () => {
  it("keeps the index sorted by slug and without bodies, so the cached prompt is stable", () => {
    const index = helpIndex();
    expect(index.map((a) => a.slug)).toEqual([...HELP_ARTICLES.map((a) => a.slug)].sort());
    expect(index.every((a) => !("body" in a))).toBe(true);
    const prompt = formatHelpIndexForPrompt();
    expect(prompt.split("\n")).toHaveLength(index.length);
    expect(prompt).toContain("request-time-off — Request time off: ");
  });

  it("finds an article by its words and its keywords", () => {
    expect(searchHelp("vacation")[0]?.slug).toBe("request-time-off");
    expect(searchHelp("audit log")[0]?.slug).toBe("logs");
    expect(searchHelp("import people from a csv")[0]?.slug).toBe("import-people");
    expect(searchHelp("   ")).toEqual([]);
    expect(searchHelp("time off", 2)).toHaveLength(2);
  });

  it("offers the articles for a page, a dynamic segment matching any id", () => {
    const slugsFor = (p: string) => helpForRoute(p).map((a) => a.slug);
    expect(slugsFor("/organization/people/4b0f7a3e/time-off")).toContain("request-time-off");
    expect(slugsFor("/settings/admin/logs?from=2026-01-01")).toEqual(["logs"]);
    expect(slugsFor("/nowhere")).toEqual([]);
  });

  it("returns an article with its body, or nothing for an unknown slug", () => {
    expect(helpArticle("welcome")?.body.length).toBeGreaterThan(200);
    expect(helpArticle("no-such-article")).toBeUndefined();
  });
});
