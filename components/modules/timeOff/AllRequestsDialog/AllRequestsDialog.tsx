"use client";

import { FC, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CancelCircleIcon, Message01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { ListLoading } from "@/components/ui/PeoplePicker";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import type { TimeOffPolicy, TimeOffRequest } from "@/models/timeOff";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { ANY, CancelLeaveRequestDialog, RequestFilterMenu, useLeaveStatus } from "@/components/modules/timeOff";
import { useCancelOwnRequest } from "@/components/modules/timeOff/lib/useCancelOwnRequest";
import { lengthOf, requestUnitOf, takenWords } from "@/components/modules/timeOff/lib/leaveWords";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { PastLeaves, usePastLeaves } from "./PastLeaves";
import { compareNames } from "@/lib/compareNames";

const LIVE = new Set<string>([TimeOffRequestStatus.Pending, TimeOffRequestStatus.Approved, TimeOffRequestStatus.CancellationPending]);

/**
 * **All requests**: Policy and Status filters, then Coming up and each year with the days taken in it, Declined
 * included. A row opens the request in full in its place. A waiting request offers "Cancel request" on hover (always
 * on a touch screen); nothing else is done from the row.
 */
export const AllRequestsDialog: FC<{
  userId: string;
  requests: TimeOffRequest[];
  policyMap: Map<string, TimeOffPolicy>;
  /** The person's first name, for the confirm's words on somebody else's request. */
  firstName: string | null;
  /** Hidden while a request is open in its place. */
  open: boolean;
  onOpenRequest: (requestId: string) => void;
  onClose: () => void;
}> = ({ userId, requests, policyMap, firstName, open, onOpenRequest, onClose }) => {
  const t = useTranslations("leave");
  const tCalendar = useTranslations("calendar");
  const spanText = useLeaveSpanText();
  const statusOf = useLeaveStatus();
  const todayISO = useCompanyToday();

  const { userId: me } = useCurrentUser();
  const own = me === userId;
  const [policyFilter, setPolicyFilter] = useState(ANY);
  const [statusFilter, setStatusFilter] = useState(ANY);
  const pastLeaves = usePastLeaves(userId);
  const cancelOwnRequest = useCancelOwnRequest();
  const [confirming, setConfirming] = useState<TimeOffRequest | null>(null);

  const policies = useMemo(() => {
    const ids = [...new Set(requests.map((r) => r.policyId))];
    return ids.map((id) => ({ id, name: policyMap.get(id)?.name ?? tCalendar("balances.fallbackName") }))
      .sort((a, b) => compareNames(a.name, b.name));
  }, [requests, policyMap, tCalendar]);

  const filtered = requests.filter((r) =>
    (policyFilter === ANY || r.policyId === policyFilter) && (statusFilter === ANY || r.status === statusFilter));
  const comingUp = filtered.filter((r) => LIVE.has(r.status) && r.endDate >= todayISO)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const comingIds = new Set(comingUp.map((r) => r.id));
  const byYear = new Map<number, TimeOffRequest[]>();
  for (const r of filtered.filter((x) => !comingIds.has(x.id)).sort((a, b) => b.startDate.localeCompare(a.startDate))) {
    const year = Number(r.startDate.slice(0, 4));
    byYear.set(year, [...(byYear.get(year) ?? []), r]);
  }

  const row = (r: TimeOffRequest) => {
    const policy = policyMap.get(r.policyId);
    const status = statusOf(r.status);
    const cancellable = r.status === TimeOffRequestStatus.Pending && r.cancel === "AT_ONCE";
    return (
      <div key={r.id} className="border-b border-divider">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onOpenRequest(r.id)}
          onKeyDown={(e) => { if (e.key === "Enter") onOpenRequest(r.id); }}
          className="group grid h-12 cursor-pointer grid-cols-[minmax(0,200px)_minmax(0,140px)_120px_24px_1fr_auto] items-center gap-3 px-1 text-body hover:bg-subtle"
        >
          <span className="flex min-w-0 items-center gap-2">
            <PolicyMarker color={policy?.color} />
            <span className="truncate font-medium text-primary">
              {spanText(spanOf(r), { weekday: true })}
            </span>
          </span>
          <span className="truncate text-secondary">{policy?.name ?? tCalendar("balances.fallbackName")}</span>
          <span className="text-secondary tabular-nums">{lengthOf(t, r.requestedAmount, requestUnitOf(policy, r.countingMode))}</span>
          <span className="text-tertiary">
            {r.reason ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span aria-label={t("all.hasNote")} className="inline-flex"><Icon icon={Message01Icon} size="sm" /></span>
                </TooltipTrigger>
                <TooltipContent>{r.reason}</TooltipContent>
              </Tooltip>
            ) : null}
          </span>
          <span className="flex justify-end">
            <StatusBadge status={status.tone} label={status.label} />
          </span>
          <span className="flex w-9 items-center justify-end" onClick={(e) => e.stopPropagation()}>
            {cancellable ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label={t("all.cancelRequest")}
                          className="text-danger-text opacity-0 group-hover:opacity-100 focus-visible:opacity-100 touch:opacity-100"
                          onClick={() => (own ? void cancelOwnRequest(r.id) : setConfirming(r))}>
                    <Icon icon={CancelCircleIcon} size="sm" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("all.cancelRequest")}</TooltipContent>
              </Tooltip>
            ) : null}
          </span>
        </div>
      </div>
    );
  };

  const yearTaken = (rows: TimeOffRequest[]) =>
    takenWords(t, rows.filter((r) => r.status === TimeOffRequestStatus.Approved)
      .map((r) => ({ amount: r.requestedAmount, inHours: policyMap.get(r.policyId)?.unit === TimeOffPolicyUnit.Hours })));

  const filteredOut = policyFilter !== ANY || statusFilter !== ANY;

  return (
    <>
      <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
        <DialogContent size="lg" aria-describedby={undefined} className="max-h-[calc(100vh-2rem)] grid-rows-[auto_auto_minmax(0,1fr)] gap-4">
          <DialogTitle className="font-heading">{t("all.title")}</DialogTitle>

          <div className="flex flex-wrap items-center gap-2">
            <RequestFilterMenu
              label={t("all.policy")}
              value={policyFilter}
              onChange={setPolicyFilter}
              options={[{ value: ANY, label: t("all.anyPolicy") }, ...policies.map((p) => ({ value: p.id, label: p.name }))]}
            />
            <RequestFilterMenu
              label={t("all.status")}
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: ANY, label: t("all.anyStatus") },
                ...Object.values(TimeOffRequestStatus).map((s) => {
                  const { tone, label } = statusOf(s);
                  return { value: s, label, chip: <StatusBadge status={tone} label={label} size="sm" /> };
                }),
              ]}
            />
          </div>

          <ScrollFade className="max-h-[520px] min-h-0 pb-6">
            {filtered.length === 0 && (filteredOut || pastLeaves.data?.length === 0) ? (
              <p className="py-6 text-center text-body text-tertiary">{filteredOut ? t("all.emptyFiltered") : t("all.empty")}</p>
            ) : null}
            {filtered.length === 0 && !filteredOut && pastLeaves.isLoading ? <ListLoading /> : null}
            {comingUp.length > 0 ? (
              <section>
                <p className="pb-1 text-hint font-medium text-tertiary">{t("all.comingUp")}</p>
                {comingUp.map(row)}
              </section>
            ) : null}
            {[...byYear.entries()].map(([year, rows]) => (
              <section key={year}>
                <p className="flex items-center gap-2.5 pt-4 pb-1">
                  <span className="text-hint font-medium text-tertiary">{year}</span>
                  <span className="text-label font-normal text-tertiary">{t("history.yearTaken", { length: yearTaken(rows) })}</span>
                </p>
                {rows.map(row)}
              </section>
            ))}
            {/* It has no policy of ours and no status to match. */}
            {filteredOut ? null : <PastLeaves leaves={pastLeaves} />}
          </ScrollFade>
        </DialogContent>
      </Dialog>

      <CancelLeaveRequestDialog
        request={confirming}
        policy={confirming ? policyMap.get(confirming.policyId) : undefined}
        own={own}
        firstName={firstName}
        onClose={() => setConfirming(null)}
      />
    </>
  );
};
