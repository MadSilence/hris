/**
 * The time zones a person is offered: a short sample, one or two per offset, and every other zone once they type. The
 * value is a real zone, never a bare offset — a fixed offset ignores daylight saving.
 */
import { compareNames } from "@/lib/compareNames";

/** One representative zone per offset, roughly west to east, chosen for population. */
const OFFERED_ZONES = [
  "Pacific/Midway",
  "Pacific/Honolulu",
  "America/Anchorage",
  "America/Los_Angeles",
  "America/Phoenix",
  "America/Denver",
  "America/Mexico_City",
  "America/Chicago",
  "America/Bogota",
  "America/New_York",
  "America/Halifax",
  "America/Sao_Paulo",
  "America/Argentina/Buenos_Aires",
  "Atlantic/Azores",
  "UTC",
  "Europe/London",
  "Europe/Lisbon",
  "Africa/Lagos",
  "Europe/Berlin",
  "Europe/Madrid",
  "Europe/Paris",
  "Europe/Warsaw",
  "Africa/Cairo",
  "Africa/Johannesburg",
  "Europe/Athens",
  "Europe/Kyiv",
  "Asia/Jerusalem",
  "Europe/Istanbul",
  "Europe/Moscow",
  "Africa/Nairobi",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Bangkok",
  "Asia/Jakarta",
  "Asia/Shanghai",
  "Asia/Singapore",
  "Asia/Manila",
  "Australia/Perth",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Australia/Brisbane",
  "Australia/Sydney",
  "Pacific/Auckland",
  "Pacific/Fiji",
] as const;

/** Browsers list some zones by a name their city no longer goes by; the value is today's, the old one still finds it. */
const RENAMED: Record<string, string> = {
  "Africa/Asmera": "Africa/Asmara",
  "America/Buenos_Aires": "America/Argentina/Buenos_Aires",
  "America/Catamarca": "America/Argentina/Catamarca",
  "America/Coral_Harbour": "America/Atikokan",
  "America/Cordoba": "America/Argentina/Cordoba",
  "America/Godthab": "America/Nuuk",
  "America/Indianapolis": "America/Indiana/Indianapolis",
  "America/Jujuy": "America/Argentina/Jujuy",
  "America/Louisville": "America/Kentucky/Louisville",
  "America/Mendoza": "America/Argentina/Mendoza",
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Katmandu": "Asia/Kathmandu",
  "Asia/Rangoon": "Asia/Yangon",
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Atlantic/Faeroe": "Atlantic/Faroe",
  "Europe/Kiev": "Europe/Kyiv",
  "Pacific/Enderbury": "Pacific/Kanton",
  "Pacific/Ponape": "Pacific/Pohnpei",
  "Pacific/Truk": "Pacific/Chuuk",
};
const OLD_NAME = new Map(Object.entries(RENAMED).map(([old, name]) => [name, old]));

/** The zone under today's name. */
export const currentZoneName = (zone: string): string => RENAMED[zone] ?? zone;

/** Every zone the browser knows; none on one too old to say, which leaves the short sample. */
const everyZone = (): string[] =>
  typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone").map(currentZoneName) : [];

export type TimeZoneChoice = {
  /** A real IANA zone — what gets stored, so daylight saving keeps working. */
  zone: string;
  /** `Warsaw, UTC+01:00` — the city first, as people look a zone up by it. */
  label: string;
  /** Minutes east of UTC right now, for sorting. */
  offsetMinutes: number;
  /** What a search should match beyond the label: the region, and the offset without punctuation. */
  keywords: string;
  /** Not in the short sample: listed only once something is typed. */
  searchOnly: boolean;
};

/** `+01:00` as the zone stands **today** — so a zone on summer time reads as its summer offset. */
export const offsetOf = (zone: string): { text: string; minutes: number } => {
  try {
    const formatted = new Intl.DateTimeFormat("en-GB", { timeZone: zone, timeZoneName: "longOffset" })
      .formatToParts(new Date())
      .find((part) => part.type === "timeZoneName")?.value;

    // Intl writes plain "GMT" for zero rather than "GMT+00:00".
    const sign = formatted?.includes("-") ? -1 : 1;
    const digits = formatted?.match(/(\d{2}):(\d{2})/);
    const minutes = digits ? sign * (Number(digits[1]) * 60 + Number(digits[2])) : 0;

    const absolute = Math.abs(minutes);
    const text = `${minutes < 0 ? "-" : "+"}${pad2(Math.floor(absolute / 60))}:${pad2(absolute % 60)}`;
    return { text, minutes };
  } catch {
    return { text: "+00:00", minutes: 0 };
  }
};

const pad2 = (n: number) => String(n).padStart(2, "0");

/** The last segment of a zone id, as a person writes it: `Europe/Sao_Paulo` → `Sao Paulo`. */
export const timeZoneCity = (zone: string): string => {
  if (zone === "UTC") return "UTC";
  const parts = zone.split("/");
  return (parts[parts.length - 1] ?? zone).replace(/_/g, " ");
};

const labelOf = (zone: string, offset: string) => (zone === "UTC" ? "UTC" : `${timeZoneCity(zone)}, UTC${offset}`);

/** One zone as the field shows it closed. */
export const timeZoneLabel = (zone: string): string => labelOf(zone, offsetOf(zone).text);

const toChoice = (zone: string, searchOnly: boolean): TimeZoneChoice => {
  const offset = offsetOf(zone);
  const old = OLD_NAME.get(zone);
  return {
    zone,
    searchOnly,
    label: labelOf(zone, offset.text),
    offsetMinutes: offset.minutes,
    // "+01", "0100" and the region all find it, as well as the city in the label.
    keywords: `${zone} ${zone.replace(/_/g, " ")} ${old ? timeZoneCity(old) : ""} UTC${offset.text} GMT${offset.text} ${offset.text.replace(":", "")}`,
  };
};

/**
 * Every zone, west to east; those outside the short sample are marked `searchOnly`.
 *
 * @param keep a zone the person already has. Listed with the sample, and added when the browser does not know it,
 *             because a setting must never silently lose the value it is showing.
 */
export const timeZoneChoices = (keep?: string | null): TimeZoneChoice[] => {
  const listed = new Set<string>(OFFERED_ZONES);
  if (keep) listed.add(keep);

  return [...new Set([...listed, ...everyZone()])]
    .map((zone) => toChoice(zone, !listed.has(zone)))
    .sort((a, b) => a.offsetMinutes - b.offsetMinutes || compareNames(a.label, b.label));
};
