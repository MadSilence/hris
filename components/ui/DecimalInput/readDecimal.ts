/**
 * A number typed in the page's language, as the plain "1200.5" a value is stored as. A native number field follows the
 * browser's language instead of the page's and drops a Russian decimal comma without a word, so "1200,5" became 12005.
 * Text that is not a number comes back as typed, for the field's own check to refuse.
 */
export const readDecimal = (text: string, decimalSeparator: string): string => {
  const typed = text.trim();
  let s = typed.replace(/[\s  ']/g, "");
  if (decimalSeparator === ",") {
    s = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  } else {
    s = s.replace(/,/g, "");
  }
  return /^-?\d+(\.\d+)?$/.test(s) ? s : typed;
};

/** The separator the page's language writes before the fraction. */
export const decimalSeparatorOf = (locale: string | undefined): string =>
  new Intl.NumberFormat(locale).formatToParts(1.5).find((p) => p.type === "decimal")?.value ?? ".";
