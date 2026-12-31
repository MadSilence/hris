import type { FilterDTO } from "@/models/user/fields";
import { isListOperator, isNegativeOperator, isValuelessOperator, type AudienceOperator } from "@/components/audience/fieldCatalog";

/** One condition while it is being written; it becomes a filter only once it is complete. */
export type ConditionRow = {
  id: number;
  key: string;
  op: AudienceOperator | null;
  value: string;
  valueTo: string;
  values: string[];
  includeEmpty: boolean;
};

export const isMultiOp = (op: AudienceOperator | null): boolean => isListOperator(op);
export const isRangeOp = (op: AudienceOperator | null): boolean => op === "between";

let seq = 1;
export const nextRowId = (): number => seq++;

export const blankRow = (): ConditionRow => ({
  id: nextRowId(),
  key: "",
  op: null,
  value: "",
  valueTo: "",
  values: [],
  includeEmpty: false,
});

export const rowComplete = (r: ConditionRow): boolean => {
  if (!r.key || !r.op) return false;
  if (isValuelessOperator(r.op)) return true;
  if (isMultiOp(r.op)) return r.values.length > 0;
  if (isRangeOp(r.op)) return r.value.trim().length > 0 && r.valueTo.trim().length > 0;
  return r.value.trim().length > 0;
};

export const rowToFilter = (r: ConditionRow): FilterDTO => {
  const op = r.op as AudienceOperator;
  // Only an exclusion carries `includeEmpty`, so a positive filter's payload stays as it always was.
  const base: FilterDTO = isNegativeOperator(op) ? { field: r.key, op, includeEmpty: r.includeEmpty } : { field: r.key, op };
  if (isValuelessOperator(op)) return base;
  if (isMultiOp(op)) return { ...base, values: r.values };
  if (isRangeOp(op)) return { ...base, value: r.value, valueTo: r.valueTo };
  return { ...base, value: r.value };
};

export const filterToRow = (f: FilterDTO): ConditionRow => ({
  id: nextRowId(),
  key: f.field,
  op: f.op,
  value: f.value ?? "",
  valueTo: f.valueTo ?? "",
  values: f.values ?? [],
  includeEmpty: f.includeEmpty === true,
});
