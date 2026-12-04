import fs from "fs";
import path from "path";

/*
 * The People and Salary tables' layout (`.people-grid` in `styles/globals.css`), which jsdom cannot lay out. Each rule
 * here was found on a walk in a real browser.
 */

const css = fs.readFileSync(path.resolve(__dirname, "..", "styles/globals.css"), "utf8");

const declarations = (selector: string): string => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\>]/g, "\\$&");
  const match = new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`).exec(css);
  return match?.[1] ?? "";
};

describe(".people-grid", () => {
  // Walk 2026-12-02: the body shrank to the window's height inside the scrolling column, and the sticky column titles
  // scrolled away after one screen.
  it("lets the body under the titles keep its content's height, so the titles stay on top", () => {
    expect(declarations(".people-grid > *")).toMatch(/flex:\s*none/);
  });

  // Walk 2026-12-02: the titles' 40 shrank to their text, 18.
  it("keeps the column titles 40 high and sticky", () => {
    const head = declarations('.people-grid [data-grid-row="head"]');
    expect(head).toMatch(/position:\s*sticky/);
    expect(head).toMatch(/flex:\s*none/);
    expect(head).toMatch(/height:\s*40px/);
  });
});
