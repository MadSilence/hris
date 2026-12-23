"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";

export type YearStepperProps = {
  year: number;
  onChange: (year: number) => void;
  /** The first and the last year one can step to. */
  min?: number;
  max?: number;
};

/** The year between two arrows. */
export const YearStepper: FC<YearStepperProps> = ({ year, onChange, min, max }) => {
  const t = useTranslations("holidays.year");
  return (
    <div className="flex items-center gap-1.5">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={t("previous")}
        disabled={min !== undefined && year <= min}
        onClick={() => onChange(year - 1)}
      >
        <Icon icon={ArrowLeft01Icon} className="size-[18px]" />
      </Button>
      <span aria-live="polite" className="px-1 text-section-title tabular-nums text-primary">
        {String(year)}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={t("next")}
        disabled={max !== undefined && year >= max}
        onClick={() => onChange(year + 1)}
      >
        <Icon icon={ArrowRight01Icon} className="size-[18px]" />
      </Button>
    </div>
  );
};
