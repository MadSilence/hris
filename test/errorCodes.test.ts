/**
 * Every code the backend can answer with has a sentence of its own: without one a person reads "An error occurred".
 * The codes are read from the backend's own enums, so the check needs its checkout beside this one and is skipped,
 * by name, where there is none.
 */
import fs from "fs";
import path from "path";

import errors from "@/messages/en/errors.json";

const ENUMS = path.resolve(__dirname, "../../hris-api/src/main/java/com/example/core/errors/businessError");
const besideBackend = fs.existsSync(ENUMS);

/** Codes the web app gives itself: nothing on the far side answered. */
const OWN = ["fallback", "E00503"];

/** Written by the sign-in controller itself, outside the enums. */
const FROM_CONTROLLER = ["IMPERSONATION_FORBIDDEN", "ALREADY_IMPERSONATING", "SELF_IMPERSONATION_FORBIDDEN"];

const backendCodes = (): Map<string, { name: string; params: number }> => {
  const out = new Map<string, { name: string; params: number }>();
  for (const file of fs.readdirSync(ENUMS).filter((name) => name.endsWith(".java"))) {
    const source = fs.readFileSync(path.join(ENUMS, file), "utf8");
    for (const [, name, code, message] of source.matchAll(/\b([A-Z][A-Z0-9_]+)\(\s*"([A-Z]+\d+)"\s*,\s*"((?:[^"\\]|\\.)*)"/g)) {
      out.set(code, { name, params: new Set(message.match(/\{\d+\}/g)).size });
    }
  }
  return out;
};

(besideBackend ? describe : describe.skip)("the backend's error codes (needs hris-api beside hris)", () => {
  const codes = besideBackend ? backendCodes() : new Map<string, { name: string; params: number }>();
  const words = errors as Record<string, string>;

  it("are found in the enums", () => {
    expect(codes.size).toBeGreaterThan(300);
  });

  it("each have a sentence", () => {
    expect([...codes].filter(([code]) => !words[code]).map(([code, { name }]) => `${code} ${name}`)).toEqual([]);
  });

  it("are the only ones with a sentence", () => {
    expect(Object.keys(words).filter((code) => ![...OWN, ...FROM_CONTROLLER].includes(code) && !codes.has(code))).toEqual([]);
  });
});

describe("an error's sentence", () => {
  /** A name in camelCase, a constant or a class is the developer's word for something the reader calls otherwise. */
  it("names nothing in code", () => {
    const technical = /\b(?:[a-z]+[A-Z]\w*|[A-Z]{2,}_[A-Z_]+|null|non-negative|regular expression|regex)\b/;
    // A select's own keys are never read by a person.
    const keys = /\b\w+(?= \{)/g;
    const brands = /\b(?:iCal|iPhone|eIDAS|macOS|LinkedIn)\b/g;
    expect(Object.entries(errors).filter(([, text]) => technical.test(text.replace(keys, "").replace(brands, "")))).toEqual([]);
  });

  it("ends as a sentence does", () => {
    expect(Object.entries(errors).filter(([, text]) => !/[.?!…}]$/.test(text.trim()))).toEqual([]);
  });
});
