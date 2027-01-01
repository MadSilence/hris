"use client";

import * as React from "react";
import { stepsOf } from "@/models/signers";
import { useTranslations } from "next-intl";
import type { DocumentTemplate, TemplateSigner } from "@/models/documentTemplates";
import { useDisplayLocale } from "@/lib/date";
import { listInSentence } from "@/lib/listInSentence";

/** The system fields, in the order and the groups a person looks for them. */
export const FIELD_GROUPS = [
  { id: "person", keys: ["firstName", "lastName", "fullName", "email", "dateOfBirth"] },
  { id: "job", keys: ["jobTitle", "department", "office", "legalEntity", "employmentType", "managerName"] },
  { id: "dates", keys: ["startDate", "probationEnd", "contractEnd", "lastWorkingDay"] },
  { id: "salary", keys: ["salary.monthly", "salary.hourly", "salary.currency"] },
  { id: "company", keys: ["companyName", "today"] },
] as const;

const SYSTEM_WORDS = {
  firstName: "firstName",
  lastName: "lastName",
  fullName: "fullName",
  email: "email",
  dateOfBirth: "dateOfBirth",
  jobTitle: "jobTitle",
  department: "department",
  office: "office",
  legalEntity: "legalEntity",
  employmentType: "employmentType",
  managerName: "managerName",
  startDate: "startDate",
  probationEnd: "probationEnd",
  contractEnd: "contractEnd",
  lastWorkingDay: "lastWorkingDay",
  "salary.monthly": "salaryMonthly",
  "salary.hourly": "salaryHourly",
  "salary.currency": "salaryCurrency",
  companyName: "companyName",
  today: "today",
} as const;

const OWN = "field:";
export const isOwnField = (key: string) => key.startsWith(OWN);
export const isSystemField = (key: string): key is keyof typeof SYSTEM_WORDS => key in SYSTEM_WORDS;

/** How a field reads: a system one in the page's language, a company's own by the name it was given. */
export const useFieldLabel = () => {
  const t = useTranslations("documentTemplates.field");
  return React.useCallback(
    (key: string): string => (isSystemField(key) ? t(SYSTEM_WORDS[key]) : isOwnField(key) ? key.slice(OWN.length).trim() : key),
    [t],
  );
};

/** Who a signer is: a role, a person of the company by name, or somebody outside it. */
export const useSignerWho = () => {
  const t = useTranslations("documentTemplates.signers");
  return React.useCallback(
    (signer: Pick<TemplateSigner, "kind" | "userId"> & { label?: string | null }, names: Record<string, string>, place: "first" | "later" = "first"): string => {
      if (signer.kind === "PERSON") return t("person", { place });
      if (signer.kind === "MANAGER") return t("manager", { place });
      if (signer.kind === "GUEST") return t("guest", { place });
      return (signer.userId && names[signer.userId]) || signer.label?.trim() || t("someone", { place });
    },
    [t],
  );
};

/** "The person, then their manager" as one sentence; what is published counts, the draft until then. */
export const useWhoSigns = () => {
  const t = useTranslations("documentTemplates.signers");
  const who = useSignerWho();
  const locale = useDisplayLocale();
  return React.useCallback(
    (template: DocumentTemplate): { text: string; quiet: boolean } => {
      const join = (names: string[]) => listInSentence(names, "conjunction", locale);
      const source = template.published ?? template;
      if (source.signers.length === 0) return { text: t("nobody"), quiet: true };
      if (source.requiresQes) return { text: t("onPaper"), quiet: true };
      const parts = stepsOf(source.signers).map((step, i) =>
        join(step.map((s, j) => who(s, template.signerNames, i === 0 && j === 0 ? "first" : "later"))),
      );
      return { text: parts.reduce((first, next) => t("then", { first, next })), quiet: false };
    },
    [t, who, locale],
  );
};
