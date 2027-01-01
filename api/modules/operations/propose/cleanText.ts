/** A model's line as a field holds it: one line, no longer than the field takes. */
export const cleanText = (value: string | undefined, max = Infinity): string => (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/** An empty line is a field left empty. */
export const orNull = (value: string): string | null => (value === "" ? null : value);
