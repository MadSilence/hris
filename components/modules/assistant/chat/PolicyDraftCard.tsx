"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { PolicyDraft } from "@/api/modules/operations/propose/draftPolicy";
import type { LawComparison, LawTerm } from "@/api/modules/operations/propose/policyLaw";
import { Badge } from "@/components/desact/badge";
import { policyDraftHref } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/policyDraftHandoff";
import { useDisplayLanguage } from "@/lib/date";
import { countryName } from "@/models/attribute/managedCatalogs";
import type { AnswerBlock } from "@/models/assistant";
import { DismissedDraft, DraftCard } from "./DraftCard";

type PolicyBlock = Extract<AnswerBlock, { kind: "policyDraft" }>;

/** One setting in words, the same for the draft and for the law. */
const useTermWords = () => {
  const t = useTranslations("assistant.policyCard");
  return (term: LawTerm): string => {
    switch (term.what) {
      case "days":
        return term.days === null ? t("term.unlimited") : t("term.days", { days: term.days, per: term.per, counting: term.counting });
      case "carryOver":
        return term.carries
          ? t("term.carries", { all: term.days === null ? "yes" : "no", days: term.days ?? 0, ends: term.months === null ? "no" : "yes", months: term.months ?? 0 })
          : t("term.carriesNothing");
      case "wait":
        return t("term.wait", { months: term.months });
      case "paid":
        return !term.paid ? t("term.unpaid") : term.firstDays === null ? t("term.paid") : t("term.paidFirst", { days: term.firstDays });
      case "note":
        return term.fromDay === null ? t("term.noNote") : term.fromDay === 0 ? t("term.noteAlways") : t("term.note", { day: term.fromDay });
    }
  };
};

/** The settings the draft speaks of; the amount and the pay always. */
const termsOf = (draft: PolicyDraft): LawTerm[] => [
  { what: "days", days: draft.days, per: draft.per, counting: draft.counting },
  { what: "paid", paid: draft.paid, firstDays: draft.paidFirstDays },
  ...(draft.days === null ? [] : [{ what: "carryOver", carries: draft.carryOver !== null, days: draft.carryOver?.days ?? null, months: draft.carryOver?.months ?? null } as const]),
  ...(draft.waitMonths === null ? [] : [{ what: "wait", months: draft.waitMonths } as const]),
  ...(draft.noteFromDay === null ? [] : [{ what: "note", fromDay: draft.noteFromDay } as const]),
];

/** What one country's law gives beside the draft: every difference, or that there is none. */
const LawSection: React.FC<{ law: LawComparison }> = ({ law }) => {
  const t = useTranslations("assistant.policyCard");
  const words = useTermWords();
  const country = countryName(law.countryCode, useDisplayLanguage());
  if (!law.policy) return <p className="text-hint text-tertiary">{t("law.noPolicy", { country })}</p>;
  return (
    <section aria-label={t("law.title", { country })} className="flex flex-col gap-2 rounded-tint border border-divider px-4 py-3">
      <p className="text-label text-primary">{t("law.title", { country })}</p>
      <p className="text-hint text-tertiary">{t("law.comparedWith", { policy: law.policy.name, line: law.policy.line })}</p>
      {law.differences.length === 0 ? (
        <p className="text-body text-secondary">{t("law.same")}</p>
      ) : (
        <ul className="flex flex-col">
          {law.differences.map(({ yours, law: theirs, below }) => (
            <li key={yours.what} className="flex flex-col gap-0.5 border-t border-mist py-2 first:border-t-0">
              <span className="flex items-center gap-2 text-hint text-tertiary">
                {t(`what.${yours.what}`)}
                {below && <Badge className="rounded-pill bg-status-pending-bg text-status-pending-text">{t("law.below")}</Badge>}
              </span>
              <span className="text-body text-primary">{t("law.yours", { value: words(yours) })}</span>
              <span className="text-body text-secondary">{t("law.theirs", { value: words(theirs) })}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

/** A leave policy drafted in the chat: nothing is stored until the person saves it in the policy window. */
export const PolicyDraftCard: React.FC<{
  block: PolicyBlock;
  onChange: (block: AnswerBlock) => void;
  onNavigate?: () => void;
}> = ({ block, onChange, onNavigate }) => {
  const t = useTranslations("assistant.policyCard");
  const words = useTermWords();
  const router = useRouter();
  const { policy, categoryId, law } = block.draft;

  if (block.state === "dismissed") return <DismissedDraft name={policy.name} />;

  return (
    <DraftCard
      slot="policy-draft-card"
      title={policy.name}
      kind={t(`category.${policy.category}`)}
      onDismiss={() => onChange({ ...block, state: "dismissed" })}
      onOpen={() => {
        const href = policyDraftHref({ categoryId, policy });
        onNavigate?.();
        router.push(href);
      }}
    >
      <dl className="flex flex-col rounded-tint border border-divider px-4 py-1">
        {termsOf(policy).map((term) => (
          <div key={term.what} className="flex items-start gap-3 border-t border-mist py-2.5 first:border-t-0">
            <dt className="w-32 shrink-0 text-hint text-tertiary">{t(`what.${term.what}`)}</dt>
            <dd className="min-w-0 flex-1 text-body text-primary">{words(term)}</dd>
          </div>
        ))}
      </dl>
      {law.length === 0 ? <p className="text-hint text-tertiary">{t("law.notCompared")}</p> : law.map((one) => <LawSection key={one.countryCode} law={one} />)}
      <p className="text-hint text-tertiary">{t("hint")}</p>
    </DraftCard>
  );
};
