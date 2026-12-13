/**
 * A NUMBER attribute as every screen writes it: in the reader's language, with the decimals it was declared with — a
 * value declared to two decimals reads 1 200,50 on a Russian page and 1,200.50 on an English one.
 */
export const formatAttributeNumber = (value: number, decScale: number | null | undefined, locale: string | undefined): string =>
  new Intl.NumberFormat(
    locale,
    decScale != null ? { minimumFractionDigits: decScale, maximumFractionDigits: decScale } : undefined,
  ).format(value);
