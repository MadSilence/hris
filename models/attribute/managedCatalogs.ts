import { compareNames } from "@/lib/compareNames";
import { displayLocale } from "@/lib/date";
import { AttributeType } from "@/models/attribute/AttributeType";

/** Managed option-sets: SELECT-like attributes whose choices come from a system catalog
 *  (ISO countries/languages, IANA timezones, ISO currencies) rather than per-attribute options.
 *  We store the human-readable label (country stores the name, currency stores the code, etc.) so
 *  every surface (profile, table, filter) shows it consistently without any resolution step. */

export type CatalogOption = { value: string; label: string };

const MANAGED_TYPES = new Set<AttributeType>([
  AttributeType.COUNTRY,
  AttributeType.LANGUAGE,
  AttributeType.TIMEZONE,
  AttributeType.CURRENCY,
]);

export const isManagedCatalogType = (t: AttributeType): boolean => MANAGED_TYPES.has(t);

// ISO 3166-1 alpha-2 country codes (labels resolved via Intl.DisplayNames).
const COUNTRY_CODES =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(
    " ",
  );

// Common ISO 639-1 language codes (labels resolved via Intl.DisplayNames).
const LANGUAGE_CODES =
  "aa ab af am ar as az be bg bm bn bo bs ca cs cy da de dv dz ee el en eo es et eu fa ff fi fo fr fy ga gd gl gu gv ha he hi hr ht hu hy id ig is it ja jv ka kk kl km kn ko ks ku kw ky lb lg ln lo lt lu lv mg mi mk ml mn mr ms mt my nb nd ne nl nn no om or pa pl ps pt qu rm rn ro ru rw sd se sg si sk sl sn so sq sr ss st su sv sw ta te tg th ti tk tl tn to tr ts tt ug uk ur uz ve vi wo xh yi yo zh zu".split(
    " ",
  );

/**
 * The stored value is the English name — it is what profiles already hold and what filters compare — and only
 * the label is in the reader's language: company data is not translated, the product's
 * own names are.
 */
function displayName(type: "region" | "language" | "currency", code: string, locale = "en"): string | null {
  try {
    return new Intl.DisplayNames([locale], { type }).of(code) ?? null;
  } catch {
    return null;
  }
}

function supportedValues(kind: "currency" | "timeZone"): string[] {
  try {
    const fn = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] })
      .supportedValuesOf;
    return fn ? fn(kind) : [];
  } catch {
    return [];
  }
}

/**
 * Codes that are never money: RUB, the precious metals, units of account, fund and
 * testing codes. The currency options leave them out even before the backend's list has arrived — the backend refuses
 * them on write either way, and the list it serves (`setAllowedCurrencies`) is what the options are once it is here.
 */
const NEVER_MONEY = new Set([
  "RUB", "XAU", "XAG", "XPT", "XPD", "XDR", "XSU", "XUA", "XBA", "XBB", "XBC", "XBD", "XTS", "XXX",
  "BOV", "CHE", "CHW", "CLF", "COU", "MXV", "USN", "UYI", "UYW",
]);

/** The backend's list of currencies money may be written in (`GET /currencies`), once it has been read. */
let allowedCurrencyCodes: string[] | null = null;

/** Hands the catalogue the served list (`useAllowedCurrencies`); the currency options are rebuilt from it. */
export function setAllowedCurrencies(codes: string[]): void {
  allowedCurrencyCodes = codes.filter((c) => !NEVER_MONEY.has(c));
  for (const key of [...cache.keys()]) if (key.startsWith(`${AttributeType.CURRENCY}:`)) cache.delete(key);
}

function currencyCodes(): string[] {
  if (allowedCurrencyCodes && allowedCurrencyCodes.length > 0) return allowedCurrencyCodes;
  const codes = supportedValues("currency").filter((c) => !NEVER_MONEY.has(c));
  return codes.length > 0 ? codes : ["USD", "EUR", "GBP"];
}

