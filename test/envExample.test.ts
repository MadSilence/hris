/** @jest-environment node */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

/** Set by Node, Next or a developer's own test run, never by whoever deploys the app. */
const NOT_SETTINGS = /^(NODE_ENV|NEXT_RUNTIME|ASSISTANT_EVAL_\w+)$/;

const files = execFileSync("git", ["ls-files", "*.ts", "*.tsx", "*.mjs", "*.js"], { encoding: "utf8" })
  .split("\n")
  .filter((file) => file && !/\.test\.tsx?$/.test(file));

const example = readFileSync(".env.example", "utf8");

describe(".env.example", () => {
  it("names every setting the app reads", () => {
    const read = new Set<string>();
    for (const file of files) {
      let source: string;
      try {
        source = readFileSync(file, "utf8");
      } catch {
        continue; // deleted and not committed yet
      }
      for (const [, name] of source.matchAll(/process\.env\.([A-Z][A-Z0-9_]+)/g)) if (!NOT_SETTINGS.test(name)) read.add(name);
    }
    const named = [...example.matchAll(/^([A-Z][A-Z0-9_]+)=/gm)].map(([, name]) => name);
    expect(read.size).toBeGreaterThan(0);
    expect(named.sort()).toEqual([...read].sort());
  });

  it("carries no value", () => {
    expect(example.split("\n").filter((line) => /^[A-Z][A-Z0-9_]+=./.test(line))).toEqual([]);
  });
});
