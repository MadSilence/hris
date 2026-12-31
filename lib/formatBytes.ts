import { displayLocale } from "@/lib/date";

/** A file size in human-readable form: `900 B`, `1.5 KB`, `12 MB` — one decimal below 10 units, whole above. */
export function formatBytes(bytes: number, locale: string | undefined = displayLocale()): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, index);

  const digits = value >= 10 || index === 0 ? 0 : 1;
  const number = new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false });
  return `${number.format(value)} ${units[index]}`;
}
