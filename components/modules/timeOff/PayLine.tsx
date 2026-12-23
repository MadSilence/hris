"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { Wallet01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { dateToISO, isoToDate, useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";

type Props = {
  /** The first day that is not paid. */
  unpaidFrom: string;
  /** Asking for it: how many days are paid. Without it the paid days are named from `startDate`. */
  paidFirstDays?: number | null;
  startDate: string;
  className?: string;
};

/** Where the company stops paying for a time off. Rendered only when the server sent the day to this reader. */
export const PayLine: FC<Props> = ({ unpaidFrom, paidFirstDays, startDate, className }) => {
  const t = useTranslations("leave.pay");
  const dates = useShortDates();
  const { company } = useCompanyData();
  if (!company) return null;

  const day = (iso: string) => dates.date(iso, { weekday: true, hideYear: true });
  const lastPaid = isoToDate(unpaidFrom);
  lastPaid?.setDate(lastPaid.getDate() - 1);
  const last = lastPaid ? dateToISO(lastPaid) : startDate;
  const b = (words: React.ReactNode) => <strong className="font-medium text-primary">{words}</strong>;

  return (
    <p className={cn("flex items-start gap-2.5 rounded-control bg-mist px-3.5 py-3 text-label font-normal text-secondary", className)}>
      <Icon icon={Wallet01Icon} size="sm" className="mt-px shrink-0" />
      <span>
        {paidFirstDays
          ? t.rich("first", { company: company.name, days: paidFirstDays, date: day(unpaidFrom), b })
          : t.rich("dates", {
              company: company.name, first: day(startDate), last: day(last), one: last <= startDate ? "yes" : "no",
              date: day(unpaidFrom), b,
            })}
      </span>
    </p>
  );
};
