"use client";

import type { FC, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { Sentences, usePolicySentences, type SentencePart } from "./usePolicySentences";
import type { PolicyWizardValues } from "./policyWizardTypes";

const PARTS: readonly Exclude<SentencePart, "name">[] = ["days", "balance", "requests", "changes", "timeAtWork"];

/** The whole policy in sentences before it is saved; a set value opens its step. */
export const CheckStep: FC<{
  values: PolicyWizardValues;
  categoryName?: string;
  /** Most of it was not looked at: the usual settings were taken. */
  usual: boolean;
  onOpen: (step: SentencePart) => void;
}> = ({ values, categoryName, usual, onOpen }) => {
  const t = useTranslations("timeOff.policyWizard");
  const sentences = usePolicySentences(values, (step, words) => (
    <ValueButton hint={t("check.changeIn", { step: t(`steps.${step}`) })} onClick={() => onOpen(step)}>{words}</ValueButton>
  ));
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-(--radius-joiner-icon) border border-divider px-6">
        <p className="flex items-center gap-2.5 py-4 text-card-title text-primary">
          <PolicyMarker color={values.color} />
          <span className="min-w-0 truncate">{values.name}</span>
          {categoryName ? <span className="shrink-0 text-label font-normal text-tertiary">{categoryName}</span> : null}
        </p>
        <dl>
          {PARTS.filter((part) => sentences[part].length > 0).map((part) => (
            <div key={part} className="grid gap-x-4 gap-y-1 border-t border-divider py-3 sm:grid-cols-[132px_minmax(0,1fr)]">
              <dt className="pt-1.5 text-label font-normal text-tertiary">{t(`steps.${part}`)}</dt>
              <dd><Sentences of={sentences[part]} /></dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="text-hint text-tertiary">{usual ? t("check.hintUsual") : t("check.hint")}</p>
    </div>
  );
};

const ValueButton: FC<{ hint: string; onClick: () => void; children: ReactNode }> = ({ hint, onClick, children }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button
        type="button"
        onClick={onClick}
        className="rounded-control bg-accent-subtle px-1.5 text-accent-text underline-offset-4 outline-none hover:underline focus-visible:shadow-focus"
      >
        {children}
      </button>
    </TooltipTrigger>
    <TooltipContent>{hint}</TooltipContent>
  </Tooltip>
);
