/**
 * The languages a company or a person may choose. The backend's `AppLanguage` enum lists the same codes and the
 * database refuses any other. English is the source; a language is on the list whether or not it has a catalogue.
 */
export const LOCALES = ["cs", "de", "et", "en", "es", "fr", "it", "pl", "pt", "ro", "uk"] as const;

export type Language = (typeof LOCALES)[number];

/** Each language under its own name — a picker shows these, so a reader finds theirs whatever the page speaks. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  cs: "Čeština",
  de: "Deutsch",
  et: "Eesti",
  en: "English",
  es: "Español",
  fr: "Français",
  it: "Italiano",
  pl: "Polski",
  pt: "Português",
  ro: "Română",
  uk: "Українська",
};

/** The languages in the order a picker lists them: by their own names. */
export const LANGUAGES_BY_NAME: readonly Language[] = [...LOCALES].sort((a, b) =>
  LANGUAGE_NAMES[a].localeCompare(LANGUAGE_NAMES[b], "en"),
);

/** The languages a person may pick. */
export const OFFERED_LANGUAGES: readonly Language[] = LANGUAGES_BY_NAME;

/** The picker's options: the offered languages, plus the current one when it is not among them. */
export const languagesOffered = (current?: string | null): readonly Language[] => {
  const language = toLanguage(current);
  return language && !OFFERED_LANGUAGES.includes(language) ? [...OFFERED_LANGUAGES, language] : OFFERED_LANGUAGES;
};

/**
 * The languages that have a catalogue under `messages/`. A translation is registered here and in `i18n/messages.ts`;
 * the catalogue test fails when the folders and the two lists disagree.
 */
export const TRANSLATED_LANGUAGES: readonly Language[] = ["en"];

/**
 * The language a reader of `language` gets the product's words in: their own when it has a catalogue, English
 * otherwise. The page's locale is this one, not the chosen one — English words counted by another language's plural
 * rules read "21 day" in Ukrainian and "0 day" in French.
 */
export const wordsLanguage = (language: Language): Language =>
  TRANSLATED_LANGUAGES.includes(language) ? language : DEFAULT_LOCALE;

/**
 * The pseudo-locale: English with accented letters and lengthened messages, to expose unextracted strings and
 * layouts that break on a longer language. Development only; never stored, never offered.
 */
export const PSEUDO_LOCALE = "en-XA" as const;

export type AppLocale = Language | typeof PSEUDO_LOCALE;

export const DEFAULT_LOCALE: Language = "en";

/** The cookie that turns the pseudo-locale on, outside production only (`document.cookie = "hris_pseudo_locale=1"`). */
export const PSEUDO_LOCALE_COOKIE = "hris_pseudo_locale";

export const isLanguage = (value: unknown): value is Language =>
  typeof value === "string" && (LOCALES as readonly string[]).includes(value);

/** A stored or sent code as one of ours, or null — `" DE "` is German, `"ja"` is not on the list. */
export const toLanguage = (raw: string | null | undefined): Language | null => {
  const code = raw?.trim().toLowerCase();
  return isLanguage(code) ? code : null;
};

/**
 * The first `Accept-Language` language on our list — only before sign-in on the root, where there is no company to
 * ask. Quality values are respected; regions are ignored (`de-AT` is German).
 */
export const negotiateLanguage = (header: string | null | undefined): Language | null => {
  if (!header) return null;
  const ranked = header
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { tag: tag.trim().toLowerCase(), q: q ? Number(q.slice(2)) : 1, index };
    })
    .filter((entry) => entry.tag && !Number.isNaN(entry.q) && entry.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);

  for (const { tag } of ranked) {
    const language = toLanguage(tag.split("-")[0]);
    if (language) return language;
  }
  return null;
};

/** The language a locale's words are in — the pseudo-locale is English underneath. */
export const languageOf = (locale: AppLocale): Language => (locale === PSEUDO_LOCALE ? "en" : locale);
