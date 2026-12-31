"use client";

import { FC, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Skeleton } from "@/components/desact/skeleton";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { TruncatedText } from "@/components/ui/DataTable";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { SearchBox } from "@/components/ui/SearchBox";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { ANY, RequestFilterMenu, useLeaveStatus } from "@/components/modules/timeOff";
import { lengthOf, requestUnitOf } from "@/components/modules/timeOff/lib/leaveWords";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { useCompanyTimeOffRequests } from "@/components/modules/timeOff/requests/hooks/useCompanyTimeOffRequests";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { cn } from "@/lib/cn";
import { displayName } from "@/models/user/personName";
import { compareNames } from "@/lib/compareNames";

/**
 * **All requests** of the people whose leave the reader may see: by person, policy and status, the latest leave first.
 * A row opens the request in full in its place. A policy the reader may not see reads as plain time off.
 */
export const CompanyRequestsDialog: FC<{
  /** Hidden while a request is open in its place. */
  open: boolean;
  /** Opens on what waits on this policy; the filters stay the reader's to change. */
  waitingOn?: string | null;
  /** With `waitingOn`: only those that go lower than the policy allows, until the reader picks another policy or status. */
  belowLimit?: boolean;
  onOpenRequest: (requestId: string) => void;
  onClose: () => void;
}> = ({ open, waitingOn, belowLimit = false, onOpenRequest, onClose }) => {
  const t = useTranslations("leave");
  const tCalendar = useTranslations("calendar");
  const tCommon = useTranslations("common");
  const spanText = useLeaveSpanText();
  const statusOf = useLeaveStatus();
  const [name, setName] = useState("");
  const [policyId, setPolicyId] = useState(waitingOn ?? ANY);
  const [status, setStatus] = useState<string>(waitingOn ? TimeOffRequestStatus.Pending : ANY);
  const q = useDebouncedValue(name.trim(), 300);

  const narrowed = belowLimit && policyId === waitingOn && status === TimeOffRequestStatus.Pending;

  const { data: policies } = useTimeOffPolicies();
  const policyMap = useMemo(() => new Map((policies ?? []).map((p) => [p.id, p])), [policies]);
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } = useCompanyTimeOffRequests({
    q,
    policyId: policyId === ANY ? null : policyId,
    status: status === ANY ? null : status,
    ...(narrowed ? { belowLimit: true } : {}),
  });
  const rows = data?.pages.flatMap((page) => page.rows) ?? [];
  const filtered = q !== "" || policyId !== ANY || status !== ANY;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent frame="simple" aria-describedby={undefined} className={cn("grid gap-4 overflow-hidden sm:max-w-[920px]", narrowed ? "grid-rows-[auto_auto_auto_minmax(0,1fr)]" : "grid-rows-[auto_auto_minmax(0,1fr)]")}>
        <DialogTitle>{t("all.title")}</DialogTitle>

        <div className="flex flex-wrap items-center gap-2">
          <SearchBox searchIn="people" value={name} onChange={setName} />
          <RequestFilterMenu
            label={t("all.policy")}
            value={policyId}
            onChange={setPolicyId}
            options={[
              { value: ANY, label: t("all.anyPolicy") },
              ...[...policyMap.values()].map((p) => ({ value: p.id, label: p.name })).sort((a, b) => compareNames(a.label, b.label)),
            ]}
          />
          <RequestFilterMenu
            label={t("all.status")}
            value={status}
            onChange={setStatus}
            options={[
              { value: ANY, label: t("all.anyStatus") },
              ...Object.values(TimeOffRequestStatus).map((s) => {
                  const { tone, label } = statusOf(s);
                  return { value: s, label, chip: <StatusBadge status={tone} label={label} size="sm" /> };
                }),
            ]}
          />
        </div>

        {narrowed ? (
          <p className="text-body text-secondary">{t("all.belowLimit")}</p>
        ) : null}

        <ScrollFade className="max-h-[520px] min-h-0 pb-6">
          {isPending ? (
            <div className="flex flex-col gap-2" aria-busy>
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-13 w-full" />)}
            </div>
          ) : isError && rows.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-6">
              <p className="text-center text-body text-secondary">
                <span className="block font-medium text-primary">{t("all.loadFailed")}</span>
                {tCommon("errorState.line")}
              </p>
              <Button type="button" variant="secondary" size="sm" onClick={() => void refetch()}>
                {tCalendar("states.tryAgain")}
              </Button>
            </div>
          ) : rows.length === 0 ? (
            <p className="py-6 text-center text-body text-tertiary">{filtered ? t("all.emptyFiltered") : t("all.empty")}</p>
          ) : (
            rows.map(({ request, person }) => {
              const policy = policyMap.get(request.policyId);
              const look = statusOf(request.status);
              const who = displayName(person);
              return (
                <button
                  key={request.id}
                  type="button"
                  onClick={() => onOpenRequest(request.id)}
                  className="grid h-13 w-full cursor-pointer grid-cols-[minmax(0,220px)_minmax(0,180px)_minmax(0,170px)_minmax(0,1fr)_110px] items-center gap-4 border-t border-divider text-left text-body whitespace-nowrap hover:bg-subtle"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <PersonAvatar name={who} avatarUrl={person.avatarUrl} size={24} />
                    <TruncatedText text={who} className="font-medium text-primary" />
                  </span>
                  <span className="truncate text-primary">{spanText(spanOf(request))}</span>
                  <span className="flex min-w-0 items-center gap-2">
                    <PolicyMarker color={policy?.color} />
                    <TruncatedText text={policy?.name ?? tCalendar("balances.fallbackName")} className="text-secondary" />
                  </span>
                  <span className="text-secondary tabular-nums">
                    {lengthOf(t, request.requestedAmount, request.unit === "HOURS" ? "hours" : requestUnitOf(policy, request.countingMode))}
                  </span>
                  <span className="flex justify-end"><StatusBadge status={look.tone} label={look.label} /></span>
                </button>
              );
            })
          )}
          {hasNextPage ? (
            <div className="flex justify-center pt-3">
              <Button type="button" variant="ghost" size="sm" loading={isFetchingNextPage} onClick={() => void fetchNextPage()}>
                {tCommon("actions.showMore")}
              </Button>
            </div>
          ) : null}
        </ScrollFade>
      </DialogContent>
    </Dialog>
  );
};
