import fs from "fs";
import path from "path";

/* The People and Salary tables' layout (`.people-grid` in `styles/globals.css`), which jsdom cannot lay out. */

const css = fs.readFileSync(path.resolve(__dirname, "..", "styles/globals.css"), "utf8");

const declarations = (selector: string): string => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\>]/g, "\\$&");
  const match = new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`).exec(css);
  return match?.[1] ?? "";
};

describe(".people-grid", () => {
  // Otherwise the body shrinks to the window's height and the sticky titles scroll away after one screen.
  it("lets the body under the titles keep its content's height, so the titles stay on top", () => {
    expect(declarations(".people-grid > *")).toMatch(/flex:\s*none/);
  });

  it("keeps the column titles 40 high and sticky", () => {
    const head = declarations('.people-grid [data-grid-row="head"]');
    expect(head).toMatch(/position:\s*sticky/);
    expect(head).toMatch(/flex:\s*none/);
    expect(head).toMatch(/height:\s*40px/);
  });
});
