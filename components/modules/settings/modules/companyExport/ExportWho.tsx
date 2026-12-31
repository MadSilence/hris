"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { CompanyExportDTO } from "@/api/modules/companyExport/dto";
import { buildAudienceFields } from "@/components/audience/fieldCatalog";
import { useFilterValueLabel } from "@/components/audience/hooks/useFilterValueLabel";
import { useUserFields } from "@/components/hooks/useUserFields";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { TruncatedText } from "@/components/ui/DataTable/TruncatedText";

/** One condition's value, handed up as text: the cell needs the whole line to cut and to show. */
const Value: React.FC<{ filter: FilterDTO; fields: FieldDTO[] | undefined; onLabel: (label: string) => void }> = ({ filter, fields, onLabel }) => {
  const field = React.useMemo(() => buildAudienceFields(fields).find((one) => one.key === filter.field) ?? null, [fields, filter.field]);
  const dto = fields?.find((one) => one.id === filter.field) ?? null;
  const label = useFilterValueLabel(field, dto, filter) || field?.label || "";
  React.useEffect(() => onLabel(label), [label, onLabel]);
  return null;
};

/** Whom a file is about: "Everyone", or what its filter names — "Design · Vilnius". */
export const ExportWho: React.FC<{ row: CompanyExportDTO }> = ({ row }) => {
  const t = useTranslations("companyExport");
  const fields = useUserFields();
  const [labels, setLabels] = React.useState<Record<number, string>>({});
  const put = React.useCallback(
    (index: number, label: string) => setLabels((before) => (before[index] === label ? before : { ...before, [index]: label })),
    [],
  );
  const filters = row.filters ?? [];
  const text = !row.filtered
    ? t("everyone")
    : filters.map((_, index) => labels[index]).filter(Boolean).join(" · ") || t("somePeople");
  return (
    <>
      {row.filtered && filters.map((filter, index) => <IndexedValue key={index} index={index} filter={filter} fields={fields.data} put={put} />)}
      <TruncatedText text={text} className="block" />
    </>
  );
};

const IndexedValue: React.FC<{ index: number; filter: FilterDTO; fields: FieldDTO[] | undefined; put: (index: number, label: string) => void }> = ({
  index, filter, fields, put,
}) => {
  const onLabel = React.useCallback((label: string) => put(index, label), [index, put]);
  return <Value filter={filter} fields={fields} onLabel={onLabel} />;
};
