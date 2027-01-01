import type { FilterDTO } from "@/models/user/fields";
import { isListOperator, isNegativeOperator, isValuelessOperator, type AudienceField, type AudienceOperator } from "@/components/audience/fieldCatalog";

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

/** What is typed in a number field and is no number yet ("1,", "abc") is a condition not finished. */
const numbersRead = (r: ConditionRow): boolean =>
  !r.op || isValuelessOperator(r.op) || [r.value, ...(isRangeOp(r.op) ? [r.valueTo] : [])].every((v) => /^-?\d+(\.\d+)?$/.test(v.trim()));

/** {@link rowComplete}, with the value read as its field takes it; a field the reader may not see is taken as it is. */
export const rowFinished = (r: ConditionRow, field: AudienceField | null | undefined): boolean =>
  rowComplete(r) && (field?.valueSource !== "number" || numbersRead(r));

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
