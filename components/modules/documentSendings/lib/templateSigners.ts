"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { isTemplateInUse, type DocumentTemplateDTO, type TemplateSigner } from "@/api/modules/signing/dto";
import { useDisplayLocale } from "@/lib/date";

/** What can go out for signature: in use, signed by somebody, and signed in noddo rather than on paper. */
export const canBeSigned = (template: DocumentTemplateDTO): boolean =>
  isTemplateInUse(template) && (template.published?.signers.length ?? 0) > 0 && !template.published?.requiresQes;

/** The guests a published template asks to sign, in their order. */
export const guestsOf = (template: DocumentTemplateDTO | null): TemplateSigner[] =>
  (template?.published?.signers ?? []).filter((signer) => signer.kind === "GUEST");

/** "The person signs", "The person, then their manager". */
export const useSignersLine = () => {
  const t = useTranslations("documentSendings.signers");
  const locale = useDisplayLocale();
  return React.useCallback(
    (template: DocumentTemplateDTO): string => {
      const signers = [...(template.published?.signers ?? [])].sort((a, b) => (a.order ?? 1) - (b.order ?? 1));
      const nameOf = (signer: TemplateSigner) =>
        (signer.userId && template.signerNames?.[signer.userId]) || signer.label?.trim() || t("somebody");
      if (signers.length === 1) return t(`alone.${signers[0].kind}`, { name: nameOf(signers[0]) });
      const steps = new Map<number, TemplateSigner[]>();
      for (const signer of signers) steps.set(signer.order ?? 1, [...(steps.get(signer.order ?? 1) ?? []), signer]);
      const together = new Intl.ListFormat(locale, { type: "conjunction" });
      return [...steps.values()]
        .map((step, i) =>
          together.format(step.map((signer, j) => t(`${i === 0 && j === 0 ? "first" : "next"}.${signer.kind}`, { name: nameOf(signer) }))),
        )
        .reduce((before, after) => t("then", { before, after }));
    },
    [t, locale],
  );
};
