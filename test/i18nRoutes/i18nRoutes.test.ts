import fs from "fs";
import path from "path";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const scan = require("./scan.js") as {
  routeNamespaces: () => { root: string[]; areas: Record<string, string[]> };
  render: (r: { root: string[]; areas: Record<string, string[]> }) => string;
};

const ROOT = path.resolve(__dirname, "../..");

/**
 * The browser gets only the namespaces its page can read (HARDENING_PLAN 5.6). If a component starts reading a
 * namespace its area is not given, `t()` there would show raw keys — this fails first.
 */
describe("message namespaces by area", () => {
  const computed = scan.routeNamespaces();

  it("i18n/routeNamespaces.ts is what the imports say — run `node test/i18nRoutes/scan.js` after a change", () => {
    const written = fs.readFileSync(path.join(ROOT, "i18n", "routeNamespaces.ts"), "utf8").replace(/\r\n/g, "\n");
    expect(written).toBe(scan.render(computed));
  });

  it("every area that adds namespaces is wrapped in its AreaMessages, under its own name", () => {
    const missing = Object.entries(computed.areas)
      .filter(([, namespaces]) => namespaces.length > 0)
      .filter(([area]) => {
        const layout = path.join(ROOT, "app", area, "layout.tsx");
        return !fs.existsSync(layout) || !fs.readFileSync(layout, "utf8").includes(`<AreaMessages area="${area}">`);
      })
      .map(([area]) => area);
    expect(missing).toEqual([]);
  });

  it("the shells read errors and common — the plain functions take them from the browser's catalogue", () => {
    expect(computed.root).toEqual(expect.arrayContaining(["errors", "common"]));
  });
});
