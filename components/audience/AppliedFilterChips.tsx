"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { useAccess } from "@/components/auth/useAccess";
import { canAccess } from "@/models/access";
import { catalogGate, usePeopleListFilter } from "@/components/audience/peopleListFilter";
import { buildAudienceFields, operatorWordKey, type AudienceField } from "@/components/audience/fieldCatalog";
import { optionChip } from "@/components/audience/optionChip";
import { FittedNames } from "@/components/ui/FittedNames";
import { useFilterValueLabel } from "@/components/audience/hooks/useFilterValueLabel";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { cn } from "@/lib/cn";

/** How many applied conditions show as chips before "+N more", unless a toolbar asks for fewer. */
export const APPLIED_CHIPS_SHOWN = 3;

const chipClasses =
  "inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill border border-field bg-card text-label text-tertiary";

/** The pill of one thing that is chosen, with its ×. `onOpen` makes the words a button: a press opens what chose it. */
export const AppliedChip: React.FC<{ removeLabel: string; onRemove: () => void; onOpen?: () => void; children: React.ReactNode }> = ({
  removeLabel,
  onRemove,
  onOpen,
  children,
}) => (
  <span className={cn(chipClasses, "pr-2 pl-3")}>
    {onOpen ? (
      <button type="button" onClick={onOpen} className="inline-flex items-center gap-1.5 rounded-pill outline-none focus-visible:shadow-focus">
        {children}
      </button>
    ) : (
      children
    )}
    <button
      type="button"
      onClick={onRemove}
      aria-label={removeLabel}
      className="flex rounded-pill text-tertiary outline-none hover:text-secondary focus-visible:shadow-focus"
    >
      <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
    </button>
  </span>
);

/**
 * One applied condition in a toolbar: field, value, then ×. Not a `FilterChip` (a choice that is on or off): this says
 * what narrows the list and takes it off. An operator other than "is" is said between the two ("Office is not Vilnius").
 */
export const AppliedFilterChip: React.FC<{
  filter: FilterDTO;
  field: AudienceField | null;
  dto: FieldDTO | null;
  onRemove: () => void;
  onOpen?: () => void;
  /** Set to show a leading mark, such as a policy's `PolicyMarker`. */
  icon?: React.ReactNode;
  /** The fields are still on their way, so an unknown one is not said to be deleted yet. */
  loading?: boolean;
}> = ({ filter, field, dto, onRemove, onOpen, icon, loading = false }) => {
  const t = useTranslations("access");
  const value = useFilterValueLabel(field, dto, filter);
  const unknown = loading ? "…" : t("audience.filter.goneField");
  const fieldLabel = field?.label ?? dto?.label ?? (filter.field.startsWith("attr:") ? unknown : filter.field);
  const ids = filter.values?.length ? filter.values : filter.value ? [filter.value] : [];
  const chips = ids.map((id) => optionChip(dto, id));
  const plainIs = filter.op === "eq" || filter.op === "in";
  return (
    <AppliedChip removeLabel={t("audience.filter.removeChip", { field: fieldLabel })} onRemove={onRemove} onOpen={onOpen}>
      <span>
        {fieldLabel}
        {plainIs ? null : ` ${t(`audience.operatorWords.${operatorWordKey(filter.op, filter.field)}`)}`}
      </span>
      {icon}
      {chips.length > 0 && chips.every(Boolean) ? (
        <FittedNames labels={ids} chips={chips} className="max-w-48" />
      ) : value ? (
        <span className="max-w-48 truncate font-medium text-primary">{value}</span>
      ) : null}
      {operatorWordKey(filter.op, filter.field) === "in_subtree" ? <span>{t("audience.filter.withSubUnits")}</span> : null}
    </AppliedChip>
  );
};

/** The conditions in force beside the Filter button: the first few as chips, then "+N more" (opens the filter), then "Clear all". */
export const AppliedFilterChips: React.FC<{
  fields: FieldDTO[] | undefined;
  value: FilterDTO[];
  onChange: (next: FilterDTO[]) => void;
  /** "+N more" — opens the filter's popover. */
  onShowAll: () => void;
  /** The "+N more" chip is pressed in while the popover it opened is open. */
  showingAll?: boolean;
  /**
   * How many chips before "+N more" — three by default. A crowded toolbar asks for fewer so it keeps one line (the
   * calendar's); zero folds every condition into "+N more".
   */
  shown?: number;
}> = ({ fields, value, onChange, onShowAll, showingAll = false, shown = APPLIED_CHIPS_SHOWN }) => {
  const t = useTranslations("access");
  const { access } = useAccess();
  const inPeopleList = usePeopleListFilter();
  const catalog = React.useMemo(
    () => buildAudienceFields(fields, catalogGate(inPeopleList, (resource) => canAccess({ access, resource, action: "VIEW" }))),
    [fields, access, inPeopleList],
  );
  if (value.length === 0) return null;
  const limit = Math.max(0, shown);
  const hidden = value.length - limit;

  return (
    <>
      {value.slice(0, limit).map((filter, i) => (
        <AppliedFilterChip
          key={`${filter.field}-${i}`}
          filter={filter}
          field={catalog.find((f) => f.key === filter.field) ?? null}
          dto={fields?.find((f) => f.id === filter.field) ?? null}
          loading={!fields}
          onRemove={() => onChange(value.filter((_, j) => j !== i))}
        />
      ))}
      {hidden > 0 && (
        <button
          type="button"
          onClick={onShowAll}
          className={cn(
            chipClasses,
            "px-3 font-medium text-primary outline-none hover:border-strong focus-visible:border-accent focus-visible:shadow-focus",
            showingAll && "border-accent shadow-focus",
          )}
        >
          {t("audience.filter.more", { count: hidden })}
        </button>
      )}
      <Button type="button" variant="ghost" size="sm" onClick={() => onChange([])}>
        {t("audience.filter.clearAll")}
      </Button>
    </>
  );
};
