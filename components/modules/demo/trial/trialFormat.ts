import type { TrialCall } from "@/models/demo";

/** The person's first name — "Ana", as the words speak to the reader. */
export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? name;

/** "Ana Morales" → "AM"; one word gives one letter. */
export const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase() ?? "")
    .join("");

/** "Europe/Vilnius" → "Vilnius" — how a booking names its zone to a person. */
export const zoneCity = (timeZone: string | null | undefined): string | null => {
  if (!timeZone) return null;
  const city = timeZone.split("/").pop() ?? timeZone;
  return city.replace(/_/g, " ");
};

/** The calendar day a moment falls on in a zone, as `YYYY-MM-DD` — the date helpers read it as that day. */
export const isoDayIn = (moment: string, timeZone?: string | null): string => {
  const date = new Date(moment);
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      ...(timeZone ? { timeZone } : {}),
    }).formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    return `${get("year")}-${get("month")}-${get("day")}`;
  } catch {
    return moment.slice(0, 10);
  }
};

/** A call's length in whole minutes; NeetoCal's meeting is 20 when the end is unknown. */
export const callMinutes = (call: Pick<TrialCall, "startsAt" | "endsAt">): number => {
  if (!call.endsAt) return 20;
  const minutes = Math.round((new Date(call.endsAt).getTime() - new Date(call.startsAt).getTime()) / 60_000);
  return minutes > 0 ? minutes : 20;
};

/** Which video the call is on, for the words: Google Meet when its link says so. */
export const videoKind = (meetingUrl: string | null | undefined): "meet" | "other" =>
  !meetingUrl || /meet\.google\.com/i.test(meetingUrl) ? "meet" : "other";

const icsTime = (moment: string) => new Date(moment).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (text: string) => text.replace(/\\/g, "\\\\").replace(/[;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

/** The booked call as a calendar file, for "Add to calendar". */
export const callIcs = (call: TrialCall, title: string, uid: string): string => {
  const end = call.endsAt ?? new Date(new Date(call.startsAt).getTime() + 20 * 60_000).toISOString();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//noddo//trial call//EN",
    "BEGIN:VEVENT",
    `UID:${uid}@noddo`,
    `DTSTAMP:${icsTime(new Date().toISOString())}`,
    `DTSTART:${icsTime(call.startsAt)}`,
    `DTEND:${icsTime(end)}`,
    `SUMMARY:${icsText(title)}`,
    ...(call.meetingUrl ? [`URL:${call.meetingUrl}`, `LOCATION:${icsText(call.meetingUrl)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
};

/** Offers a text as a file to download. */
export const downloadText = (filename: string, text: string, type: string) => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
