/**
 * A currency money may be written in, as `GET /currencies` serves it (SALARY_DESIGN.md § 3.6): its ISO 4217 code and
 * how many decimals it has. No name — the screen names each code in the reader's language with `Intl.DisplayNames`.
 * The list lives once, on the backend: RUB and the codes that are not money are never in it (SA8).
 */
export type AllowedCurrency = {
  code: string;
  minorDigits: number;
};
