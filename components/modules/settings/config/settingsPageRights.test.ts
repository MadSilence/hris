import fs from "fs";
import path from "path";
import ts from "typescript";
import { settingsGroups, type SettingsMenuEntry } from "./settings.config";

const APP = path.join(process.cwd(), "app/(app)");

/** The page file behind an address, looked for through the route groups Next leaves out of it. */
const pageOf = (href: string): string | null => {
  const walk = (dir: string, parts: string[]): string | null => {
    if (parts.length === 0) {
      const page = path.join(dir, "page.tsx");
      if (fs.existsSync(page)) return page;
    }
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const found = entry.name.startsWith("(")
        ? walk(path.join(dir, entry.name), parts)
        : entry.name === parts[0] && walk(path.join(dir, entry.name), parts.slice(1));
      if (found) return found;
    }
    return null;
  };
  return walk(APP, href.split("?")[0].split("/").filter(Boolean));
};

/** What the page's `PageGate` asks, as `RESOURCE:ACTION`. */
const askedBy = (file: string): string[] => {
  const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const rights: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) && node.tagName.getText() === "PageGate") {
      const text = node.attributes.getText();
      for (const [, resource, action] of text.matchAll(/resource(?:=|: )"([^"]+)"[\s,]*action(?:=|: )"([^"]+)"/g)) {
        rights.push(`${resource}:${action}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return rights.sort();
};

const offeredFor = (item: SettingsMenuEntry): string[] =>
  (item.grants?.flat().map((grant) => `${grant.resource}:${grant.action}`) ?? item.resources?.map((resource) => `${resource}:VIEW`) ?? []).sort();

/** Pages that ask in another way, each with how. */
const ASKS_OTHERWISE: Record<string, string> = {
  "/settings/general/import": "the server refuses each kind of import and export by its own right, and the page shows the refusal",
  "/settings/general/offices": "opens the legal entities for whoever may read only those",
  "/hub/manage/settings": "HubManageGate, by the name of the right",
  "/hub/manage/pages?mustRead=1": "HubManageGate, by the name of the right",
  "/processes?tab=templates": "the page has a tab for processes too",
};

/** An entry offered to somebody its page then refuses, or a page open to people who are never offered it. */
describe("a settings menu entry and its page", () => {
  const items = settingsGroups.flatMap((group) => group.items).filter((item) => item.href);

  it.each(items.map((item) => [item.href!, item] as const))("%s asks one and the same right", (href, item) => {
    const page = pageOf(href);
    expect(page).not.toBeNull();
    const asked = askedBy(page!);
    if (ASKS_OTHERWISE[href]) {
      expect(asked).not.toEqual(offeredFor(item)); // agrees again: take it off the list
      return;
    }
    expect(asked).toEqual(offeredFor(item));
  });
});
