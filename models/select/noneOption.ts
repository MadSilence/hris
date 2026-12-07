/**
 * The "no value" option in a Select. Radix `Select` cannot hold an empty string, hence the sentinel; what the reader
 * sees is the word `None`.
 */
export const NONE_VALUE = "none";

/** The label's key in `common`. */
export const NONE_LABEL_KEY = "values.none" as const;

/** `null` for the sentinel, the value otherwise — for reading a Select back into a request. */
export const valueOrNone = <T extends string>(value: string): T | null =>
  value === NONE_VALUE ? null : (value as T);

/** The inverse, for seeding a Select from a nullable value. */
export const noneOrValue = (value: string | null | undefined): string => value ?? NONE_VALUE;
