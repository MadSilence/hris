"use client";

import { FC, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Checkbox } from "@/components/desact/checkbox";
import { InlineAlert } from "@/components/desact/alert";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useShortDates } from "@/lib/date";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import type {
  SaveTimeOffPolicyRequest,
  TimeOffGrantChoice,
  TimeOffPolicyChangeImpactItem,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import { useTimeOffPolicyChangeImpact } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicyChangeImpact";
import { GrantChoiceField } from "../GrantChoiceField";

/** What the administrator chose for the requests and people a save touches; nothing chosen leaves them as they are. */
export type PolicyChangeChoices = {
  quotaChange: TimeOffGrantChoice;
  renewalChange: TimeOffGrantChoice;
  recountRequestIds: string[];
  approveRequestIds: string[];
};

export const NO_CHOICES: PolicyChangeChoices = {
  quotaChange: "NEXT_PERIOD",
  renewalChange: "PRORATED",
  recountRequestIds: [],
  approveRequestIds: [],
};

/**
 * What the edited policy would do to leave already filed, before it is saved. A request keeps the settings it was
 * filed under unless it is ticked, one by one or all at once.
 */
export const PolicyChangeList: FC<{
  policyId: string;
  edited: SaveTimeOffPolicyRequest;
  choices: PolicyChangeChoices;
  onChange: (choices: PolicyChangeChoices) => void;
}> = ({ policyId, edited, choices, onChange }) => {
  const t = useTranslations("timeOff");
  const { format } = useDayAmount();
  const { data, isLoading, error, refetch } = useTimeOffPolicyChangeImpact(policyId, edited);

  if (isLoading) return <Skeleton className="mt-4 h-24 w-full" />;
  if (error || !data) {
    return <ErrorState compact error={error} title={t("policyWizard.changes.loadError")} onRetry={() => void refetch()} />;
  }

  const recounted = data.requests.filter((r) => r.amountThen !== null);
  const finished = data.requests.filter((r) => r.wouldFinish);
  const blocked = data.requests.filter((r) => r.blockedDays.length > 0);
  if (data.requests.length === 0 && data.peopleOnPolicy === 0 && data.shortPeriods === 0 && data.notShown === 0 && !data.conversion) {
    return <p className="mt-4 text-hint text-tertiary">{t("policyWizard.changes.none")}</p>;
  }

  return (
    <section className="mt-6 space-y-5" aria-label={t("policyWizard.changes.title")}>
      <p className="text-body font-medium text-primary">{t("policyWizard.changes.title")}</p>

      {data.conversion ? (
        <InlineAlert tone="pending">
          {t("policyWizard.changes.conversion", {
            unit: edited.policy.unit, people: data.conversion.people, requests: data.conversion.requests,
          })}
        </InlineAlert>
      ) : null}

      {data.peopleOnPolicy > 0 ? (
        <GrantChoiceField
          label={t("policyWizard.changes.quota", { count: data.peopleOnPolicy })}
          value={choices.quotaChange}
          onChange={(quotaChange) => onChange({ ...choices, quotaChange })}
        />
      ) : null}

      {data.shortPeriods > 0 ? (
        <GrantChoiceField
          label={t("policyWizard.changes.renewal", { count: data.shortPeriods })}
          value={choices.renewalChange}
          onChange={(renewalChange) => onChange({ ...choices, renewalChange })}
        />
      ) : null}

      <Pick
        title={t("policyWizard.changes.recount", { count: recounted.length })}
        hint={t("policyWizard.changes.recountHint")}
        all={t("policyWizard.changes.recountAll")}
        items={recounted}
        picked={choices.recountRequestIds}
        onPick={(recountRequestIds) => onChange({ ...choices, recountRequestIds })}
        detail={(r) => (
          <>
            {t("policyWizard.changes.amount", { unit: edited.policy.unit, before: format(r.amountNow), after: format(r.amountThen ?? 0) })}
            {r.underWay ? ` · ${t("policyWizard.changes.underWay")}` : ""}
          </>
        )}
      />

      <Pick
        title={t("policyWizard.changes.finish", { count: finished.length })}
        hint={t("policyWizard.changes.finishHint")}
        all={t("policyWizard.changes.finishAll")}
        items={finished}
        picked={choices.approveRequestIds}
        onPick={(approveRequestIds) => onChange({ ...choices, approveRequestIds })}
        detail={(r) => t("policyWizard.changes.days", { unit: edited.policy.unit, count: r.amountNow, amount: format(r.amountNow) })}
      />

      {blocked.length > 0 ? (
        <InlineAlert tone="pending">
          <p className="font-medium">{t("policyWizard.changes.blocked", { count: blocked.length })}</p>
          <p className="mt-1 text-hint">{t("policyWizard.changes.blockedHint")}</p>
          <ul className="mt-2 space-y-1">
            {blocked.map((r) => <li key={r.requestId}><Who item={r} /></li>)}
          </ul>
        </InlineAlert>
      ) : null}

      {data.notShown > 0 ? (
        <p className="text-hint text-tertiary">{t("policyWizard.changes.notShown", { count: data.notShown })}</p>
      ) : null}
    </section>
  );
};

const Who: FC<{ item: TimeOffPolicyChangeImpactItem }> = ({ item }) => {
  const t = useTranslations("timeOff");
  const dates = useShortDates();
  return (
    <span className="min-w-0 text-body text-primary">
      {item.personName || t("policyWizard.changes.somebody")}
      <span className="text-secondary">
        {" · "}
        {item.startDate === item.endDate
          ? dates.date(item.startDate)
          : t("policyWizard.changes.dates", { from: dates.date(item.startDate), to: dates.date(item.endDate) })}
      </span>
    </span>
  );
};

const Pick: FC<{
  title: string;
  hint: string;
  all: string;
  items: TimeOffPolicyChangeImpactItem[];
  picked: string[];
  onPick: (ids: string[]) => void;
  detail: (item: TimeOffPolicyChangeImpactItem) => ReactNode;
}> = ({ title, hint, all, items, picked, onPick, detail }) => {
  if (items.length === 0) return null;
  const chosen = items.filter((r) => picked.includes(r.requestId)).length;
  return (
    <div>
      <p className="text-body font-medium text-primary">{title}</p>
      <p className="mt-0.5 text-hint text-tertiary">{hint}</p>
      <div className="mt-2 divide-y divide-divider rounded-card border border-divider">
        {items.length > 1 ? (
          <label className="flex cursor-pointer items-center gap-3 px-4 py-2 text-body font-medium text-primary">
            <Checkbox
              checked={chosen === items.length ? true : chosen > 0 ? "indeterminate" : false}
              onCheckedChange={(v) => onPick(v === true ? items.map((r) => r.requestId) : [])}
            />
            {all}
          </label>
        ) : null}
        {items.map((r) => (
          <label key={r.requestId} className="flex cursor-pointer items-center gap-3 px-4 py-2">
            <Checkbox
              checked={picked.includes(r.requestId)}
              onCheckedChange={(v) =>
                onPick(v === true ? [...picked, r.requestId] : picked.filter((id) => id !== r.requestId))}
            />
            <Who item={r} />
            <span className="ml-auto shrink-0 text-hint text-secondary">{detail(r)}</span>
          </label>
        ))}
      </div>
    </div>
  );
};
