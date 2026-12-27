"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Label } from "@/components/desact/label";
import { FieldError } from "@/components/desact/field-error";
import { DecimalNumberInput } from "@/components/ui/DecimalInput";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { formatMonthYear, useDisplayLanguage } from "@/lib/date";
import type { EarlierService } from "@/models/user/Employment";
import type { EarlierServiceChoice } from "./employmentForm";

/** How much of what somebody worked here before counts towards long service days. */
export const EarlierServiceSection: React.FC<{
  service: EarlierService;
  firstName: string;
  choice: EarlierServiceChoice;
  years: number | null;
  onChoice: (choice: EarlierServiceChoice) => void;
  onYears: (years: number | null) => void;
  error?: string | null;
  disabled?: boolean;
}> = ({ service, firstName, choice, years, onChoice, onYears, error, disabled }) => {
  const t = useTranslations("organization");
  const language = useDisplayLanguage();
  const monthOf = (day: string | null) => (day ? formatMonthYear(day, language) : "");
  const wholeYears = Math.floor(service.months / 12);
  const extraMonths = service.months % 12;

  return (
    <div className="mt-8 border-t border-divider pt-5">
      <Label id="earlier-service" className="mb-2 block">{t("profile.employment.earlierService.label")}</Label>
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl<EarlierServiceChoice>
          aria-labelledby="earlier-service"
          fill={false}
          value={choice}
          onChange={onChoice}
          disabled={disabled}
          options={[
            { value: "NONE", label: t("profile.employment.earlierService.none") },
            {
              value: "ALL",
              label: t("profile.employment.earlierService.all", {
                shape: wholeYears === 0 ? "months" : extraMonths === 0 ? "years" : "both",
                years: wholeYears,
                months: extraMonths,
              }),
            },
            { value: "PART", label: t("profile.employment.earlierService.part") },
          ]}
        />
        {choice === "PART" && (
          <span className="relative w-30">
            <DecimalNumberInput
              aria-label={t("profile.employment.earlierService.yearsLabel")}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "earlier-service-error" : undefined}
              value={years}
              onValueChange={onYears}
              disabled={disabled}
              className="pr-14"
              autoFocus
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-body text-tertiary">
              {t("profile.employment.earlierService.years")}
            </span>
          </span>
        )}
      </div>
      {error
        ? <FieldError id="earlier-service-error">{error}</FieldError>
        : (
          <p className="mt-2 text-hint text-tertiary">
            {t("profile.employment.earlierService.hint", { name: firstName, from: monthOf(service.from), to: monthOf(service.to) })}
          </p>
        )}
    </div>
  );
};
