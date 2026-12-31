"use client";

import { useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, PencilEdit02Icon, UserRemove01Icon } from "@hugeicons/core-free-icons";
import type { TimeOffPolicy, TimeOffPolicyAssignment } from "@/models/timeOff";
import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { TimeOffAssignmentSameTypeDTO } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto";
import { TimeOffPolicyAssignmentStatus } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto/TimeOffPolicyAssignmentStatus";
import { AssignPeopleModal } from "@/components/audience/assignment/AssignPeopleModal";
import { AssignmentHistoryList, HistoryToggle } from "@/components/audience/assignment/history/AssignmentHistory";
import { useCanAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useAskTimeOffAssignmentImpact } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffAssignmentImpact";
import { useTimeOffPolicyAssignments } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/useTimeOffPolicyAssignments";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/timeOff/utils";
import { SettingsCell, SettingsList, SettingsRow, SettingsSheet } from "@/components/modules/settings/shared/SettingsSheet";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { SelectionBar } from "@/components/ui/SelectionBar";
import { useDateFormatter, useShortDates } from "@/lib/date";
import { AssignGrantField, grantToSend } from "../GrantChoiceField";
import { SwitchPolicyDialog } from "../SwitchPolicyDialog";
import { AdjustBalancesDialog } from "./AdjustBalancesDialog";
import { PolicyAssignmentWarning } from "./PolicyAssignmentWarning";
import { RemovePeopleDialog } from "./RemovePeopleDialog";

type SwitchQuestion = {
  same: TimeOffAssignmentSameTypeDTO;
  effectiveFrom: string;
  answer: (switchPolicy: boolean) => Promise<void>;
};

