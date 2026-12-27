"use client";

import { useId, useState, type FC, type FormEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, Delete02Icon, SquareLock02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { LeaveTypeCategory, LeaveTypeStatus } from "@/api/modules/timeOff/leaveTypes/dto";
import {
  TimeOffAwayLimit,
  TimeOffBusyTimeBehavior,
  TimeOffBusyTimeScope,
  type TimeOffBusyTimeDTO,
} from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogClose, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { FormError } from "@/components/feedback/FormError";
import { useLeaveTypes } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypes";
import { useDeleteTimeOffBusyTime } from "@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/hooks/useDeleteTimeOffBusyTime";
import { useSaveTimeOffBusyTime } from "@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/hooks/useSaveTimeOffBusyTime";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { DateRangePicker } from "@/components/ui/DatePicker";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";
import { changedFields } from "@/lib/changedFields";
import { useBusyTimeWords } from "../BusyTimesList";
import { behaviorOf, emptyBusyTime, missingIn, requestOf, valuesOf, type BusyTimeKind, type BusyTimeValues } from "./busyTimeForm";
import { UnitsField } from "./UnitsField";

const KIND_ICONS: Record<BusyTimeKind, IconSvgElement> = { NOBODY: SquareLock02Icon, FEW: UserGroupIcon };

type Props = {
  /** The one being changed; absent when adding. */
  busyTime?: TimeOffBusyTimeDTO;
  initial?: BusyTimeValues;
  onClose: () => void;
};

/** Mounted while open. */
export const BusyTimeDialog: FC<Props> = ({ busyTime, initial, onClose }) => {
  const t = useTranslations("timeOff.busyTimes.form");
  const tCommon = useTranslations("common");
  const id = useId();
  const words = useBusyTimeWords();
  const leaveTypes = useLeaveTypes();
  const save = useSaveTimeOffBusyTime();
  const remove = useDeleteTimeOffBusyTime();
  const [start] = useState<BusyTimeValues>(() => (busyTime ? valuesOf(busyTime) : initial ?? emptyBusyTime("NOBODY")));
  const [values, setValues] = useState(start);
  const [tried, setTried] = useState(false);
  const [asking, setAsking] = useState<"leave" | "delete" | null>(null);

  // An archived category stays on a busy time that already holds it.
  const types = (leaveTypes.data ?? []).filter(
    (type) => type.status !== LeaveTypeStatus.Archived || values.leaveTypeIds?.includes(type.id),
  );
  const covered = types.filter((type) => type.category !== LeaveTypeCategory.Sick).map((type) => type.id);
  const missing = tried ? missingIn(values, covered) : new Set<never>();
  const dirty = JSON.stringify(values) !== JSON.stringify(start);
  const few = values.kind === "FEW";

  const change = (part: Partial<BusyTimeValues>) => setValues((before) => ({ ...before, ...part }));
  const toggleType = (type: string, on: boolean) => {
    const now = values.leaveTypeIds ?? covered;
    change({ leaveTypeIds: on ? [...now, type] : now.filter((one) => one !== type) });
  };
  const close = () => {
    if (save.isPending) return;
    if (dirty) setAsking("leave");
    else onClose();
  };
  const send = async (): Promise<boolean> => {
    if (save.isPending || !leaveTypes.data) return false;
    setTried(true);
    if (missingIn(values, covered).size > 0) return false;
    try {
      await save.mutateAsync({ ...requestOf(values, covered), id: busyTime?.id });
    } catch {
      // The refusal is the mutation's error, shown over the buttons.
      return false;
    }
    onClose();
    return true;
  };

  const units =
    values.scope === TimeOffBusyTimeScope.Company ? null : values.scope === TimeOffBusyTimeScope.Team ? "team" : "department";

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent
          frame="simple"
          hideClose
          className="p-7 pt-6 sm:max-w-[680px]"
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            // Delete comes first in the window: focused, its tooltip opens and takes the first Escape.
            event.preventDefault();
            document.getElementById(`${id}-name`)?.focus();
          }}
        >
          <form
            noValidate
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              void send();
            }}
          >
            <div className="flex items-center gap-2">
              <DialogTitle className="mr-auto min-w-0">{t(busyTime ? "editTitle" : "addTitle")}</DialogTitle>
              {busyTime && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label={tCommon("actions.delete")} onClick={() => setAsking("delete")}>
                      <Icon icon={Delete02Icon} className="text-tertiary" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{tCommon("actions.delete")}</TooltipContent>
                </Tooltip>
              )}
              <DialogClose asChild>
                <Button type="button" variant="ghost" size="icon-sm" aria-label={tCommon("actions.close")}>
                  <Icon icon={Cancel01Icon} className="text-tertiary" />
                </Button>
              </DialogClose>
            </div>

            <label htmlFor={`${id}-name`} className="mt-4 mb-1.5 block text-label font-normal text-secondary">{t("name")}</label>
            <Input
              id={`${id}-name`}
              value={values.name}
              maxLength={120}
              placeholder={t("namePlaceholder")}
              aria-invalid={missing.has("name") || undefined}
              onChange={(event) => change({ name: event.target.value })}
            />
            {missing.has("name") && <FieldError>{t("nameMissing")}</FieldError>}

            <h3 id={`${id}-kind`} className="mt-[22px] mb-3 text-card-title text-primary">{t("howMany")}</h3>
            <div role="radiogroup" aria-labelledby={`${id}-kind`} className="grid gap-3 sm:grid-cols-2">
              {(["NOBODY", "FEW"] as const).map((kind) => {
                const on = values.kind === kind;
                return (
                  <button
                    key={kind}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => change({ kind })}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-task-column border p-4 text-left outline-none focus-visible:shadow-focus",
                      "transition-colors duration-(--duration-hover)",
                      on ? "border-accent ring-3 ring-accent-subtle" : "border-divider hover:border-field",
                    )}
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
                      <Icon icon={KIND_ICONS[kind]} size="sm" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-card-title text-primary">{t(`kinds.${kind}.title`)}</span>
                      <span className="text-label font-normal text-secondary">{t(`kinds.${kind}.text`)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {few && (
              <div className="mt-3">
                <div className="flex flex-wrap items-center gap-2.5 text-body text-secondary">
                  <span>{t("upTo")}</span>
                  <Input
                    inputMode="numeric"
                    aria-label={t("limitLabel")}
                    value={values.limit}
                    maxLength={5}
                    aria-invalid={missing.has("limit") || undefined}
                    onChange={(event) => change({ limit: event.target.value.replace(/\D/g, "") })}
                    className="w-18"
                  />
                  <SegmentedControl
                    size="pill"
                    fill={false}
                    aria-label={t("limitUnit")}
                    value={values.unit}
                    onChange={(unit) => change({ unit })}
                    options={[
                      { value: TimeOffAwayLimit.People as BusyTimeValues["unit"], label: t("people") },
                      { value: TimeOffAwayLimit.Percent, label: t("percent") },
                    ]}
                  />
                  <span>{t("awayAtOnce")}</span>
                </div>
                {missing.has("limit") && <FieldError>{t("limitMissing")}</FieldError>}
              </div>
            )}

            <h3 className="mt-[22px] mb-3 text-card-title text-primary">{t("whoAndWhen")}</h3>
            <div className="flex flex-col gap-[22px]">
              <Row label={t("who")}>
                <SegmentedControl
                  size="pill"
                  fill={false}
                  aria-label={t("who")}
                  value={values.scope}
                  onChange={(scope) => change({ scope })}
                  options={[
                    { value: TimeOffBusyTimeScope.Company, label: t("everyone") },
                    { value: TimeOffBusyTimeScope.Team, label: t("someTeams") },
                    { value: TimeOffBusyTimeScope.Department, label: t("someDepartments") },
                  ]}
                />
                {units && (
                  <div className="mt-2.5">
                    <UnitsField
                      key={units}
                      kind={units}
                      value={units === "team" ? values.teamIds : values.departmentIds}
                      onChange={(ids) => change(units === "team" ? { teamIds: ids } : { departmentIds: ids })}
                      known={busyTime?.units ?? []}
                      invalid={missing.has("units")}
                    />
                    {missing.has("units")
                      ? <FieldError>{t(`units.${units}.missing`)}</FieldError>
                      : few && <p className="mt-1.5 text-hint text-tertiary">{t(`units.${units}.counted`)}</p>}
                  </div>
                )}
              </Row>
              <Row label={t("when")}>
                {few && (
                  <SegmentedControl
                    size="pill"
                    fill={false}
                    aria-label={t("when")}
                    className={cn(!values.always && "mb-2.5")}
                    value={values.always ? "always" : "dates"}
                    onChange={(when) => change({ always: when === "always" })}
                    options={[{ value: "always", label: t("always") }, { value: "dates", label: t("someDates") }]}
                  />
                )}
                {(!few || !values.always) && (
                  <>
                    <div className="flex flex-wrap items-center gap-3">
                      <DateRangePicker
                        singleDay
                        value={values.range}
                        onChange={(range) => change({ range })}
                        placeholder={t("pickDays")}
                        ariaLabel={t("when")}
                        invalid={missing.has("range")}
                        className="w-65"
                      />
                      <label className="flex cursor-pointer items-center gap-2 text-body text-primary">
                        <Checkbox checked={values.yearly} onCheckedChange={(on) => change({ yearly: on === true })} />
                        {t("everyYear")}
                      </label>
                    </div>
                    {missing.has("range") && <FieldError>{t("rangeMissing")}</FieldError>}
                  </>
                )}
              </Row>
            </div>

            <h3 className="mt-[22px] mb-3 border-t border-divider pt-5 text-card-title text-primary">{t("whatHappens")}</h3>
            <div className="flex flex-col gap-4">
              <Row label={t("covers")}>
                {leaveTypes.data ? (
                  <div role="group" aria-label={t("covers")} className="flex flex-wrap gap-x-[18px] gap-y-2">
                    {types.map((type) => {
                      const sick = type.category === LeaveTypeCategory.Sick;
                      return (
                        <label key={type.id} className={cn("flex items-center gap-2 text-body text-primary", !sick && "cursor-pointer")}>
                          <Checkbox
                            checked={!sick && (values.leaveTypeIds ?? covered).includes(type.id)}
                            disabled={sick}
                            onCheckedChange={(on) => toggleType(type.id, on === true)}
                          />
                          <span className="break-words">{type.name}</span>
                        </label>
                      );
                    })}
                  </div>
                ) : leaveTypes.isError ? (
                  <Button type="button" variant="link" size="sm" onClick={() => void leaveTypes.refetch()}>{tCommon("actions.retry")}</Button>
                ) : (
                  <span className="shimmer block h-5 w-3/4 rounded-control bg-mist" />
                )}
                {missing.has("leaveTypes")
                  ? <FieldError>{t("coversMissing")}</FieldError>
                  : <p className="mt-1.5 text-hint text-tertiary">{t("sickNever")}</p>}
              </Row>
              <Row label={t("asksAnyway")}>
                <RadioGroup
                  aria-label={t("asksAnyway")}
                  value={behaviorOf(values)}
                  onValueChange={(behavior) => change({ behavior: behavior as TimeOffBusyTimeBehavior })}
                >
                  {([TimeOffBusyTimeBehavior.Block, TimeOffBusyTimeBehavior.Warn] as const).map((behavior) => (
                    <label key={behavior} className="flex cursor-pointer items-start gap-2.5">
                      <RadioGroupItem value={behavior} className="mt-0.5" />
                      <span className="flex min-w-0 flex-col">
                        <span className="text-body font-medium text-primary">{t(`behaviors.${behavior}.title`)}</span>
                        <span className="text-label font-normal text-tertiary">{t(`behaviors.${behavior}.text`)}</span>
                      </span>
                    </label>
                  ))}
                </RadioGroup>
              </Row>
              <Row label={t("note")} htmlFor={`${id}-note`}>
                <Input
                  id={`${id}-note`}
                  value={values.note}
                  maxLength={300}
                  placeholder={t(few ? (values.always ? "notePlaceholders.always" : "notePlaceholders.dates") : "notePlaceholders.nobody")}
                  onChange={(event) => change({ note: event.target.value })}
                />
              </Row>
            </div>

            <FormError message={save.error?.message ?? null} className="mt-4" />
            <div className="mt-6 flex justify-end gap-2">
              <DialogCancel disabled={save.isPending} onClick={close} />
              <Button type="submit" loading={save.isPending}>{tCommon(busyTime ? "actions.save" : "actions.add")}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={asking === "leave"}
        changes={changedFields(start, values).length}
        onCancelAction={() => setAsking(null)}
        onConfirmAction={onClose}
        onSaveAction={() => {
          setAsking(null);
          void send();
        }}
      />
      {busyTime && (
        <ConfirmActionModal
          isOpen={asking === "delete"}
          destructive
          title={t("deleteTitle", { name: busyTime.name })}
          description={busyTime.startDate ? t("deleteDays", { days: words(busyTime).days }) : t("deleteAlways")}
          confirmLabel={tCommon("actions.delete")}
          isLoading={remove.isPending}
          errorMessage={remove.error?.message}
          onCancelAction={() => {
            setAsking(null);
            remove.reset();
          }}
          onConfirmAction={() => remove.mutateAsync({ id: busyTime.id }).then(onClose, () => undefined)}
        />
      )}
    </>
  );
};

const Row: FC<{ label: string; htmlFor?: string; children: ReactNode }> = ({ label, htmlFor, children }) => {
  const Label = htmlFor ? "label" : "span";
  return (
    <div className="grid gap-x-4 gap-y-2 sm:grid-cols-[170px_minmax(0,1fr)]">
      <Label htmlFor={htmlFor} className="text-body font-medium text-primary sm:pt-2">{label}</Label>
      <div className="min-w-0">{children}</div>
    </div>
  );
};
