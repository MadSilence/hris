"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import type { LeaveType, TimeOffPolicy } from "@/models/timeOff";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import type { LeaveTypeArchiveImpactPerson } from "@/api/modules/timeOff/leaveTypes/dto";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { cn } from "@/lib/cn";
import { messageForError } from "@/lib/errors/errorMessages";
import { useArchiveLeaveType } from "../../hooks/useArchiveLeaveType";
import { useLeaveTypeArchiveImpact } from "../../hooks/useLeaveTypeArchiveImpact";
import { useMoveAndArchiveLeaveType } from "../../hooks/useLeaveTypeListChanges";
import { LEAVE_TYPE_ICONS } from "../../lib/leaveTypeIcons";

/**
 * Archive a category. While policies in it are on they are listed and moved to another category in the same step;
 * otherwise it asks once, naming whose waiting requests that cancels.
 */
export const ArchiveCategoryDialog: FC<{
  category: LeaveType;
  /** The other categories in use, in their order. */
  others: LeaveType[];
  policies: TimeOffPolicy[];
  onClose: () => void;
}> = ({ category, others, policies, onClose }) => {
  const t = useTranslations("timeOff.categories.archive");
  const tCommon = useTranslations("common");
  const impact = useLeaveTypeArchiveImpact(category.id);
  const archive = useArchiveLeaveType();
  const move = useMoveAndArchiveLeaveType();
  const [target, setTarget] = useState<string | null>(
    (others.find((one) => one.category === LeaveTypeCategory.Other) ?? others[0])?.id ?? null,
  );
  const on = policies.filter((one) => one.leaveTypeId === category.id && one.status === TimeOffPolicyStatus.Active);
  const moving = on.length > 0;
  const busy = archive.isPending || move.isPending;
  const refusal = archive.error ?? move.error;

  const submit = async () => {
    if (busy || (moving && !target)) return;
    try {
      if (moving && target) await move.mutateAsync({ id: category.id, targetId: target });
      else await archive.mutateAsync({ id: category.id });
      onClose();
    } catch {
      // The refusal is read from the mutation, in the window, which stays open.
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <DialogContent aria-describedby={undefined} frame="simple" className={cn("sm:max-w-[560px]", moving && "sm:max-w-[600px]")}>
        <DialogHeader>
          <DialogTitle className="break-words">{t("title", { name: category.name })}</DialogTitle>
        </DialogHeader>
        <form noValidate onSubmit={(event) => { event.preventDefault(); void submit(); }}>
          <p className="mt-3 text-body break-words text-secondary">
            {moving ? t("moveText", { count: on.length, name: category.name }) : t("text")}
          </p>
          {moving ? (
            <>
              <ul className="mt-5 max-h-64 overflow-y-auto border-t border-divider">
                {on.map((policy) => (
                  <li key={policy.id} className="flex min-h-14 items-center gap-3 border-b border-divider">
                    <PolicyMarker color={policy.color} />
                    <span className="min-w-0 flex-1 truncate text-body font-medium text-primary">{policy.name}</span>
                    {policy.people ? (
                      <span className="shrink-0 text-label font-normal text-tertiary">{t("people", { count: policy.people })}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center gap-4">
                <span className="w-32 shrink-0 text-body text-secondary">{t("moveTo")}</span>
                <div className="w-60 min-w-0">
                  <SearchableSelect
                    aria-label={t("moveTo")}
                    options={others.map((one) => ({
                      value: one.id,
                      label: one.name,
                      icon: <Icon icon={LEAVE_TYPE_ICONS[one.icon]} size="sm" />,
                    }))}
                    value={target}
                    onChange={setTarget}
                    clearable={false}
                    disabled={busy}
                  />
                </div>
              </div>
            </>
          ) : (
            <Touched impact={impact} />
          )}
          {refusal ? <FormError className="mt-4" message={messageForError(refusal)} /> : null}
          <div className="mt-6 flex justify-end gap-2">
            <DialogCancel onClick={onClose} disabled={busy}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" loading={busy} disabled={!moving && impact.isLoading}>
              {moving ? t("move") : tCommon("actions.archive")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const Touched: FC<{ impact: ReturnType<typeof useLeaveTypeArchiveImpact> }> = ({ impact }) => {
  const t = useTranslations("timeOff.categories.archive");
  const { data, isLoading, error, refetch } = impact;
  if (isLoading) return <Skeleton className="mt-4 h-5 w-64" />;
  if (error || !data) {
    return <ErrorState compact error={error} title={t("loadError")} onRetry={() => void refetch()} />;
  }
  const count = data.people.length + data.notShown;
  if (count === 0) return null;
  const line = (person: LeaveTypeArchiveImpactPerson) =>
    [
      person.waiting > 0 ? t("waiting", { count: person.waiting }) : null,
      person.kept > 0 ? t("kept", { count: person.kept }) : null,
    ].filter(Boolean).join(" · ");
  return (
    <div className="mt-4">
      <p className="text-body font-medium text-primary">{t("touched", { count })}</p>
      <ul className="mt-2 max-h-60 divide-y divide-divider overflow-y-auto border-y border-divider">
        {data.people.map((person) => (
          <li key={person.userId} className="py-2">
            <p className="text-body text-primary">{person.personName || t("somebody")}</p>
            <p className="text-hint text-secondary">{line(person)}</p>
          </li>
        ))}
      </ul>
      {data.notShown > 0 ? <p className="mt-2 text-hint text-tertiary">{t("notShown", { count: data.notShown })}</p> : null}
    </div>
  );
};
