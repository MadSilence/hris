"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useDisplayLocale, useTimeFormatter } from "@/lib/date";
import type { WorkingHours } from "@/models/publicProfile";
import { offsetLine } from "../../lib";

const useNow = (): Date => {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    // Ticks on the minute, so the clock turns over when the person's does.
    let interval: ReturnType<typeof setInterval> | undefined;
    const timeout = setTimeout(() => {
      setNow(new Date());
      interval = setInterval(() => setNow(new Date()), 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, []);
  return now;
};

/** "14:32 in Vilnius", and under it how that stands against the reader's clock and when the person works. */
export const LocalTime: React.FC<{
  city: string;
  timeZone: string;
  minutesAheadOfReader?: number | null;
  workingHours?: WorkingHours | null;
}> = ({ city, timeZone, minutesAheadOfReader, workingHours }) => {
  const t = useTranslations("publicProfile");
  const time = useTimeFormatter();
  const now = useNow();
  const locale = useDisplayLocale();
  const number = React.useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }), [locale]);

  const sub = offsetLine(
    {
      same: () => t("time.same"),
      ahead: (hours) => t("time.ahead", { hours }),
      behind: (hours) => t("time.behind", { hours }),
      withHours: (offset, from, to) => t("time.withHours", { offset, from, to }),
    },
    minutesAheadOfReader,
    workingHours,
    (n) => number.format(n),
    (hhmm) => time.ofDay(hhmm),
  );

  return (
    <div className="flex flex-col gap-0.5">
      <p className="flex items-center gap-2.5 text-profile-time text-primary">
        <span aria-hidden className="size-2 shrink-0 rounded-pill bg-status-approved-icon" />
        {t("time.inCity", { time: time(now, { timeZone }), city })}
      </p>
      <p className="pl-[18px] text-label font-normal text-secondary">{sub}</p>
    </div>
  );
};
