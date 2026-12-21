"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import type { LeaveTypeArchiveImpactPerson } from "@/api/modules/timeOff/leaveTypes/dto";
import { useLeaveTypeArchiveImpact } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/hooks/useLeaveTypeArchiveImpact";

type Props = {
  /** The leave type to archive; null keeps the dialog closed. */
  leaveType: { id: string; name: string } | null;
  isLoading: boolean;
  onConfirmAction: () => void | Promise<unknown>;
  onCancelAction: () => void;
};

/** Archive a leave type, after naming whose waiting requests it cancels and whose approved time off stays. */
export const ArchiveLeaveTypeModal: FC<Props> = ({ leaveType, isLoading, onConfirmAction, onCancelAction }) => {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  return (
    <ConfirmActionModal
      isOpen={leaveType !== null}
      title={t("leaveTypes.archive.title", { name: leaveType?.name ?? "" })}
      description={t("leaveTypes.archive.description")}
      confirmLabel={tCommon("actions.archive")}
      isLoading={isLoading}
      onConfirmAction={onConfirmAction}
      onCancelAction={onCancelAction}
    >
      {leaveType ? <Touched leaveTypeId={leaveType.id} /> : null}
    </ConfirmActionModal>
  );
};

const Touched: FC<{ leaveTypeId: string }> = ({ leaveTypeId }) => {
  const t = useTranslations("timeOff");
  const { data, isLoading, error, refetch } = useLeaveTypeArchiveImpact(leaveTypeId);

  if (isLoading) return <Skeleton className="h-24 w-full" />;
  if (error || !data) {
    return <ErrorState compact error={error} title={t("leaveTypes.archive.loadError")} onRetry={() => void refetch()} />;
  }
  const count = data.people.length + data.notShown;
  if (count === 0) return <p className="text-body text-secondary">{t("leaveTypes.archive.nobody")}</p>;

  const lines = (p: LeaveTypeArchiveImpactPerson) =>
    [
      p.waiting > 0 ? t("leaveTypes.archive.waiting", { count: p.waiting }) : null,
      p.kept > 0 ? t("leaveTypes.archive.kept", { count: p.kept }) : null,
    ].filter((line): line is string => line !== null);

  return (
    <div>
      <p className="text-body font-medium text-primary">{t("leaveTypes.archive.touched", { count })}</p>
      {data.people.length > 0 ? (
        <ul className="mt-2 max-h-60 divide-y divide-divider overflow-y-auto rounded-card border border-divider">
          {data.people.map((p) => (
            <li key={p.userId} className="px-4 py-2">
              <p className="text-body text-primary">{p.personName || t("policyWizard.changes.somebody")}</p>
              <p className="text-hint text-secondary">{lines(p).join(" · ")}</p>
            </li>
          ))}
        </ul>
      ) : null}
      {data.notShown > 0 ? (
        <p className="mt-2 text-hint text-tertiary">{t("leaveTypes.archive.notShown", { count: data.notShown })}</p>
      ) : null}
    </div>
  );
};
