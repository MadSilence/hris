import { useTranslations } from "next-intl";
import {
  TimeOffAwayLimit,
  TimeOffBusyTimeRecurrence,
  TimeOffBusyTimeScope,
  type TimeOffBusyTimeDTO,
} from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import { useShortDates } from "@/lib/date";

/** How a busy time reads: its days, how many can be away, and whom it is for. */
export const useBusyTimeWords = () => {
  const t = useTranslations("timeOff.busyTimes.list");
  const dates = useShortDates();
  return (one: TimeOffBusyTimeDTO) => {
    const yearly = one.recurrence === TimeOffBusyTimeRecurrence.Yearly;
    const always = !one.startDate;
    return {
      days: always ? t("always") : dates.range(one.startDate, one.endDate, { hideYear: yearly }),
      repeats: always ? t("allYear") : yearly ? t("everyYear") : t("once"),
      away:
        one.awayLimit === TimeOffAwayLimit.Nobody
          ? t("nobody")
          : one.awayLimit === TimeOffAwayLimit.People
            ? t("upToPeople", { count: one.limitValue ?? 0 })
            : t("upToPercent", { percent: one.limitValue ?? 0 }),
      who:
        one.scope === TimeOffBusyTimeScope.Company
          ? t("everyone")
          : t("inUnits", { names: one.units.map((unit) => unit.name).join(", ") }),
    };
  };
};
