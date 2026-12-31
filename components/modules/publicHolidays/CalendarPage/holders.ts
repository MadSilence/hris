import { firstWordOf } from "@/models/user/personName";
import { useTranslations } from "next-intl";
import type { CalendarHolder } from "@/models/publicHolidays/holidayCalendars";

export type HolderWindowProps = {
  holders: CalendarHolder[];
  onClose: () => void;
  /** The change is held. */
  onDone: () => void;
};

/** One person by name, several by their number. */
export const useWho = (holders: CalendarHolder[]) => {
  const t = useTranslations("holidays.people");
  const only = holders.length === 1 ? holders[0].person : null;
  return {
    only,
    who: only ? only.name : t("count", { count: holders.length }),
    firstName: only ? firstWordOf(only.name) : null,
    ids: holders.map(({ person }) => person.id),
  };
};
