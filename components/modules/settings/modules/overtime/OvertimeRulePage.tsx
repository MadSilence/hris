"use client";

import { useId, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { Calendar03Icon, Clock04Icon, Money03Icon, MoneyRemove01Icon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Switch } from "@/components/desact/switch";
import { useCanAccess } from "@/components/auth/useAccess";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { useCompanyOvertime, useUpdateCompanyOvertime } from "@/components/modules/salary/hooks";
import { usePlaceDraft } from "@/components/modules/settings/modules/places";
import { useLeaveTypeOptions } from "@/components/modules/timeOff/data/useLeaveTypeOptions";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import {
  SavedElsewhere,
  SettingsField,
  SettingsLoadError,
  SettingsPage,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
  SettingsSheetSkeleton,
} from "@/components/ui/SettingsSheet";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import { saveRefusal } from "@/lib/errors/savedElsewhere";
import {
  overtimeDraftOf,
  overtimeProblem,
  overtimeTermsOf,
  type CompanyOvertime,
  type OvertimeDraft,
  type OvertimePaidAs,
  type OvertimeTerms,
} from "@/models/salary";

type FixedOrRate = "RATE" | "FIXED";

const CHOICES: { value: OvertimePaidAs; icon: IconSvgElement }[] = [
  { value: "MONEY", icon: Money03Icon },
  { value: "TIME_OFF", icon: Calendar03Icon },
  { value: "NOT_PAID", icon: MoneyRemove01Icon },
];

/** A percentage of the hourly rate is the same thing as a multiple of it, and only the multiple is offered. */
const withoutPercent = (terms: OvertimeTerms): OvertimeTerms =>
  terms.payKind === "PERCENT" ? { ...terms, payKind: "RATE", payValue: (terms.payValue ?? 0) / 100 } : terms;

/** What the page edits: a change already planned stands in front of the rule it replaces. */
const shownTerms = (rule: CompanyOvertime) => withoutPercent(rule.planned?.terms ?? rule.terms);

/** Settings › Overtime: whether people work overtime, and how an hour of it is given back. */
export const OvertimeRulePage: FC = () => {
  const t = useTranslations("attendance.overtimeRule");
  const rule = useCompanyOvertime();
  if (rule.isError && !rule.data) return <SettingsLoadError error={rule.error} onRetry={() => void rule.refetch()} />;
  if (!rule.data) {
    return (
      <SettingsPage title={t("title")}>
        <SettingsSheetSkeleton sections={[1, 3]} />
      </SettingsPage>
    );
  }
  return <OvertimeRuleForm rule={rule.data} />;
};

const OvertimeRuleForm: FC<{ rule: CompanyOvertime }> = ({ rule }) => {
  const t = useTranslations("attendance.overtimeRule");
  const tErrors = useTranslations("organization.profile.overtime.errors");
  const { date } = useShortDates();
  const canEdit = useCanAccess("SETTINGS.GENERAL", "EDIT");
  const update = useUpdateCompanyOvertime();
  const switchId = useId();
  const terms = shownTerms(rule);
  const draft = usePlaceDraft<OvertimeDraft, string>(overtimeDraftOf(terms), rule.version ?? undefined);
  const [tried, setTried] = useState(false);
  const guard = useUnsavedChangesGuard(draft.dirty);
  const { eligible, paidAs, payKind, payValue, timeOffRatio, leaveTypeId } = draft.values;
  const problem = tried ? overtimeProblem(draft.values) : null;
  const saving = update.isPending;
  // A planned change is edited where it stands; a closed pay period may not be changed behind its back.
  const from = rule.planned?.from ?? rule.earliestFrom;

  const save = async (): Promise<boolean> => {
    setTried(true);
    if (overtimeProblem(draft.values)) return false;
    if (!draft.dirty) return true;
    try {
      await update.mutateAsync({ terms: overtimeTermsOf(draft.values), from, version: draft.version ?? null });
      draft.clear();
      setTried(false);
      return true;
    } catch (refusal) {
      draft.refused(refusal);
      return false;
    }
  };

  return (
    <SettingsPage title={t("title")}>
      {draft.savedElsewhere && <SavedElsewhere />}
      <SettingsSheet>
        <SettingsSection icon={Clock04Icon} title={t("title")}>
          {canEdit ? (
            <div className="flex min-h-10 items-center justify-between gap-6">
              <label htmlFor={switchId} className="text-body text-primary">{t("canWork")}</label>
              <Switch
                id={switchId}
                checked={eligible}
                disabled={saving}
                onCheckedChange={(next) =>
                  draft.change({
                    eligible: next,
                    // A rule that was off names no way of giving it back; it opens on the first one.
                    ...(next && !terms.eligible && { paidAs: "MONEY" as const, payKind: "RATE" as const }),
                    ...(!next && !terms.eligible && overtimeDraftOf(terms)),
                  })
                }
              />
            </div>
          ) : (
            <p className="flex min-h-10 items-center text-record text-primary">{t(eligible ? "canWork" : "cannotWork")}</p>
          )}
          {rule.planned && <p className="text-hint text-tertiary">{t("starts", { date: date(rule.planned.from) })}</p>}
        </SettingsSection>

        {eligible && (
          <SettingsSection icon={Money03Icon} title={t("givenBack")}>
            {canEdit ? (
              <>
                <RadioGroupPrimitive.Root
                  aria-label={t("givenBack")}
                  value={paidAs ?? ""}
                  disabled={saving}
                  onValueChange={(next) =>
                    draft.change({
                      paidAs: next as OvertimePaidAs,
                      ...(next === "MONEY" && !payKind && { payKind: "RATE" as const }),
                    })
                  }
                  className="grid grid-cols-3 gap-3"
                >
                  {CHOICES.map(({ value, icon }) => (
                    <RadioGroupPrimitive.Item
                      key={value}
                      value={value}
                      className={cn(
                        "flex h-[86px] cursor-pointer flex-col items-center justify-center gap-2 rounded-panel border text-label outline-none focus-visible:shadow-focus",
                        paidAs === value
                          ? "border-accent text-accent-text ring-3 ring-accent-subtle"
                          : "border-divider text-primary hover:bg-subtle",
                      )}
                    >
                      <Icon icon={icon} size="md" className={paidAs === value ? undefined : "text-tertiary"} />
                      {t(`paidAs.${value}`)}
                    </RadioGroupPrimitive.Item>
                  ))}
                </RadioGroupPrimitive.Root>

                {paidAs === "MONEY" && (
                  <>
                    <SegmentedControl<FixedOrRate>
                      size="pill"
                      aria-label={t("kindLabel")}
                      disabled={saving}
                      value={payKind as FixedOrRate | null}
                      onChange={(next) => next !== payKind && draft.change({ payKind: next, payValue: "" })}
                      options={(["RATE", "FIXED"] as const).map((value) => ({ value, label: t(`kind.${value}`) }))}
                    />
                    <SettingsField
                      label={t("pays")}
                      htmlFor="overtime-pays"
                      error={problem === "payValue" || problem === "payKind" ? tErrors(problem) : null}
                    >
                      <div className="flex items-center gap-2.5">
                        <DecimalInput
                          id="overtime-pays"
                          className="w-[110px] shrink-0"
                          value={payValue}
                          disabled={saving}
                          aria-invalid={problem === "payValue" || undefined}
                          onValueChange={(next) => draft.change({ payValue: next })}
                        />
                        <span className="text-body text-secondary">{t(payKind === "FIXED" ? "inTotal" : "timesRate")}</span>
                      </div>
                    </SettingsField>
                  </>
                )}

                {paidAs === "TIME_OFF" && (
                  <>
                    <SettingsField
                      label={t("gives")}
                      htmlFor="overtime-gives"
                      error={problem === "timeOffRatio" ? tErrors(problem) : null}
                    >
                      <div className="flex items-center gap-2.5">
                        <DecimalInput
                          id="overtime-gives"
                          className="w-[110px] shrink-0"
                          value={timeOffRatio}
                          disabled={saving}
                          aria-invalid={problem === "timeOffRatio" || undefined}
                          onValueChange={(next) => draft.change({ timeOffRatio: next })}
                        />
                        <span className="text-body text-secondary">{t("hoursOff")}</span>
                      </div>
                    </SettingsField>
                    <LeaveTypeField
                      value={leaveTypeId}
                      storedName={terms.leaveTypeName}
                      storedId={terms.leaveTypeId}
                      disabled={saving}
                      error={problem === "leaveTypeId" ? tErrors(problem) : null}
                      onChange={(next) => draft.change({ leaveTypeId: next })}
                    />
                  </>
                )}
                <p className="text-hint text-tertiary">{t("onePerson")}</p>
              </>
            ) : (
              <OvertimeInWords terms={terms} />
            )}
          </SettingsSection>
        )}

        {canEdit && (
          <SettingsSaveRow dirty={draft.dirty} saving={saving} error={saveRefusal(update.error)} onSave={() => void save()} />
        )}
      </SettingsSheet>
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={save}
        changes={draft.changes}
      />
    </SettingsPage>
  );
};

/** The time off type the hours go to. The stored one stays readable for somebody who may not read the list. */
const LeaveTypeField: FC<{
  value: string | null;
  storedId: string | null;
  storedName?: string | null;
  disabled: boolean;
  error: string | null;
  onChange: (value: string | null) => void;
}> = ({ value, storedId, storedName, disabled, error, onChange }) => {
  const t = useTranslations("attendance.overtimeRule");
  const { types } = useLeaveTypeOptions([value, storedId]);
  const options = types.map((type) => ({ value: type.id, label: type.name }));
  if (storedId && storedName && !options.some((one) => one.value === storedId)) {
    options.unshift({ value: storedId, label: storedName });
  }
  return (
    <SettingsField label={t("addTo")} htmlFor="overtime-type" error={error} hint={t("dayHint")}>
      <div className="w-full max-w-[312px]">
        <SearchableSelect
          id="overtime-type"
          options={options}
          value={value}
          onChange={onChange}
          findLabel={t("findType")}
          clearable={false}
          disabled={disabled}
        />
      </div>
    </SettingsField>
  );
};

const OvertimeInWords: FC<{ terms: OvertimeTerms }> = ({ terms }) => {
  const t = useTranslations("attendance.overtimeRule.view");
  const words = () => {
    if (terms.paidAs === "MONEY") return t(terms.payKind === "FIXED" ? "FIXED" : "RATE", { value: terms.payValue ?? 0 });
    if (terms.paidAs === "TIME_OFF") return t("TIME_OFF", { hours: terms.timeOffRatio ?? 0, type: terms.leaveTypeName ?? "" });
    return t("NOT_PAID");
  };
  return <p className="flex min-h-10 items-center text-record text-primary">{words()}</p>;
};
