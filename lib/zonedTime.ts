import { knownZone } from "@/lib/date";

/** The hour of the day in a zone, 0–23. */
export const hourInZone = (now: Date, zone: string | null | undefined): number => {
  const hour = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone: knownZone(zone),
  }).formatToParts(now).find((p) => p.type === "hour")?.value;
  return Number(hour ?? 0);
};

/** The part of the day a greeting names — the `part` of `home.greeting.line`. */
export const greetingFor = (hour: number): "morning" | "afternoon" | "evening" =>
  hour < 5 ? "evening" : hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
