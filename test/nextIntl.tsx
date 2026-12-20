/**
 * `next-intl` as jest sees it (mapped in `jest.config.ts`): the real ICU formatter and the real English catalogue, so a
 * missing key, a broken plural or a forgotten argument fails the test as it would the page — but with no provider to
 * wrap. A test that wants another language wraps its render in `withTestLocale("en-XA", () => …)`.
 */
import * as React from "react";
import { createTranslator } from "use-intl/core";

import type { AppLocale } from "@/i18n/locales";
import { messagesFor } from "@/i18n/messages";

let currentLocale: AppLocale = "en";

export const withTestLocale = <T,>(locale: AppLocale, run: () => T): T => {
  const before = currentLocale;
  currentLocale = locale;
  try {
    return run();
  } finally {
    currentLocale = before;
  }
};

/**
 * One translator per locale and namespace, like `next-intl`'s own memoised `t`: a new function on every
 * render would re-run every effect and memo that lists `t` as a dependency, which production never does.
 */
const translators = new Map<string, ReturnType<typeof createTranslator>>();

export const translatorFor = (namespace?: string) => {
  const key = `${currentLocale}|${namespace ?? ""}`;
  let translator = translators.get(key);
  if (!translator) {
    translator = createTranslator({
      locale: currentLocale,
      messages: messagesFor(currentLocale),
      namespace: namespace as never,
      timeZone: "UTC",
    });
    translators.set(key, translator);
  }
  return translator;
};

export const useTranslations = (namespace?: string) => translatorFor(namespace);

export const currentTestLocale = (): AppLocale => currentLocale;

export const useLocale = (): AppLocale => currentLocale;

export const useMessages = () => messagesFor(currentLocale);

export const NextIntlClientProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => <>{children}</>;

export { createTranslator };
