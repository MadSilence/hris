"use client";

import { useLocale, useMessages } from "next-intl";

import { setBrowserCatalogue } from "@/i18n/catalogue";
import { languageOf } from "@/i18n/locales";
import type { Messages } from "@/i18n/messages";
import { setDisplayPreferences } from "@/lib/date";
import { setErrorLocale } from "@/lib/errors/errorMessages";
import { setValidationLocale } from "@/lib/validationLocale";

/**
 * Hands the language to formatters that are plain functions, not hooks (`lib/date.ts`, `messageForError`,
 * `lib/validationLocale.ts`). Set during render, not in an effect, so the first frame formats right.
 */
export const LocaleBridge: React.FC = () => {
  const locale = useLocale();
  setBrowserCatalogue(useMessages() as Messages);
  setDisplayPreferences({ language: languageOf(locale) });
  setErrorLocale(locale);
  setValidationLocale(locale);
  return null;
};

export default LocaleBridge;
