"use client";

import { FC, useMemo } from "react";
import { useTranslations } from "next-intl";
import { useAccess } from "@/components/auth/useAccess";
import { canAccess } from "@/models/access";
import { buildAudienceFields, operatorWordKey, type AudienceField } from "@/components/audience/fieldCatalog";
import { useFilterValueLabel } from "@/components/audience/hooks/useFilterValueLabel";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";

export const shareChipClass =
  "inline-flex h-8 items-center gap-1.5 rounded-pill border border-field bg-card px-3 text-label font-normal text-tertiary";

/** The picked view's pill in the summary. */
export const ShareViewPill: FC<{ name: string }> = ({ name }) => (
  <span className="inline-flex h-8 items-center rounded-pill bg-accent-subtle px-3 text-label font-semibold text-accent-text">
    {name}
  </span>
);

/** Every condition of the link, read only — "Team **Design**" — named through the reader's own field catalogue. */
export const ShareFilterChips: FC<{ fields: FieldDTO[] | undefined; filters: FilterDTO[] }> = ({ fields, filters }) => {
  const { access } = useAccess();
  const catalog = useMemo(
    () => buildAudienceFields(fields, (resource) => canAccess({ access, resource, action: "VIEW" })),
    [fields, access],
  );
  return (
    <>
      {filters.map((filter, i) => (
        <ShareFilterChip
          key={`${filter.field}-${i}`}
          filter={filter}
          field={catalog.find((f) => f.key === filter.field) ?? null}
          dto={fields?.find((f) => f.id === filter.field) ?? null}
        />
      ))}
    </>
  );
};

/** One condition as the link keeps it: "Team **Design**", read only. */
export const ShareFilterChip: FC<{ filter: FilterDTO; field: AudienceField | null; dto: FieldDTO | null }> = ({
  filter,
  field,
  dto,
}) => {
  const tAccess = useTranslations("access");
  const value = useFilterValueLabel(field, dto, filter);
  const plainIs = filter.op === "eq" || filter.op === "in";
  return (
    <span className={shareChipClass}>
      {field?.label ?? filter.field}
      {plainIs ? null : ` ${tAccess(`audience.operatorWords.${operatorWordKey(filter.op, filter.field)}`)}`}
      <b className="max-w-40 truncate font-medium text-primary">{value}</b>
      {operatorWordKey(filter.op, filter.field) === "in_subtree" ? ` ${tAccess("audience.filter.withSubUnits")}` : null}
    </span>
  );
};
