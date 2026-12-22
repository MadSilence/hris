"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";

import { SearchableSelect } from "@/components/ui/SearchableSelect";

/** How far either side of today the dropdown reaches when it has to offer every year. */
const YEAR_RANGE = 50;

const yearsAround = (year: number) =>
  Array.from({ length: YEAR_RANGE * 2 + 1 }, (_, index) => year - YEAR_RANGE + index);

type Props = {
  value: number;
  onChange: (year: number) => void;
  /**
   * Years the calendar already holds. When given, only those are offered — switching years is
   * navigation, not creation. Omit to offer the full ±50 range (creating or adding a year).
   */
  available?: number[];
  id?: string;
  disabled?: boolean;
  className?: string;
};

/** The year selector that scopes a calendar's day list. */
export const PublicHolidayYearSelect: FC<Props> = ({
  value,
  onChange,
  available,
  id,
  disabled = false,
  className,
}) => {
  const t = useTranslations("timeOff");
  // The current value always has to be selectable, even if it is outside the offered set.
  const options = available && available.length > 0
    ? Array.from(new Set([...available, value])).sort((a, b) => b - a)
    : yearsAround(new Date().getFullYear());

  return (
    <SearchableSelect
      id={id}
      options={options.map((year) => ({ value: String(year), label: String(year) }))}
      value={String(value)}
      onChange={(next) => next && onChange(Number(next))}
      findLabel={t("publicHolidays.findYear")}
      clearable={false}
      disabled={disabled}
      className={className ?? "h-9 w-36"}
    />
  );
};
