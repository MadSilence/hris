import type { DateFormatter } from "@/lib/date";

/** The day a DATE value holds, at midnight UTC; null when it is not one. */
export function attributeDay(raw: unknown): Date | null {
  if (!raw) return null;

  if (typeof raw === "string") {
    const dmy = raw.trim();

    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dmy);

    if (m) {
      const y = Number(m[1]);
      const mo = Number(m[2]) - 1;
      const da = Number(m[3]);

      return new Date(Date.UTC(y, mo, da));
    }

    const d = new Date(dmy);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  const d = new Date(raw as string | number | Date);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** A DATE value in words, without its year when the field hides it. */
export function formatAttributeDay(raw: unknown, hideYear: boolean, formatDisplayDate: DateFormatter): string {
  const d = attributeDay(raw);
  if (!d) return String(raw ?? "");
  // The day itself, never the moment it began in UTC: west of Greenwich that moment is the day before.
  // Read, not scanned: "22 Jan 1965", never "22.01.1965".
  return formatDisplayDate(typeof raw === "string" ? raw : d, { hideYear, style: "medium" });
}
