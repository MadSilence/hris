import { dayIn, momentDay, parseMoment } from "@/lib/date";
import type { TrialCall } from "@/models/demo";

/** "Europe/Vilnius" → "Vilnius" — how a booking names its zone to a person. */
export const zoneCity = (timeZone: string | null | undefined): string | null => {
  if (!timeZone) return null;
  const city = timeZone.split("/").pop() ?? timeZone;
  return city.replace(/_/g, " ");
};

/** The day a moment falls on, `YYYY-MM-DD`: in the zone the call was booked in, else the reader's. */
export const isoDayIn = (moment: string, timeZone?: string | null): string =>
  timeZone ? dayIn(parseMoment(moment), timeZone) : momentDay(moment);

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
