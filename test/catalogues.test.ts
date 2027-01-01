/**
 * What `tsc` cannot see in the catalogues: ICU syntax, matching arguments, no extra keys, no empty English message.
 * Every folder under `messages/` beside English is a translation and is checked against English; a missing
 * translation of a key is reported, not failed.
 */
import fs from "fs";
import path from "path";

import { parse, TYPE, type MessageFormatElement } from "@formatjs/icu-messageformat-parser";

import { LOCALES, TRANSLATED_LANGUAGES, wordsLanguage } from "@/i18n/locales";
import { messagesFor, TRANSLATIONS } from "@/i18n/messages";
import en from "@/messages/en";

type Tree = { [key: string]: string | Tree };

const flatten = (tree: Tree, prefix = ""): Map<string, string> => {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out.set(full, value);
    else for (const [k, v] of flatten(value, full)) out.set(k, v);
  }
  return out;
};

const argumentsOf = (elements: MessageFormatElement[], into = new Set<string>()): Set<string> => {
  for (const element of elements) {
    if (element.type === TYPE.literal || element.type === TYPE.pound) continue;
    if ("value" in element && typeof element.value === "string" && element.type !== TYPE.tag) into.add(element.value);
    if (element.type === TYPE.tag) {
      into.add(`<${element.value}>`);
      argumentsOf(element.children, into);
    }
    if (element.type === TYPE.plural || element.type === TYPE.select) {
      for (const option of Object.values(element.options)) argumentsOf(option.value, into);
    }
  }
  return into;
};

const MESSAGES_DIR = path.resolve(__dirname, "../messages");

const folders = fs
  .readdirSync(MESSAGES_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const translated = folders.filter((code) => code !== "en");

const english = flatten(en as unknown as Tree);
const catalogues: Record<string, Map<string, string>> = Object.fromEntries(
  translated.map((code) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const catalogue = (require(path.join(MESSAGES_DIR, code)) as { default: Tree }).default;
    return [code, flatten(catalogue)];
  }),
);

/** `it.each` refuses an empty table, and with English alone there is no translation to list. */
const eachTranslation = translated.length > 0 ? it.each(translated) : it.skip.each(["a translation"]);

describe("the message catalogues", () => {
  it("English has messages, none of them empty", () => {
    expect(english.size).toBeGreaterThan(0);
    expect([...english].filter(([, message]) => message.trim() === "").map(([key]) => key)).toEqual([]);
  });

  it("English writes its apostrophes one way, the curly one", () => {
    expect([...english].filter(([, message]) => message.includes("'")).map(([key]) => key)).toEqual([]);
  });

  it("every message parses as ICU", () => {
    const broken: string[] = [];
    for (const [locale, messages] of Object.entries({ en: english, ...catalogues })) {
      for (const [key, message] of messages) {
        try {
          parse(message);
        } catch (error) {
          broken.push(`${locale} ${key}: ${(error as Error).message}`);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it("every folder is a language on the list, registered where the pages load it from", () => {
    expect(folders.filter((code) => !(LOCALES as readonly string[]).includes(code))).toEqual([]);
    expect([...TRANSLATED_LANGUAGES].sort()).toEqual(folders);
    expect(Object.keys(TRANSLATIONS).sort()).toEqual(translated);
  });

  it("a language with no folder reads in English", () => {
    for (const code of LOCALES.filter((language) => !folders.includes(language))) {
      expect(wordsLanguage(code)).toBe("en");
      expect(messagesFor(code)).toEqual(en);
    }
  });

  /** One product in two repositories: a page in German beside an English email is half a translation. */
  const server = path.resolve(__dirname, "../../hris-api/src/main");
  (fs.existsSync(server) ? it : it.skip)("the server offers the same languages and is translated into the same ones (needs hris-api beside hris)", () => {
    const java = fs.readFileSync(path.join(server, "java/com/example/entities/AppLanguage.java"), "utf8");
    expect([...java.matchAll(/^\s+[A-Z]{2}\("([a-z]{2})"\)/gm)].map(([, code]) => code).sort()).toEqual([...LOCALES].sort());

    const files = fs.readdirSync(path.join(server, "resources/i18n"));
    const bundles = files.filter((file) => /^[a-z]+\.properties$/.test(file)).map((file) => file.replace(".properties", ""));
    expect(bundles.length).toBeGreaterThan(0);
    const wanted = bundles.flatMap((bundle) => translated.map((code) => `${bundle}_${code}.properties`));
    expect(files.filter((file) => /_[a-z]{2}\.properties$/.test(file)).sort()).toEqual(wanted.sort());
  });

  eachTranslation("%s has no key English lacks", (locale) => {
    expect([...catalogues[locale].keys()].filter((key) => !english.has(key))).toEqual([]);
  });

  eachTranslation("%s names the same arguments as English, key by key", (locale) => {
    const mismatched: string[] = [];
    for (const [key, message] of catalogues[locale]) {
      const source = english.get(key);
      if (source === undefined) continue;
      const want = [...argumentsOf(parse(source))].sort().join(",");
      const have = [...argumentsOf(parse(message))].sort().join(",");
      if (want !== have) mismatched.push(`${key}: en {${want}} ≠ ${locale} {${have}}`);
    }
    expect(mismatched).toEqual([]);
  });

  eachTranslation("reports what %s has not translated yet", (locale) => {
    const missing = [...english.keys()].filter((key) => !catalogues[locale].has(key));
    if (missing.length > 0) {
      console.info(`${locale}: ${missing.length} of ${english.size} keys untranslated, e.g. ${missing.slice(0, 5).join(", ")}`);
    }
    expect(missing.length).toBeLessThanOrEqual(english.size);
  });
});

describe("a question about a thing", () => {
  /** A name in quotation marks before the question mark of its own sentence. */
  const QUOTED_NAME = /[“"«][^”"».?]*\{[^}]*\}[^”"».?]*[”"»][^.?!]*\?/;

  it("names it without quotation marks", () => {
    expect([...english].filter(([, message]) => QUOTED_NAME.test(message)).map(([key]) => key)).toEqual([]);
  });

  it("would be caught with them, while words somebody typed keep theirs", () => {
    expect(QUOTED_NAME.test("Delete “{name}”?")).toBe(true);
    expect(QUOTED_NAME.test("Nothing called “{query}”")).toBe(false);
  });
});