function dedupeSort(options: CatalogOption[]): CatalogOption[] {
  const seen = new Set<string>();
  const out: CatalogOption[] = [];
  for (const o of options) {
    if (!o.value || seen.has(o.value)) continue;
    seen.add(o.value);
    out.push(o);
  }
  return out.sort((a, b) => compareNames(a.label, b.label));
}

const labelLocale = (language?: string): string => displayLocale(language) ?? "en";

/** Per type and per language: the labels follow the reader's language, the values never move. */
const cache = new Map<string, CatalogOption[]>();

function buildOptions(type: AttributeType, language?: string): CatalogOption[] {
  switch (type) {
    case AttributeType.COUNTRY:
      return dedupeSort(
        COUNTRY_CODES.map((c) => {
          const name = displayName("region", c) ?? c;
          return { value: name, label: displayName("region", c, labelLocale(language)) ?? name };
        }),
      );
    case AttributeType.LANGUAGE:
      return dedupeSort(
        // A browser without a name for a language answers with its code; the name is what is stored, so it is left out.
        LANGUAGE_CODES.flatMap((c) => {
          const name = displayName("language", c);
          if (!name || name === c) return [];
          return [{ value: name, label: displayName("language", c, labelLocale(language)) ?? name }];
        }),
      );
    case AttributeType.TIMEZONE: {
      const zones = supportedValues("timeZone");
      const list = zones.length > 0 ? zones : ["UTC"];
      return dedupeSort(list.map((z) => ({ value: z, label: z })));
    }
    case AttributeType.CURRENCY: {
      return dedupeSort(
        currencyCodes().map((code) => {
          const name = displayName("currency", code);
          return { value: code, label: name ? `${code} — ${name}` : code };
        }),
      ).sort((a, b) => a.value.localeCompare(b.value));
    }
    default:
      return [];
  }
}

/** Countries kept by code (an address), named in the reader's language. */
export function countryOptions(language?: string): CatalogOption[] {
  return COUNTRY_CODES.map((code) => ({ value: code, label: countryName(code, language) }))
    .sort((a, b) => compareNames(a.label, b.label));
}

export const countryName = (code: string, language?: string): string =>
  displayName("region", code, labelLocale(language)) ?? code;

/**
 * Options for a managed catalog type (cached). Empty for non-managed types. `language` is the page's
 * (`useDisplayLanguage()`) — pass it during render, so the server writes the same labels as the browser.
 */
export function getCatalogOptions(type: AttributeType, language?: string): CatalogOption[] {
  if (!isManagedCatalogType(type)) return [];
  const key = `${type}:${labelLocale(language)}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const built = buildOptions(type, language);
  cache.set(key, built);
  return built;
}

/**
 * A stored country or language read in the reader's language: the
 * value stays as typed, and when it is one of the catalogue's names its label is shown instead. A value that matches
 * nothing — typed by hand, or imported — reads as it was written. No migration: the stored English name is the key.
 */
/** The ISO code of a stored country — its English name — for its flag; a name outside the catalogue has none. */
export const countryCodeOf = (name: string): string | null => {
  codesByName ??= new Map(COUNTRY_CODES.map((code) => [displayName("region", code) ?? code, code]));
  return codesByName.get(name) ?? null;
};
let codesByName: Map<string, string> | undefined;

/** The code of a country written either way it is stored: as a code (a home address) or as its English name. */
export const countryCode = (stored: string): string | null => {
  const value = stored.trim();
  return COUNTRY_CODES.includes(value) ? value : countryCodeOf(value);
};

export function catalogLabel(type: AttributeType, value: string, language?: string): string {
  if (type !== AttributeType.COUNTRY && type !== AttributeType.LANGUAGE) return value;
  if (type === AttributeType.COUNTRY && COUNTRY_CODES.includes(value)) return countryName(value, language);
  return getCatalogOptions(type, language).find((o) => o.value === value)?.label ?? value;
}
