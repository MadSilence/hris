/**
 * What only the drawn answer uses: a photo's address, and the filters a list's "Open in People" repeats. The model has
 * no use for them and every row would pay for them.
 */
const FOR_THE_ANSWER_ONLY = new Set(["avatarUrl", "appliedFilters"]);

export const withoutFaces = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(withoutFaces);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).filter(([key]) => !FOR_THE_ANSWER_ONLY.has(key)).map(([key, v]) => [key, withoutFaces(v)]),
  );
};
