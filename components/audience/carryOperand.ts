import { isListOperator, isValuelessOperator, type AudienceOperator } from "./fieldCatalog";

type Operand = { value: string; valueTo: string; values: string[] };

/**
 * What a condition keeps when its operator changes: the values already picked, where the new operator takes them.
 * Switching "including sub-units" off must not empty the condition, or applying it drops the filter.
 */
export function carryOperand(from: Operand, op: AudienceOperator): Operand {
  if (isValuelessOperator(op)) return { value: "", valueTo: "", values: [] };
  const picked = from.values.length > 0 ? from.values : from.value.trim() ? [from.value] : [];
  if (isListOperator(op)) return { value: "", valueTo: "", values: picked };
  if (op === "between") return { value: from.value, valueTo: from.valueTo, values: [] };
  return { value: picked.length === 1 ? picked[0] : "", valueTo: "", values: [] };
}
