"use client";

import type { FC, ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { longLeaveOf, type TimeOffPolicy } from "@/models/timeOff";
import { TimeOffPolicyRenewalType, TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { Icon } from "@/components/desact/icon";
import { unitOf } from "@/components/modules/timeOff/lib/leaveWords";
import { MovingList } from "@/components/ui/ListMotion";
import { SettingsSheet } from "@/components/ui/SettingsSheet";
import { LawFlag } from "@/components/modules/settings/modules/time/timeOff/leaveLaw/components";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { partsToISO, useDateFormatter, useShortDates } from "@/lib/date";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { cn } from "@/lib/cn";
import { OffPill } from "../OffPill";

const ROW = "grid min-w-[760px] grid-cols-[minmax(0,1fr)_170px_80px_110px_24px] items-center gap-5 border-t border-divider px-[30px] py-[18px] first:border-t-0";

const Figure: FC<{ value: ReactNode; label: ReactNode; wrap?: boolean }> = ({ value, label, wrap }) => (
  <span className="flex min-w-0 flex-col">
    <span className="truncate text-card-title font-semibold text-primary">{value}</span>
    <span className={cn("text-hint text-tertiary", !wrap && "truncate")}>{label}</span>
  </span>
);

/** The policies of one category; the whole row opens the policy. */
export const PolicyRows: FC<{ policies: TimeOffPolicy[]; view: string }> = ({ policies, view }) => {
  const t = useTranslations("timeOff.main");
  const tAmount = useTranslations("timeOff.amount");
  const { format } = useDayAmount();
  const shortDates = useShortDates();
  const formatDate = useDateFormatter();

  const amount = (policy: TimeOffPolicy) => {
    const days = policy.yearlyQuota ?? 0;
    const long = longLeaveOf(policy, days);
    if (long) return <Figure value={tAmount("long", long)} label={tAmount("once")} />;
    return (
      <Figure
        value={format(days)}
        label={t("amountUnit", { unit: unitOf(policy), count: days, period: policy.renewalType === TimeOffPolicyRenewalType.Manual ? "ONCE" : policy.period })}
      />
    );
  };

  const renews = (policy: TimeOffPolicy) => {
    if (policy.forHolidays) {
      const months = policy.takeLaterTerm === "LAW" ? policy.takeLaterLaw?.months : policy.takeLaterTerm === "OWN" ? policy.takeLaterMonths : null;
      return <Figure value={months ? t("months", { count: months }) : t("noLimit")} label={t("toUse")} />;
    }
    if (policy.status === TimeOffPolicyStatus.Archived) {
      return <Figure value={t("ended")} label={policy.archivedAt ? formatDate(policy.archivedAt, { style: "medium" }) : ""} />;
    }
    if (policy.unlimitedQuota) return <span />;
    if (policy.renewalType === TimeOffPolicyRenewalType.Anniversary) {
      return <Figure value={t("startDate")} label={t("yearStarts")} />;
    }
    if (policy.renewalType === TimeOffPolicyRenewalType.Manual) return <Figure value={t("once")} label={t("notRenewed")} />;
    // A leap year, so that 29 February is a date.
    const day = partsToISO(2024, (policy.renewalFixedMonth ?? 1) - 1, policy.renewalFixedDay ?? 1);
    return <Figure value={shortDates.date(day, { hideYear: true })} label={t("renews")} />;
  };

  return (
    <SettingsSheet className="max-w-[1000px] overflow-x-auto overflow-y-hidden">
      <MovingList aria-label={t("list")} view={view} className="relative">
        {policies.map((policy) => (
          <li key={policy.id} data-row={policy.id} className={cn(ROW, "relative hover:bg-accent-subtle")}>
            <span className="flex min-w-0 items-center gap-3">
              <PolicyMarker color={policy.status === TimeOffPolicyStatus.Off ? null : policy.color} />
              {policy.lawCountry ? <LawFlag countryCode={policy.lawCountry} /> : null}
              <Link
                href={`/settings/time/leave-type/${policy.leaveTypeId}/policies/${policy.id}`}
                title={policy.name}
                className={cn(
                  "truncate text-record font-semibold no-underline outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus",
                  policy.status === TimeOffPolicyStatus.Off ? "text-secondary" : "text-primary",
                )}
              >
                {policy.name}
              </Link>
              {policy.status === TimeOffPolicyStatus.Draft ? <StatusBadge status="draft" /> : null}
              {policy.status === TimeOffPolicyStatus.Off ? <OffPill /> : null}
            </span>
            {policy.forHolidays ? (
              <Figure value={t("oneDay")} label={t("perHoliday")} wrap />
            ) : policy.unlimitedQuota ? (
              <Figure value={t("noLimit")} label={t("whenNeeded")} />
            ) : amount(policy)}
            <Figure
              value={policy.people ? policy.people : "—"}
              label={policy.people || policy.status === TimeOffPolicyStatus.Archived
                ? t("people", { count: policy.people ?? 0 }) : t("nobody")}
            />
            {renews(policy)}
            <Icon icon={ArrowRight01Icon} size="sm" className="justify-self-end text-tertiary" />
          </li>
        ))}
      </MovingList>
    </SettingsSheet>
  );
};

export const PolicyRowsSkeleton: FC = () => {
  const t = useTranslations("common");
  return (
    <SettingsSheet role="status" aria-label={t("states.loadingShort")} className="max-w-[1000px] overflow-hidden">
      {[0, 1, 2].map((row) => (
        <div key={row} className={ROW}>
          <span className="flex items-center gap-3">
            <span className="shimmer size-4 rounded-pill bg-mist" />
            <span className="shimmer h-5 w-40 rounded-control bg-mist" />
          </span>
          {["w-24", "w-12", "w-16"].map((width) => (
            <span key={width} className="flex h-10 flex-col justify-center gap-1.5">
              <span className="shimmer h-5 w-10 rounded-control bg-mist" />
              <span className={cn("shimmer h-3 rounded-control bg-mist", width)} />
            </span>
          ))}
        </div>
      ))}
    </SettingsSheet>
  );
};
