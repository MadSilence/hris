import type { FilterDTO } from "@/models/user/fields";
import type { PayPeriodQuery, SalaryPageQuery } from "@/models/salary";

/**
 * The Salary page's read routes take their question as query parameters — `q`, `filters` (the People table's filter
 * rows, JSON), `currency`, and for the Pay period tab `period` (or `periodStart`: a period's first day). `group` and `basis` are the
 * screen's (grouping and Month / Year are drawn in the browser) and are accepted and ignored. A POST with the same
 * fields as a JSON body is accepted too, for filters too long for a URL.
 */
const text = (value: string | null): string | null => {
  const t = value?.trim() ?? "";
  return t ? t.slice(0, 200) : null;
};

const filtersOf = (value: string | null): FilterDTO[] | null => {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as FilterDTO[]) : null;
  } catch {
    return null;
  }
};

const dateOf = (value: string | null): string | null => (value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null);

export const pageQueryOf = (params: URLSearchParams): SalaryPageQuery => ({
  q: text(params.get("q")),
  filters: filtersOf(params.get("filters")),
  currency: text(params.get("currency")),
});

export const payPeriodQueryOf = (params: URLSearchParams): PayPeriodQuery => ({
  ...pageQueryOf(params),
  periodStart: dateOf(params.get("period") ?? params.get("periodStart")),
});

export const periodOf = (params: URLSearchParams): string | null =>
  dateOf(params.get("period") ?? params.get("periodStart"));

export const yearOf = (params: URLSearchParams): number | null => {
  const raw = params.get("year");
  if (!raw || !/^\d{4}$/.test(raw)) return null;
  return Number(raw);
};
