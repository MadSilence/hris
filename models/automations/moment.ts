import { formatDisplayDate, formatTime, parseMoment } from "@/lib/date";

/** A moment from the backend as date and time. `language` is the page's (`useDisplayLanguage()`) — pass it during render. */
export const formatMoment = (value: string | null | undefined, language?: string): string => {
  if (!value) return "";
  const date = parseMoment(value);
  if (Number.isNaN(date.getTime())) return value;
  // The company's clock (12-hour in the US), as `UserSettingsProvider` set its order.
  const time = formatTime(date, { language });
  return `${formatDisplayDate(date, { style: "medium", language })}, ${time}`;
};
