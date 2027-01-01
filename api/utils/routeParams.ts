const LONGEST_TEXT = 200;

/** A text parameter as it may reach Java: trimmed and cut, null when there is nothing in it. */
export const textOf = (value: string | null): string | null => {
  const text = value?.trim() ?? "";
  return text ? text.slice(0, LONGEST_TEXT) : null;
};
