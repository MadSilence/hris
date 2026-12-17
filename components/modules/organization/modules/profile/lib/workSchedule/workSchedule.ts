const WEEK = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"] as const;

/** A Monday: the day names are read off the week that starts on it. */
const A_MONDAY = new Date(2024, 0, 1);

/** "Mon", "Tue" … in the reader's language. */
export const shortDayName = (day: string, locale: string | undefined): string => {
  const date = new Date(A_MONDAY);
  date.setDate(A_MONDAY.getDate() + Math.max(0, WEEK.indexOf(day as (typeof WEEK)[number])));
  return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date).replace(/\.$/, "");
};

/**
 * The working days as a person says them: three days or more in a row are a span ("Mon–Fri"), anything else is
 * listed ("Mon, Wed, Fri"; "Mon–Thu, Sat").
 */
export const workingDaysText = (days: string[], name: (day: string) => string): string => {
  const indexes = [...new Set(days.map((d) => WEEK.indexOf(d as (typeof WEEK)[number])).filter((i) => i >= 0))].sort((a, b) => a - b);
  const runs: number[][] = [];
  for (const index of indexes) {
    const run = runs[runs.length - 1];
    if (run && run[run.length - 1] === index - 1) run.push(index);
    else runs.push([index]);
  }
  return runs
    .flatMap((run) => (run.length >= 3 ? [`${name(WEEK[run[0]])}–${name(WEEK[run[run.length - 1]])}`] : run.map((i) => name(WEEK[i]))))
    .join(", ");
};

/** The week's hours, a fraction kept to one place: "40", "37.5". */
export const weeklyHours = (weeklyMinutes: number, locale: string | undefined): string =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(weeklyMinutes / 60);
