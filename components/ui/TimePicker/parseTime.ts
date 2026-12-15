/** Which half of the day a 12-hour clock reads. */
export type Half = "am" | "pm";

const pad = (n: number) => String(n).padStart(2, "0");

/** `HH:mm` as hours and minutes, or null for anything else. */
export const clockOf = (value: string): { hour: number; minute: number } | null => {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour < 24 && minute < 60 ? { hour, minute } : null;
};

/** How the field writes `HH:mm`: "9:00" on the 12-hour clock (the switch says which half), "09:00" otherwise. */
export const shownTime = (value: string, twelve: boolean): string => {
  const clock = clockOf(value);
  if (!clock) return value;
  return twelve ? `${clock.hour % 12 || 12}:${pad(clock.minute)}` : `${pad(clock.hour)}:${pad(clock.minute)}`;
};

/**
 * What a person typed as `HH:mm`, or null when it is not a time. "9", "930", "9:30", "9.30" and "09:30" all read;
 * "6:30 pm" and "18:30" read as the afternoon on either clock. On the 12-hour clock an hour from 1 to 12 without
 * "am" or "pm" takes the half the field's switch shows.
 */
export const parseTyped = (typed: string, twelve: boolean, half: Half): { value: string; half: Half } | null => {
  const text = typed.trim().toLowerCase().replace(/\s+/g, " ");
  const suffix = /\s?([ap])\.?(?:m\.?)?$/.exec(text);
  const body = suffix ? text.slice(0, suffix.index).trim() : text;
  const parts = /^(\d{1,2})(?:[:.h ](\d{2}))?$/.exec(body) ?? /^(\d{1,2})(\d{2})$/.exec(body);
  if (!parts) return null;
  let hour = Number(parts[1]);
  const minute = parts[2] === undefined ? 0 : Number(parts[2]);
  if (minute > 59) return null;
  if (suffix) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (suffix[1] === "p" ? 12 : 0);
  } else {
    if (hour > 23) return null;
    if (twelve && hour >= 1 && hour <= 12) hour = (hour % 12) + (half === "pm" ? 12 : 0);
  }
  return { value: `${pad(hour)}:${pad(minute)}`, half: hour >= 12 ? "pm" : "am" };
};
