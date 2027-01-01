"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import type { SendingSkip } from "@/api/modules/documentSendings/dto";
import { useFieldLabel } from "@/components/modules/settings/modules/documentTemplates/hooks";
import { languageOf } from "@/i18n/locales";
import { useDisplayLocale } from "@/lib/date";
import { errorCodes } from "@/lib/errors/codes";
import { hasMessageForCode, messageForCode } from "@/lib/errors/errorMessages";
import { listInSentence } from "@/lib/listInSentence";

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
      const fields = fieldKeysOf(skip).map(labelOf);
      if (fields.length === 1) return t("empty", { field: fields[0] });
      if (fields.length > 1) return t("severalEmpty", { fields: listInSentence(fields, "conjunction", locale) });
      const words = skip.params.map(labelOf);
      return hasMessageForCode(skip.code) ? messageForCode(skip.code, undefined, words, languageOf(language)) : t("failed");
    },
    [t, labelOf, locale, language],
  );
};
