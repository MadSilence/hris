"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { isValuelessOperator, operatorWordKey, type AudienceField } from "@/components/audience/fieldCatalog";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { ConditionGroup } from "@/components/audience/ConditionChrome";
import type { Segment } from "@/models/segment/Segment";
import { JoinerLine } from "./ConditionTreeEditor";
import { rowToFilter, type ConditionRow } from "@/components/audience/conditionRow";
import { treeFromSegment } from "./segmentRows";
import { useFilterValueLabel } from "@/components/audience/hooks/useFilterValueLabel";

/**
 * Conditions in read mode: no inputs — a card per condition, "and" or "or" between them, inside the outlined group, a
 * nested group dashed.
 */
export const ConditionSummaryList: React.FC<{ segment: Segment | null | undefined; catalog: AudienceField[]; dtos: FieldDTO[] }> = ({
  segment,
  catalog,
  dtos,
}) => {
  const t = useTranslations("automationsSettings");
  const { tree } = treeFromSegment(segment ?? null);
  if (tree.items.length === 0) return <p className="text-body text-secondary">{t("conditions.none")}</p>;
  const card = (row: ConditionRow) => <ConditionSummaryCard key={row.id} filter={rowToFilter(row)} catalog={catalog} dtos={dtos} />;
  return (
    <ConditionGroup>
      {tree.items.map((item, i) => (
        <React.Fragment key={item.kind === "row" ? `r${item.row.id}` : `g${item.group.id}`}>
          {i > 0 && <JoinerLine joiner={tree.joiner} />}
          {item.kind === "row" ? (
            card(item.row)
          ) : (
            <ConditionGroup nested>
              {item.group.rows.map((row, k) => (
                <React.Fragment key={row.id}>
                  {k > 0 && <JoinerLine joiner={item.group.joiner} />}
                  {card(row)}
                </React.Fragment>
              ))}
            </ConditionGroup>
          )}
        </React.Fragment>
      ))}
    </ConditionGroup>
  );
};

/** A field of the company's own that no list knows is deleted or hidden — said once the fields are here to tell. */
export const unknownField = (id: string, dtos: FieldDTO[], t: (key: "conditions.goneField") => string): string => {
  if (!id.startsWith("attr:")) return id;
  return dtos.length === 0 ? "…" : t("conditions.goneField");
};

const ConditionSummaryCard: React.FC<{ filter: FilterDTO; catalog: AudienceField[]; dtos: FieldDTO[] }> = ({ filter, catalog, dtos }) => {
  const t = useTranslations("automationsSettings");
  const field = catalog.find((c) => c.key === filter.field) ?? null;
  const dto = dtos.find((d) => d.id === filter.field) ?? null;
  return (
    <div className="flex flex-col gap-0.5 rounded-popover bg-mist px-3 py-2">
      <span className="text-hint text-tertiary">{field?.label ?? dto?.label ?? unknownField(filter.field, dtos, t)}</span>
      <ConditionSentence filter={filter} field={field} dto={dto} />
    </div>
  );
};

/** The value as a sentence says it; "a person" for somebody the reader may not read. */
const useValueWords = (field: AudienceField | null, dto: FieldDTO | null, filter: FilterDTO): string => {
  const t = useTranslations("automationsSettings");
  const value = useFilterValueLabel(field, dto, filter, { joining: "or" });
  return value || (field?.valueSource === "people" && !isValuelessOperator(filter.op) ? t("conditions.aPerson") : "");
};

/** "is **Poland or Lithuania**" — the operator plain, the value in 500. */
export const ConditionSentence: React.FC<{ filter: FilterDTO; field: AudienceField | null; dto: FieldDTO | null }> = ({
  filter,
  field,
  dto,
}) => {
  const t = useTranslations("automationsSettings");
  const value = useValueWords(field, dto, filter);
  return (
    <span className="text-body text-primary">
      {t.rich("conditions.sentence", {
        op: t(`operator.${operatorWordKey(filter.op, filter.field)}`),
        value,
        b: (chunks) => <span className="font-medium">{chunks}</span>,
      })}
    </span>
  );
};

/** One condition on a line, in words: "Department is Engineering". */
export const ConditionLine: React.FC<{ filter: FilterDTO; catalog: AudienceField[]; dtos: FieldDTO[] }> = ({ filter, catalog, dtos }) => {
  const t = useTranslations("automationsSettings");
  const field = catalog.find((c) => c.key === filter.field) ?? null;
  const dto = dtos.find((d) => d.id === filter.field) ?? null;
  const value = useValueWords(field, dto, filter);
  return <>{t("conditions.line", { field: field?.label ?? dto?.label ?? unknownField(filter.field, dtos, t), op: t(`operator.${operatorWordKey(filter.op, filter.field)}`), value })}</>;
};
