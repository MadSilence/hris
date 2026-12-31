import fs from "fs";
import path from "path";
import { cn } from "./cn";

/*
 * tailwind-merge tells a type size from a colour only by the names `lib/cn.ts` lists; a size declared in
 * `styles/globals.css` and missing there is silently dropped beside a colour. This proves every declared size survives.
 */
const sizes = (): string[] => {
  const css = fs.readFileSync(path.resolve(__dirname, "../styles/globals.css"), "utf8");
  const names = new Set<string>();
  for (const match of css.matchAll(/^\s*--text-([a-z0-9-]+):/gm)) {
    const name = match[1];
    // `--text-x--line-height` and friends are a size's parts; `--text-primary`-like roles are colours, not here.
    if (!name.includes("--")) names.add(name);
  }
  return [...names];
};

describe("cn keeps every type size beside a colour", () => {
  const all = sizes();

  it("reads the sizes from the stylesheet", () => {
    expect(all).toEqual(expect.arrayContaining(["body", "home-greeting", "widget-title"]));
  });

  it.each(all)("text-%s", (name) => {
    expect(cn(`text-${name}`, "text-primary")).toBe(`text-${name} text-primary`);
  });
});

/** The names the theme block turns into classes of one kind. */
const themeNames = (kind: "radius" | "shadow"): string[] => {
  const css = fs.readFileSync(path.resolve(__dirname, "../styles/globals.css"), "utf8");
  const start = css.indexOf("@theme inline reference");
  const theme = css.slice(start, css.indexOf("\n}", start));
  return [...theme.matchAll(new RegExp(`^\\s*--${kind}-([a-z0-9-]+):`, "gm"))].map(([, name]) => name);
};

describe("a later radius or shadow replaces an earlier one", () => {
  it("reads the names from the stylesheet", () => {
    expect(themeNames("radius")).toEqual(expect.arrayContaining(["card", "record-band"]));
    expect(themeNames("shadow")).toEqual(expect.arrayContaining(["popover", "selection"]));
  });

  it.each(themeNames("radius"))("rounded-%s", (name) => {
    const other = name === "card" ? "tag" : "card";
    expect(cn(`rounded-${name}`, `rounded-${other}`)).toBe(`rounded-${other}`);
    expect(cn(`rounded-${other}`, `rounded-${name}`)).toBe(`rounded-${name}`);
  });

  it.each(themeNames("shadow"))("shadow-%s", (name) => {
    const other = name === "card" ? "raised" : "card";
    expect(cn(`shadow-${name}`, `shadow-${other}`)).toBe(`shadow-${other}`);
    expect(cn(`shadow-${other}`, `shadow-${name}`)).toBe(`shadow-${name}`);
  });
});
