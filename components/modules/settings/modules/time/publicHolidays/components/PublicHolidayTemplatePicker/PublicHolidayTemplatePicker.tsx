"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { SearchableSelect, type SearchableOption } from "@/components/ui/SearchableSelect";
import type { PublicHolidayTemplate } from "@/models/publicHolidays/template";

/** "Afghanistan holidays" → "Afghanistan": a calendar is a place, in the picker and as a new calendar's name. */
export const templateDisplayName = (template: Pick<PublicHolidayTemplate, "name">): string =>
  template.name.replace(/\s+holidays$/i, "").trim() || template.name;

/**
 * Searches the place only. Every provider's description reads "Public holidays in … from …", so matching it (or the
 * language) would let "fr", "in" or "en" match the whole list.
 */
const templateOption = (template: PublicHolidayTemplate): SearchableOption => ({
  value: template.id,
  label: templateDisplayName(template),
  keywords: [template.countryName, template.countryCode, template.regionName, template.regionCode]
    .filter(Boolean)
    .join(" "),
  icon: <CountryFlag countryCode={template.countryCode} />,
});

type Props = {
  templates: PublicHolidayTemplate[];
  value: string;
  onChange: (templateId: string) => void;
  disabled?: boolean;
  id?: string;
};

export const PublicHolidayTemplatePicker: FC<Props> = ({ templates, value, onChange, disabled = false, id }) => {
  const t = useTranslations("timeOff");
  return (
    <SearchableSelect
      id={id}
      options={templates.map(templateOption)}
      value={value || null}
      onChange={(templateId) => onChange(templateId ?? "")}
      placeholder={t("publicHolidays.picker.placeholder")}
      emptyLabel={t("publicHolidays.picker.none")}
      clearable={false}
      disabled={disabled}
    />
  );
};
