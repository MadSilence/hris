import type { Attribute } from "@/models/attribute/Attribute";
import { optionValueId, optionValueLabel, sameOptionId } from "@/models/attribute/attributeValue";

/** A picked option as the catalogue has it: the value carries no colour, so the option is looked up by its id. */
export function resolveSingleOption(
  attribute: Attribute,
  raw: unknown,
): { label: string | null; color: string | null | undefined } {
  if (raw == null) return { label: null, color: undefined };
  const id = optionValueId(raw) ?? String(raw);
  const found = attribute.options?.find((o) => sameOptionId(o.id, id));

  // An id with no option behind it — deleted after the value was written — shows the label it was
  // read with, or the id itself: the value exists, and pretending otherwise loses it silently.
  return { label: found?.value ?? optionValueLabel(raw), color: found?.color };
}

export function resolveMultiOptions(
  attribute: Attribute,
  raw: unknown,
): Array<{ key: string; label: string; color?: string | null }> {
  const arr = raw == null ? [] : Array.isArray(raw) ? raw : [raw];

  return arr.map((val) => {
    const id = optionValueId(val) ?? String(val);
    const found = attribute.options?.find((o) => sameOptionId(o.id, id));
    return found
      ? { key: found.id, label: found.value, color: found.color }
      : { key: id, label: optionValueLabel(val) ?? id };
  });
}
