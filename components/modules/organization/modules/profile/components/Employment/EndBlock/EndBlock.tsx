"use client";

import * as React from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Delete02Icon, Logout03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { FieldError } from "@/components/desact/field-error";
import { Textarea } from "@/components/desact/textarea";
import { DatePicker } from "@/components/ui/DatePicker";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showSuccess } from "@/lib/errors/errorToast";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { useDateFormatter } from "@/lib/date";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { cn } from "@/lib/cn";
import type { User } from "@/models/user/User";
import { LEAVING_TYPES, type LeavingType } from "@/models/user/Employment";
import { cancelScheduledChangeAction } from "@/components/modules/organization/modules/profile/actions/scheduledChangeActions";
import { useUserScheduledChanges } from "@/components/modules/organization/modules/profile/hooks/useUserScheduledChanges";
import { useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import type { EndValues } from "../EndEmploymentWindow";

const YES = "yes";
const NO = "no";

const ViewRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="grid min-h-7 grid-cols-[210px_minmax(0,1fr)] items-center gap-4 text-record">
    <span className="text-secondary">{label}</span>
    <span className="min-w-0 font-medium text-primary [overflow-wrap:anywhere]">{children}</span>
  </div>
);

const EditRow: React.FC<{ label: string; required?: boolean; invalid?: boolean; children: React.ReactNode }> = ({
  label,
  required,
  invalid,
  children,
}) => (
  <div
    data-record-error={invalid ? "true" : undefined}
    className="grid min-h-14 grid-cols-[210px_minmax(0,1fr)] items-start gap-4 py-2 text-record"
  >
    <span className="pt-[9px] text-secondary">
      {label}
      {required && <RequiredMark className="ml-2"/>}
    </span>
    <div className="min-w-0">{children}</div>
  </div>
);

/**
 * The ending at the top of the Employment card, from End employment until the last day has passed. In the tab's Edit
 * its fields are edited in place, saved with the rest; Remove last day takes the ending back.
 */
