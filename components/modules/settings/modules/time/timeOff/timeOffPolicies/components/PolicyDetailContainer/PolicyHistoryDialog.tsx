"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import type { TimeOffPolicyHistoryEntryDTO, TimeOffPolicyPart } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { Avatar, AvatarFallback } from "@/components/desact/avatar";
import { Dialog, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { momentDay, useShortDates } from "@/lib/date";
import type { TagColor } from "@/lib/theme/tags";
import { useTimeOffPolicyHistory } from "../../hooks/useTimeOffPolicyHistory";
import { usePolicyChangeWords } from "./usePolicyChangeWords";
import { initialsOf } from "@/models/user/personName";

const ACTIONS = [
  "TIME_OFF_POLICY_CREATED", "TIME_OFF_POLICY_DUPLICATED", "TIME_OFF_POLICY_ACTIVATED", "TIME_OFF_POLICY_TURNED_OFF",
  "TIME_OFF_POLICY_ARCHIVED",
  "TIME_OFF_POLICY_UNARCHIVED", "TIME_OFF_POLICY_CHANGE_PLANNED", "TIME_OFF_POLICY_CHANGE_PLAN_REMOVED",
] as const;
type Action = (typeof ACTIONS)[number];
const isAction = (action: string): action is Action => (ACTIONS as readonly string[]).includes(action);

/** Every change of a policy, the newest first: who, when, and each rule's old and new value. Mounted while open. */
export const PolicyHistoryDialog: FC<{ policyId: string; name: string; color: TagColor; onClose: () => void }> = ({
  policyId,
  name,
  color,
  onClose,
}) => {
  const t = useTranslations("timeOff.policyHistory");
  const { data, error, refetch } = useTimeOffPolicyHistory(policyId);
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent aria-describedby={undefined} className="grid max-h-[calc(100vh-4rem)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden sm:max-w-[560px]">
        <DialogTitle className="flex min-w-0 items-center gap-2 pr-8">
          <span className="shrink-0">{t("title")}</span>
          <PolicyMarker color={color} />
          <span className="truncate">{name}</span>
        </DialogTitle>
        <div className="min-h-0 overflow-y-auto">
          {error && !data ? (
            <ErrorState compact error={error} title={t("errorTitle")} message={t("errorText")} onRetry={() => void refetch()} />
          ) : !data ? (
            <div role="status" aria-label={t("loading")}>
              {[0, 1, 2].map((entry) => (
                <div key={entry} className="flex flex-col gap-3 border-t border-divider py-4 first:border-t-0">
                  <span className="shimmer h-6 w-44 rounded-control bg-mist" />
                  <span className="shimmer h-5 w-4/5 rounded-control bg-mist" />
                </div>
              ))}
            </div>
          ) : (
            <ol>{data.map((entry) => <Entry key={entry.id} entry={entry} />)}</ol>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const Entry: FC<{ entry: TimeOffPolicyHistoryEntryDTO }> = ({ entry }) => {
  const t = useTranslations("timeOff.policyHistory");
  const dates = useShortDates();
  const say = usePolicyChangeWords();
  const person = entry.actorName ?? t("system");
  const parts = [...new Set(entry.changes.map((change) => change.part))];
  return (
    <li className="border-t border-divider py-4 first:border-t-0">
      <p className="flex items-center gap-2.5">
        <Avatar className="size-6"><AvatarFallback name={person}>{initialsOf(person)}</AvatarFallback></Avatar>
        <span className="text-body font-medium text-primary">{person}</span>
        <span className="text-label font-normal text-tertiary">{dates.date(momentDay(entry.at))}</span>
      </p>
      <dl className="mt-2 pl-[34px]">
        {isAction(entry.action) ? (
          <Line part={t("policy")}><span className="font-semibold text-primary">{t(`actions.${entry.action}`)}</span></Line>
        ) : null}
        {parts.map((part) => (
          <Line key={part ?? "other"} part={part ? t(`parts.${part satisfies TimeOffPolicyPart}`) : t("policy")}>
            {entry.changes.filter((change) => change.part === part).map((change) => {
              const { was, now } = say(change);
              return (
                <span key={change.field} className="flex flex-wrap items-center gap-x-2">
                  {was !== null ? <><s className="text-tertiary">{was}</s><span aria-hidden className="text-tertiary">→</span></> : null}
                  <span className="font-semibold text-primary">{now}</span>
                </span>
              );
            })}
          </Line>
        ))}
      </dl>
    </li>
  );
};

const Line: FC<{ part: string; children: React.ReactNode }> = ({ part, children }) => (
  <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-3 py-1 text-body">
    <dt className="text-tertiary">{part}</dt>
    <dd className="flex flex-col gap-1">{children}</dd>
  </div>
);
