"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { FilterChip } from "@/components/ui/FilterChip";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { TimeOffOverlapChoice } from "@/api/modules/timeOff/timeOffRequests/dto";
import type { TimeOffRequestDuration } from "@/models/timeOff";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";

type Booked = NonNullable<TimeOffRequestDuration["booked"]>;

type Props = {
  booked: Booked;
  /** What the request files once the days that stay are out. */
  filed: NonNullable<TimeOffRequestDuration["filed"]>;
  /** The policy asked for. */
  policyName: string;
  choice: TimeOffOverlapChoice;
  onChoiceAction: (choice: TimeOffOverlapChoice) => void;
  disabled?: boolean;
  /** Sick leave takes the days over by itself: nothing to choose, only what it gives back. */
  fixed?: boolean;
};

const total = (rows: Booked) => rows.reduce((sum, b) => sum + b.days, 0);

/**
 * The picked days that are time off already. Days of another type become the new one or stay, as the person chooses;
 * days of the same type always stay, and the request covers the rest.
 */
export const BookedDays: FC<Props> = ({ booked, filed, policyName, choice, onChoiceAction, disabled, fixed }) => {
  const t = useTranslations("leave.request.booked");
  const spanText = useLeaveSpanText();
  const { format } = useDayAmount();
  const other = booked.filter((b) => !b.sameType);
  const same = booked.filter((b) => b.sameType);
  // Days and hours are never added up: over both the sentence goes without a number.
  const amountOf = (rows: Booked) => {
    const units = new Set(rows.map((b) => b.unit ?? "DAYS"));
    return { unit: units.size === 1 ? [...units][0] : "MIXED", count: total(rows), amount: format(total(rows)) };
  };
  const blocked = booked.some((b) => b.blocks);
  const names = new Set(other.map((b) => b.policyName));
  const onlyOther = names.size === 1 ? other[0].policyName : null;
  const covers = filed.length > 0
    ? t("covers", { spans: filed.map((f) => spanText(spanOf(f), { weekday: true })).join(", ") })
    : null;
  const frame = "flex flex-col gap-2.5 rounded-tint bg-subtle p-3.5";
  const taking = fixed || choice === TimeOffOverlapChoice.TakeOver;

  return (
    <>
      {blocked ? <p className="text-label font-normal text-status-declined-text">{t("blocks")}</p> : null}
      {other.length > 0 ? (
        <div className={frame} data-test="booked-other">
          <div>
            <p className="text-body font-semibold text-primary">
              {onlyOther ? t("titleOther", { ...amountOf(other), policy: onlyOther }) : t("titleMixed", amountOf(other))}
            </p>
            {other.map((b) => (
              <p key={`${b.policyName}-${b.startDate}-${b.startPart}-${b.fromHour}`} className="text-label font-normal text-secondary">
                {onlyOther
                  ? t("line", { span: spanText(spanOf(b), { weekday: true }), status: b.status })
                  : t("lineNamed", { span: spanText(spanOf(b), { weekday: true }), policy: b.policyName, status: b.status })}
              </p>
            ))}
          </div>
          {fixed ? null : <div role="group" aria-label={t("choice")} className="flex flex-wrap gap-2">
            <FilterChip tone="accent" selected={taking} disabled={disabled}
                        onClick={() => onChoiceAction(TimeOffOverlapChoice.TakeOver)}>
              {t("make", { policy: policyName })}
            </FilterChip>
            <FilterChip tone="accent" selected={!taking} disabled={disabled}
                        onClick={() => onChoiceAction(TimeOffOverlapChoice.Keep)}>
              {onlyOther ? t("keep", { policy: onlyOther }) : t("keepAll")}
            </FilterChip>
          </div>}
          {taking ? (
            <p className="text-label font-normal text-secondary">
              {onlyOther ? t("givenBack", { ...amountOf(other), policy: onlyOther }) : t("givenBackAll", amountOf(other))}
            </p>
          ) : covers && same.length === 0 ? (
            <p className="text-label font-normal text-secondary">{covers}</p>
          ) : null}
        </div>
      ) : null}
      {same.length > 0 ? (
        <div className={frame} data-test="booked-same">
          <div>
            <p className="text-body font-semibold text-primary">{t("titleSame", amountOf(same))}</p>
            {same.map((b) => (
              <p key={`${b.startDate}-${b.startPart}-${b.fromHour}`} className="text-label font-normal text-secondary">
                {t("lineNamed", { span: spanText(spanOf(b), { weekday: true }), policy: b.policyName, status: b.status })}
              </p>
            ))}
          </div>
          {covers ? <p className="text-label font-normal text-secondary">{covers}</p> : null}
        </div>
      ) : null}
    </>
  );
};
