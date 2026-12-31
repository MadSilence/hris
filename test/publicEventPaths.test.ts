import { readFileSync, readdirSync } from "fs";
import { join } from "path";

/** The pages under app/(app), as routes: a group in parentheses is no part of one, a parallel slot no page of its own. */
const routes = (dir: string, path = ""): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isFile()) return entry.name === "page.tsx" ? [path || "/"] : [];
    if (!entry.isDirectory() || entry.name.startsWith("@")) return [];
    return routes(join(dir, entry.name), /^\(.*\)$/.test(entry.name) ? path : `${path}/${entry.name}`);
  });

const shape = (path: string) => path.replace(/\{\w+\}|\[\w+\]/g, "*");

/** The server puts these addresses into the events other systems receive; the list is held to its catalogue there. */
const sent = readFileSync(join(__dirname, "fixtures/publicEventPaths.txt"), "utf8").split(/\r?\n/).filter(Boolean);

describe("the links a public event carries", () => {
  const pages = new Set(routes(join(__dirname, "../app/(app)")).map(shape));

  it.each(sent)("%s is a page", (path) => {
    expect(pages).toContain(shape(path));
  });
});
