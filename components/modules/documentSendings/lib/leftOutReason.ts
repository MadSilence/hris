"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import type { SendingSkip } from "@/api/modules/documentSendings/dto";
import type { Messages } from "@/i18n/messages";
import { languageOf } from "@/i18n/locales";
import { useDisplayLocale } from "@/lib/date";
import { errorCodes } from "@/lib/errors/codes";
import { hasMessageForCode, messageForCode } from "@/lib/errors/errorMessages";

type SystemWord = keyof Messages["documentSendings"]["fields"];

/** The system's words as a template writes them, and the catalogue's keys for them. */
const SYSTEM_WORDS: Record<string, SystemWord> = {
  firstName: "firstName",
  lastName: "lastName",
  fullName: "fullName",
  email: "email",
  startDate: "startDate",
  lastWorkingDay: "lastWorkingDay",
  probationEnd: "probationEnd",
  contractEnd: "contractEnd",
  dateOfBirth: "dateOfBirth",
  employmentType: "employmentType",
  jobTitle: "jobTitle",
  department: "department",
  office: "office",
  legalEntity: "legalEntity",
  managerName: "managerName",
  "salary.monthly": "salaryMonthly",
  "salary.hourly": "salaryHourly",
  "salary.currency": "salaryCurrency",
};

/** A template's field by its key: the system's words from the catalogue, a company's own field by its name. */
export const useFieldLabel = () => {
  const t = useTranslations("documentSendings.fields");
  return React.useCallback(
    (key: string, name?: string | null): string => {
      if (name) return name;
      const word = SYSTEM_WORDS[key];
      return word ? t(word) : key.replace(/^field:\s*/, "");
    },
    [t],
  );
};

/** The fields a refusal is about: the joined names come first, then each one. */
export const fieldKeysOf = (skip: SendingSkip): string[] =>
  skip.code === errorCodes.document.DOCUMENT_TEMPLATE_VALUES_MISSING ? skip.params.slice(1) : [];

/** Why somebody did not get their document. */
export const useLeftOutReason = () => {
  const t = useTranslations("documentSendings.leftOut");
  const labelOf = useFieldLabel();
  const locale = useDisplayLocale();
  const language = useLocale();
  return React.useCallback(
    (skip: SendingSkip | null): string => {
      if (!skip) return t("failed");
      if (skip.code === errorCodes.document.DOCUMENT_ACCESS_DENIED) return t("noAccess");
      if (skip.code === errorCodes.document.ENVELOPE_SIGNERS_INVALID && skip.params.length === 3) {
        // Whose signature it was, the words under the line, and what is wrong with them.
        const [who, , wrong] = skip.params;
        return wrong === "NO_EMAIL" ? t("signerNoEmail", { who }) : t("noSigner", { who });
      }
      const fields = fieldKeysOf(skip).map((key) => labelOf(key));
      if (fields.length === 1) return t("empty", { field: fields[0] });
      if (fields.length > 1) return t("severalEmpty", { fields: new Intl.ListFormat(locale, { type: "conjunction" }).format(fields) });
      const words = skip.params.map((param) => labelOf(param));
      return hasMessageForCode(skip.code) ? messageForCode(skip.code, undefined, words, languageOf(language)) : t("failed");
    },
    [t, labelOf, locale, language],
  );
};