/** Who has the policy: since when, and what each has left. */
export const PolicyPeopleTab: FC<{ policy: TimeOffPolicy; isArchived: boolean }> = ({ policy, isArchived }) => {
  const t = useTranslations("timeOff.policyPeople");
  const formatDate = useDateFormatter();
  const dates = useShortDates();
  // UX only: assigning and ending ask for EDIT, a balance for the people's time off.
  const canAssign = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "EDIT") && !isArchived;
  const canAdjust = useCanAccess("PEOPLE.TIME_OFF", "MANAGE") && !isArchived && !policy.unlimitedQuota;
  const { data, isLoading, error, refetch } = useTimeOffPolicyAssignments({ policyId: policy.id });
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [grant, setGrant] = useState<TimeOffGrantChoice | null>(null);
  const [question, setQuestion] = useState<SwitchQuestion | null>(null);
  const askImpact = useAskTimeOffAssignmentImpact();
  const [showEnded, setShowEnded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());
  const [removing, setRemoving] = useState<TimeOffPolicyAssignment[] | null>(null);
  const [adjusting, setAdjusting] = useState(false);

  const all = data ?? [];
  const nameOf = (one: TimeOffPolicyAssignment) => one.person?.name ?? t("unnamed");
  const active = all.filter((one) => one.status === TimeOffPolicyAssignmentStatus.Active);
  const ended = all.filter((one) => one.status !== TimeOffPolicyAssignmentStatus.Active);
  const term = query.trim().toLowerCase();
  const shown = (showEnded ? [...active, ...ended] : active)
    .filter((one) => nameOf(one).toLowerCase().includes(term))
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  const selected = active.filter((one) => ticked.has(one.id));
  const selectable = canAssign || canAdjust;
  const clear = () => setTicked(new Set());

  const daysLeft = (one: TimeOffPolicyAssignment): ReactNode => {
    const { balance } = one;
    if (!balance) return "—";
    const { left, used, waitsUntil } = balance;
    const aside = waitsUntil
      ? t("waitsUntil", { date: dates.date(waitsUntil) })
      : used === null ? null : t("used", { count: used, unit: policy.unit });
    return (
      <>
        {policy.unlimitedQuota ? t("noLimit") : left === null ? "—" : t("amount", { count: left, unit: policy.unit })}
        {aside ? <span className="text-tertiary"> · {aside}</span> : null}
      </>
    );
  };

  const addButton = canAssign ? (
    <Button type="button" variant="secondary" glyph="add" onClick={() => { setGrant(null); setAdding(true); }}>
      {t("add")}
    </Button>
  ) : null;
  const history = <HistoryToggle showing={showHistory} onChange={setShowHistory} />;

  let body: ReactNode;
  if (showHistory) {
    body = (
      <SettingsSheet className="max-w-[1000px] px-8 py-6">
        <div className="mb-3 flex justify-end">{history}</div>
        <AssignmentHistoryList assignableType="TIME_OFF_POLICY" assignableId={policy.id} />
      </SettingsSheet>
    );
  } else if (error && !data) {
    body = <ErrorState error={error} onRetry={() => void refetch()} />;
  } else if (!isLoading && all.length === 0) {
    body = (
      <SettingsSheet className="max-w-[1000px] py-14">
        <EmptyState
          scene="people-s"
          title={t("emptyTitle")}
          description={t("emptyText")}
          action={<div className="flex flex-col items-center gap-3">{addButton}{history}</div>}
        />
      </SettingsSheet>
    );
  } else {
    body = (
      <>
        <SettingsList
          wide={false}
          find={t("find")}
          query={query}
          onQuery={setQuery}
          tools={addButton}
          loading={isLoading}
          nothingFound={!isLoading && shown.length === 0 && term !== ""}
          bar={selected.length > 0 ? (
            <div className="px-4 pt-3">
              <SelectionBar
                count={selected.length}
                onClear={clear}
                extra={selected.length < active.length ? (
                  <Button type="button" variant="link" size="sm" className="px-0 text-accent-text" onClick={() => setTicked(new Set(active.map((one) => one.id)))}>
                    {t("selectAll", { count: active.length })}
                  </Button>
                ) : null}
                actions={[
                  ...(canAdjust ? [{ key: "adjust", label: t("adjustBalance"), icon: PencilEdit02Icon, onClick: () => setAdjusting(true) }] : []),
                  ...(canAssign ? [{ key: "remove", label: t("remove.confirm"), icon: UserRemove01Icon, danger: true, onClick: () => setRemoving(selected) }] : []),
                ]}
              />
            </div>
          ) : undefined}
          columns={[
            { label: t("columns.person"), width: "minmax(0,2fr)" },
            { label: t("columns.since"), width: "minmax(0,1.2fr)" },
            { label: t("columns.left"), width: "minmax(0,1.4fr)" },
          ]}
        >
          {shown.map((one) => {
            const isActive = one.status === TimeOffPolicyAssignmentStatus.Active;
            const from = formatDate(one.effectiveFrom, { style: "medium" });
            return (
              <SettingsRow
                key={one.id}
                end={canAssign && isActive ? (
                  <Button type="button" variant="ghost" size="icon-sm" title={t("removeOne")} aria-label={t("removeNamed", { name: nameOf(one) })} onClick={() => setRemoving([one])} className="text-tertiary">
                    <Icon icon={Cancel01Icon} size="sm" />
                  </Button>
                ) : <span />}
              >
                <span role="cell" className="flex min-w-0 items-center gap-3">
                  {selectable ? (
                    <Checkbox
                      aria-label={t("select", { name: nameOf(one) })}
                      disabled={!isActive}
                      checked={isActive && ticked.has(one.id)}
                      onCheckedChange={() => setTicked((before) => {
                        const next = new Set(before);
                        if (!next.delete(one.id)) next.add(one.id);
                        return next;
                      })}
                    />
                  ) : null}
                  <UserChip leading id={one.userId} name={nameOf(one)} avatarUrl={one.person?.avatarUrl} />
                </span>
                <SettingsCell quiet>
                  {one.effectiveTo ? t("fromTo", { from, to: formatDate(one.effectiveTo, { style: "medium" }) }) : from}
                </SettingsCell>
                <SettingsCell>{isActive ? daysLeft(one) : t("ended")}</SettingsCell>
              </SettingsRow>
            );
          })}
        </SettingsList>
        <div className="mx-auto mt-3 flex w-full max-w-[920px] items-center gap-3">
          {ended.length > 0 ? (
            <Button type="button" variant="ghost" size="sm" className="text-tertiary" onClick={() => setShowEnded((now) => !now)}>
              {showEnded ? t("hideEnded", { count: ended.length }) : t("showEnded", { count: ended.length })}
            </Button>
          ) : null}
          <span className="ml-auto">{history}</span>
        </div>
      </>
    );
  }

  // The windows keep one place in the tree whichever body is drawn: the first person added turns the empty page
  // into the list, and an open window must not start over.
  return (
    <div>
      <div>{body}</div>
      <AssignPeopleModal
        isOpen={adding}
        onCloseAction={() => setAdding(false)}
        basePath="/time-off/policies"
        assignableId={policy.id}
        assignableName={policy.name}
        kind="policy"
        semantics="add"
        temporal
        invalidateKeys={[[TIME_OFF_QUERY_KEY]]}
        renderSelectionWarning={(userIds, effectiveFrom) => (
          <>
            <AssignGrantField policyId={policy.id} userIds={userIds} effectiveFrom={effectiveFrom} value={grant} onChange={setGrant} />
            <PolicyAssignmentWarning policyId={policy.id} userIds={userIds} effectiveFrom={effectiveFrom} />
          </>
        )}
        requestExtras={{ firstPeriodGrant: grant }}
        beforeAdding={async (userIds, effectiveFrom, add) => {
          const known = await askImpact({ policyId: policy.id, userIds, effectiveFrom });
          if (!known.sameType) return false;
          setQuestion({
            same: known.sameType,
            effectiveFrom,
            answer: (switchPolicy) => add({ firstPeriodGrant: grantToSend(grant, known), switchPolicy }),
          });
          return true;
        }}
        currentHolderIds={active.map((one) => one.userId)}
      />
      {question ? (
        <SwitchPolicyDialog
          same={question.same}
          policy={policy}
          effectiveFrom={question.effectiveFrom}
          onAnswerAction={async (switchPolicy) => {
            await question.answer(switchPolicy);
            setQuestion(null);
          }}
          onCloseAction={() => setQuestion(null)}
        />
      ) : null}
      {removing ? (
        <RemovePeopleDialog
          policyId={policy.id}
          policyName={policy.name}
          people={removing}
          onDone={() => { setRemoving(null); clear(); }}
          onClose={() => setRemoving(null)}
        />
      ) : null}
      {adjusting ? (
        <AdjustBalancesDialog
          policyId={policy.id}
          policyName={policy.name}
          color={policy.color}
          unit={policy.unit}
          people={selected}
          onDone={() => { setAdjusting(false); clear(); }}
          onClose={() => setAdjusting(false)}
        />
      ) : null}
    </div>
  );
};
