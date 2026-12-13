"use client";

import { FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowExpand01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { useShortDates } from "@/lib/date";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import type { CompanyCalendarAbsence } from "@/models/calendar";
import { useLeaveName } from "@/components/modules/calendar/components/LeavePill/LeavePill";
import { backDay, requestSpan, type AlsoAway } from "@/components/modules/calendar/lib/leaveText";
import { backAfter, isHalfDayLeave } from "@/components/modules/timeOff/lib/dayParts";
import { useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { ShortBalanceWarning } from "@/components/modules/timeOff/ShortBalanceWarning";

type Props = {
  absence: CompanyCalendarAbsence;
  isNonWorkingDay: (d: Date) => boolean;
  /** Pending: who else on the board is away then (the amber line). */
  alsoAway?: AlsoAway | null;
  /** ↗ — the request in full. A rendered control, so the caller decides dialog or page. */
  openFull?: ReactNode;
  /** Decline / Approve — given only to someone who can decide this request. */
  onApprove?: () => void;
  onDecline?: () => void;
  /** Approving it takes the balance below zero: "Approve anyway" beside a warning. */
  shortBalance?: boolean;
};

/**
 * The compact leave card (approved or pending). What it says is what the server sent: the length and the comment come
 * only to the person and a holder of `PEOPLE.TIME_OFF` over them; everybody else sees the policy — or "Away" — and
 * the dates. Content only; the caller places it.
 */
export const LeaveCard: FC<Props> = ({ absence, isNonWorkingDay, alsoAway, openFull, onApprove, onDecline, shortBalance }) => {
  const t = useTranslations("calendar");
  const { format: formatDayAmount } = useDayAmount();
  const shortDates = useShortDates();
  const name = useLeaveName()(absence);
  const spanText = useLeaveSpanText();
  const span = requestSpan(absence);
  // A leave ending on a morning is back the same afternoon; a half day off has no "back" at all.
  const back = isHalfDayLeave(span)
    ? null
    : shortDates.date(backAfter(span, (endISO) => backDay(endISO, isNonWorkingDay)), { weekday: true, hideYear: true });
  const length =
    absence.amount === undefined || absence.amount === null
      ? null
      : absence.unit === "HOURS"
        ? t("card.hours", { count: absence.amount, amount: formatDayAmount(absence.amount) })
        : absence.countingMode === "WORKING_DAYS"
          ? t("card.workingDays", { count: absence.amount, amount: formatDayAmount(absence.amount) })
          : t("card.days", { count: absence.amount, amount: formatDayAmount(absence.amount) });
  const pending = absence.status !== "APPROVED";
  // A reader who may not see this time off — no length came, and they cannot open it — gets the policy (or
  // "Away"), the dates and the day they are back. No status, no comment, no ↗, no actions.
  const reduced = (absence.amount === undefined || absence.amount === null) && !absence.requestId;

  if (reduced) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex h-7 items-center gap-2 text-body font-medium text-secondary">
          <PolicyMarker color={absence.policyName || absence.leaveTypeName ? absence.policyColor : null} />
          <span className="min-w-0 truncate">{name}</span>
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-heading text-section-title text-primary">
            {spanText(span, { weekday: true })}
          </p>
          {back && <p className="text-body text-tertiary">{t("card.back", { date: back })}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-7 items-center gap-2 text-body font-medium text-secondary">
        <PolicyMarker color={absence.policyName || absence.leaveTypeName ? absence.policyColor : null} />
        <span className="min-w-0 truncate">{name}</span>
        <span className="flex-1" />
        <StatusBadge
          size="sm"
          status={pending ? "pending" : "approved"}
          label={
            absence.status === "CANCELLATION_PENDING"
              ? t("card.status.cancellationPending")
              : pending
                ? t("card.status.pending")
                : t("card.status.approved")
          }
        />
        {openFull}
      </div>

      <div className="flex flex-col gap-1">
        <p className="font-heading text-section-title text-primary">
          {spanText(span, { weekday: true })}
        </p>
        {length || back ? (
          <p className="text-body text-tertiary">
            {length && back ? t("card.lengthAndBack", { length, back }) : back ? t("card.back", { date: back }) : length}
          </p>
        ) : null}
      </div>

      {absence.comment ? (
        // The speech bubble's corner: square where it "comes from", round elsewhere — no radius role says that.
        <p
          className="max-w-full self-start bg-mist px-3 py-2 text-body whitespace-pre-line text-primary"
          style={{ borderRadius: "4px 12px 12px 12px" }}
        >
          {absence.comment}
        </p>
      ) : null}

      {pending && alsoAway ? (
        <p className="rounded-control bg-status-pending-bg px-3 py-2.5 text-body text-status-pending-text">
          {t("card.alsoAway", { name: alsoAway.first, others: alsoAway.others })}{" "}
          <span className="whitespace-nowrap">{spanText(alsoAway, { hideYear: true })}</span>
        </p>
      ) : null}

      {onApprove && shortBalance ? <ShortBalanceWarning /> : null}

      {onApprove || onDecline ? (
        <div className="flex justify-end gap-2 pt-1">
          {onDecline ? (
            <Button type="button" variant="secondary" size="sm" onClick={onDecline}>
              {t("card.decline")}
            </Button>
          ) : null}
          {onApprove ? (
            <Button type="button" variant="approve" size="sm" onClick={onApprove}>
              {shortBalance ? t("card.approveAnyway") : t("card.approve")}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

/** ↗ in the card's corner, as an icon button the caller fills with its link or its dialog trigger. */
export const LeaveCardExpandIcon: FC = () => <Icon icon={ArrowExpand01Icon} size="sm" />;