export const EndBlock: React.FC<{
  user: User;
  firstName: string;
  /** What is on record; in Edit, what is typed. */
  values: EndValues;
  editing: boolean;
  /** Whoever may end the employment; the empty rows then offer Add, and Edit offers Remove last day. */
  mayChange: boolean;
  onChange?: (values: EndValues) => void;
  /** Add on an empty row: the tab's Edit. */
  onAdd?: () => void;
  /** The last day was removed: an open Edit has to take the new record as its baseline. */
  onRemoved?: () => void;
  lastDayError?: string | null;
}> = ({ user, firstName, values, editing, mayChange, onChange, onAdd, onRemoved, lastDayError }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const today = useCompanyToday();
  const date = (iso: string) => formatDate(iso, { style: "medium" });
  const { data: scheduled } = useUserScheduledChanges(user.id);
  const refreshPerson = useRefreshPerson();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const termination = (scheduled ?? []).find((c) => c.kind === "TERMINATION" && c.canCancel);
  const set = <K extends keyof EndValues>(key: K) => (value: EndValues[K]) => onChange?.({ ...values, [key]: value });

  const removeLastDay = async () => {
    if (!termination || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await cancelScheduledChangeAction({ userId: user.id, changeId: termination.id });
      if (result.status !== ActionStatus.SUCCESS) {
        setError(result.errorMessage ?? fallbackErrorMessage());
        return;
      }
      setAsking(false);
      showSuccess(t("profile.employment.toast.lastDayRemoved"));
      onRemoved?.();
      await refreshPerson(user.id);
    } finally {
      setBusy(false);
    }
  };

  const empty = (label: string) =>
    mayChange && onAdd ? (
      <button
        type="button"
        onClick={onAdd}
        aria-label={t("profile.record.addField", { field: label })}
        className="font-medium text-accent-text hover:underline"
      >
        {tCommon("actions.add")}
      </button>
    ) : null;

  const typeLabel = values.type ? t(`profile.employment.leavingTypes.${values.type}`) : null;
  const rehireLabel = values.canBeRehired === null ? null : values.canBeRehired ? t("profile.employment.yes") : t("profile.employment.no");

  return (
    <div className={cn("rounded-record-band bg-status-pending-bg px-5 pt-3.5", editing ? "pb-2" : "pb-2.5")}>
      <div className="flex items-center gap-2 font-heading text-record font-semibold text-status-pending-text">
        <Icon icon={Logout03Icon} className="size-[18px] shrink-0"/>
        <span className="min-w-0 flex-1">
          {t("profile.employment.endsOn", { date: values.lastDay ? date(values.lastDay) : date(user.terminationDate ?? "") })}
        </span>
        {editing && mayChange && termination && (
          <button
            type="button"
            onClick={() => setAsking(true)}
            className="inline-flex shrink-0 items-center gap-1.5 font-sans text-body font-medium text-secondary hover:text-primary"
          >
            <Icon icon={Delete02Icon} size="sm"/>
            {t("profile.employment.removeLastDay")}
          </button>
        )}
      </div>

      {editing ? (
        <div className="mt-1">
          <EditRow label={t("profile.employment.fields.lastDay")} required invalid={Boolean(lastDayError)}>
            <DatePicker
              value={values.lastDay}
              ariaLabel={t("profile.employment.fields.lastDay")}
              onChange={set("lastDay")}
              clearable={false}
              invalid={Boolean(lastDayError)}
            />
            <FieldError>{lastDayError}</FieldError>
            {!lastDayError && values.lastDay && values.lastDay < today && (
              <p role="status" className="mt-1.5 text-hint text-status-pending-text">{t("profile.employment.lastDayPast")}</p>
            )}
          </EditRow>
          <EditRow label={t("profile.employment.fields.noticeGivenOn")}>
            <DatePicker
              value={values.noticeGivenOn}
              ariaLabel={t("profile.employment.fields.noticeGivenOn")}
              onChange={set("noticeGivenOn")}
              max={values.lastDay || undefined}
            />
          </EditRow>
          <EditRow label={t("profile.employment.fields.type")}>
            <SegmentedControl<LeavingType>
              aria-label={t("profile.employment.fields.type")}
              fill={false}
              options={LEAVING_TYPES.map((type) => ({ value: type, label: t(`profile.employment.leavingTypes.${type}`) }))}
              value={values.type}
              onChange={set("type")}
              onClear={() => set("type")(null)}
            />
          </EditRow>
          <EditRow label={t("profile.employment.fields.canBeRehired")}>
            <SegmentedControl
              aria-label={t("profile.employment.fields.canBeRehired")}
              fill={false}
              options={[
                { value: YES, label: t("profile.employment.yes") },
                { value: NO, label: t("profile.employment.no") },
              ]}
              value={values.canBeRehired === null ? null : values.canBeRehired ? YES : NO}
              onChange={(v) => set("canBeRehired")(v === YES)}
              onClear={() => set("canBeRehired")(null)}
            />
          </EditRow>
          <EditRow label={t("profile.employment.fields.leavingReason")}>
            <Textarea
              aria-label={t("profile.employment.fields.leavingReason")}
              rows={2}
              value={values.reason}
              onChange={(e) => set("reason")(e.target.value)}
            />
          </EditRow>
        </div>
      ) : (
        <div className="mt-2">
          {[
            { label: t("profile.employment.fields.noticeGivenOn"), value: values.noticeGivenOn ? date(values.noticeGivenOn) : null },
            { label: t("profile.employment.fields.type"), value: typeLabel },
            { label: t("profile.employment.fields.canBeRehired"), value: rehireLabel },
            { label: t("profile.employment.fields.leavingReason"), value: values.reason.trim() || null },
          ].map((row) => {
            const shown = row.value ?? empty(row.label);
            return shown == null ? null : <ViewRow key={row.label} label={row.label}>{shown}</ViewRow>;
          })}
        </div>
      )}

      <ConfirmActionModal
        isOpen={asking}
        title={t("profile.employment.removeLastDayTitle")}
        description={t("profile.employment.removeLastDayLine", { name: firstName })}
        confirmLabel={t("profile.employment.removeLastDay")}
        isLoading={busy}
        errorMessage={error}
        onCancelAction={() => {
          setAsking(false);
          setError(null);
        }}
        onConfirmAction={removeLastDay}
      />
    </div>
  );
};
