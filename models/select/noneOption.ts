/**
 * The "no value" option in a Select. Radix `Select` cannot hold an empty string, hence the sentinel; what the reader
 * sees is the word `None`.
 */
export const NONE_VALUE = "none";

/** The label's key in `common`. */
export const NONE_LABEL_KEY = "values.none" as const;
