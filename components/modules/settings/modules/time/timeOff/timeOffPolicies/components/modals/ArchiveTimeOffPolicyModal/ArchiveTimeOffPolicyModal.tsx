"use client";

import { FC } from "react";
import { PolicyInTitle } from "../../PolicyInTitle";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { ArchiveConsequencesNotice } from "@/components/modules/archive";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { TimeOffPolicyUnit, type TimeOffPolicyArchiveImpactPerson } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { useTimeOffPolicyArchiveImpact } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicyArchiveImpact";

type Props = {
  /** The policy to archive; null keeps the dialog closed. */
  policy: { id: string; name: string; color: string } | null;
  isLoading: boolean;
  errorMessage?: string | null;
  onConfirmAction: () => void | Promise<unknown>;
  onCancelAction: () => void;
};

/** Archive a policy, after saying whom it touches, what each of them loses and what stays. */
export const ArchiveTimeOffPolicyModal: FC<Props> = ({ policy, isLoading, errorMessage, onConfirmAction, onCancelAction }) => {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  const impact = useTimeOffPolicyArchiveImpact(policy?.id ?? null);
  return (
    <ConfirmActionModal
      isOpen={policy !== null}
      title={t.rich("policies.archive.title", {
        name: policy?.name ?? "",
        policy: (chunks) => <PolicyInTitle color={policy?.color ?? ""}>{chunks}</PolicyInTitle>,
      })}
      description={t("policies.archive.description")}
      confirmLabel={tCommon("actions.archive")}
      isLoading={isLoading}
      confirmDisabled={impact.isLoading}
      errorMessage={errorMessage}
      onConfirmAction={onConfirmAction}
      onCancelAction={onCancelAction}
    >
      <Touched impact={impact} />
      <ArchiveConsequencesNotice automations={impact.data?.automations} plannedChangeOn={impact.data?.plannedChangeOn} />
    </ConfirmActionModal>
  );
};

const Touched: FC<{ impact: ReturnType<typeof useTimeOffPolicyArchiveImpact> }> = ({ impact }) => {
  const t = useTranslations("timeOff");
  const { format } = useDayAmount();
  const { data, isLoading, error, refetch } = impact;

  if (isLoading) return <Skeleton className="h-24 w-full" />;
  if (error || !data) {
    return <ErrorState compact error={error} title={t("policies.archive.loadError")} onRetry={() => void refetch()} />;
  }
  const count = data.people.length + data.notShown;
  if (count === 0) return <p className="text-body text-secondary">{t("policies.archive.nobody")}</p>;

  const unit = data.unit === TimeOffPolicyUnit.Hours ? "hours" : "days";
  const lost = (p: TimeOffPolicyArchiveImpactPerson) =>
    [
      p.waiting > 0 ? t("policies.archive.waiting", { count: p.waiting }) : null,
      p.kept > 0 ? t("policies.archive.kept", { count: p.kept }) : null,
      p.left !== null && p.left !== 0 ? t("policies.archive.left", { unit, count: p.left, amount: format(p.left) }) : null,
    ].filter((line): line is string => line !== null);

  return (
    <div>
      <p className="text-body font-medium text-primary">{t("policies.archive.touched", { count })}</p>
      {data.people.length > 0 ? (
        <ul className="mt-2 max-h-60 divide-y divide-divider overflow-y-auto rounded-card border border-divider">
          {data.people.map((p) => (
            <li key={p.userId} className="px-4 py-2">
              <p className="text-body text-primary">{p.personName || t("policyWizard.changesList.somebody")}</p>
              <p className="text-hint text-secondary">
                {lost(p).join(" · ") || t("policies.archive.nothingLost")}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
      {data.notShown > 0 ? (
        <p className="mt-2 text-hint text-tertiary">{t("policies.archive.notShown", { count: data.notShown })}</p>
      ) : null}
    </div>
  );
};
