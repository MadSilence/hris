import { createTranslator } from "use-intl/core";

import { LANGUAGE_NAMES, LANGUAGES_BY_NAME, LOCALES, negotiateLanguage, toLanguage, wordsLanguage } from "./locales";
import { messagesFor, overlay } from "./messages";
import { pseudoMessage } from "./pseudo";

describe("the language list", () => {
  it("lists every language by its own name, in the order of those names", () => {
    expect(LANGUAGES_BY_NAME.map((code) => LANGUAGE_NAMES[code])).toEqual([
      "Čeština",
      "Deutsch",
      "Eesti",
      "English",
      "Español",
      "Français",
      "Italiano",
      "Polski",
      "Português",
      "Română",
      "Українська",
    ]);
    expect([...LANGUAGES_BY_NAME].sort()).toEqual([...LOCALES].sort());
  });
});

describe("toLanguage", () => {
  it("reads a stored code loosely and refuses what is not on the list", () => {
    expect(toLanguage(" DE ")).toBe("de");
    expect(toLanguage("en")).toBe("en");
    expect(toLanguage("ru")).toBeNull();
    expect(toLanguage("ja")).toBeNull();
    expect(toLanguage(null)).toBeNull();
  });
});

describe("negotiateLanguage", () => {
  it("takes the best-ranked language on the list, ignoring regions", () => {
    expect(negotiateLanguage("ja-JP,ja;q=0.9,de-AT;q=0.8,en;q=0.7")).toBe("de");
    expect(negotiateLanguage("en-GB,en;q=0.9")).toBe("en");
    expect(negotiateLanguage("de;q=0.5,en;q=0.9")).toBe("en");
  });

  it("answers nothing for a header without our languages, or none at all", () => {
    expect(negotiateLanguage("ja,ru;q=0.5")).toBeNull();
    expect(negotiateLanguage(null)).toBeNull();
    expect(negotiateLanguage("de;q=0")).toBeNull();
  });
});

describe("wordsLanguage", () => {
  it("answers English for a language with no catalogue, so its plural rules never count English words", () => {
    expect(wordsLanguage("uk")).toBe("en");
    expect(wordsLanguage("en")).toBe("en");
    const t = createTranslator({ locale: wordsLanguage("uk"), messages: messagesFor("uk"), namespace: "common" });
    expect([1, 2, 21].map((count) => t("time.hours", { count }))).toEqual(["1 hour", "2 hours", "21 hours"]);
  });
});

describe("messagesFor", () => {
  it("answers the English catalogue for a language with no translation", () => {
    expect(messagesFor("de")).toBe(messagesFor("en"));
  });

  it("lays a translation over English: its own words where it has them, English for a key it lacks", () => {
    const base = { actions: { save: "Save", cancel: "Cancel" }, title: "Home" };
    expect(overlay(base, { actions: { save: "Speichern" } })).toEqual({
      actions: { save: "Speichern", cancel: "Cancel" },
      title: "Home",
    });
    expect(overlay(base, undefined)).toBe(base);
  });
});

describe("pseudoMessage", () => {
  it("accents literal text and pads it, keeping ICU syntax intact", () => {
    const out = pseudoMessage("Remove {name}");
    expect(out).toMatch(/^\[Ŕéɱöṽé \{name\} ~+\]$/);
  });

  it("keeps plural selectors, # and tags, and accents the sub-messages", () => {
    const out = pseudoMessage("{count, plural, one {# day} other {# days}} <b>left</b>");
    expect(out).toContain("{count, plural, one {# ðàý} other {# ðàýš}}");
    expect(out).toContain("<b>ļéƒţ</b>");
  });

  it("pads by the longest visible branch, not by the ICU source", () => {
    const out = pseudoMessage("{part, select, morning {Good morning} afternoon {Good afternoon} other {Good evening}}");
    // "Good afternoon" is 14 characters → 5 tildes; the whole source (~90) would have given ~32.
    expect(out.match(/~+\]$/)?.[0]).toBe("~~~~~]");
  });

  it("produces messages the formatter still accepts", () => {
    const t = createTranslator({ locale: "en-XA", messages: messagesFor("en-XA"), namespace: "common" });
    expect(t("time.hours", { count: 3 })).toContain(`3 ${pseudoMessage("hours").split(" ")[0].slice(1)}`);
  });
});
