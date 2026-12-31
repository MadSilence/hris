"use client";

import { cn } from "@/lib/cn";
import { FC, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Illustration } from "@/components/illustrations";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { useCanAccess } from "@/components/auth/useAccess";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { useUser } from "@/components/hooks/useUser/useUser";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";

import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { useTimeOffRequestsByUser } from "@/components/modules/timeOff/requests/hooks/useTimeOffRequestsByUser";
import { useTimeOffRequestsAwaitingMe } from "@/components/modules/timeOff/requests/hooks/useTimeOffRequestsAwaitingMe";
import { useUserPublicHolidays } from "@/components/modules/calendar/hooks/useUserPublicHolidays";
import { expandSpanToDays, nonWorkingDayTest } from "@/components/modules/calendar/lib/dateRange";
import { DeclineLeaveDialog, LeaveRequestDialog } from "@/components/modules/timeOff";
import { currentPeriod } from "@/components/modules/timeOff/lib/balances";
import { RequestTimeOffModal } from "@/components/modules/timeOff/RequestTimeOffModal";
import { AssignTimeOffPolicyModal } from "@/components/modules/timeOff/AssignTimeOffPolicyModal";
import { TimeOffSidePanel } from "@/components/modules/timeOff/TimeOffSidePanel";
import { TimeOffMonth } from "@/components/modules/timeOff/TimeOffMonth";
import { PersonHolidays } from "@/components/modules/timeOff/PersonHolidays";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { BalanceHistoryDialog } from "@/components/modules/timeOff/BalanceHistoryDialog";
import { AllRequestsDialog } from "@/components/modules/timeOff/AllRequestsDialog";
import { displayName, givenName } from "@/models/user/personName";
import { useHint } from "@/components/modules/hints";

type Props = { userId: string };

type RequestState = { open: boolean; start?: string; end?: string };
type Opened = { id: string; fromAll?: boolean } | null;

/**
 * **The person profile's Time off tab**: the time off card on the left, the person's month on the right. **+ Assign
 * policy** is for whoever may assign, one's own profile included. Loading draws the month at once and the balances as
 * shapes; a month that cannot load says so in its place.
 */
export const UserTimeOffCalendar: FC<Props> = ({ userId }) => {
  const t = useTranslations("leave");
  const balancesQuery = useEmployeeTimeOffBalancesByUser({ userId });
  const { data: policies, isLoading: policiesLoading } = useTimeOffPolicies();
  const requestsQuery = useTimeOffRequestsByUser({ userId, year: null, status: null });
  const { data: awaiting } = useTimeOffRequestsAwaitingMe();
  const holidaysQuery = useUserPublicHolidays({ userId });
  const { data: person } = useUser(userId);
  const { userId: me } = useCurrentUser();
  useHint("noddo-ai", me === userId);
  const { company } = useCompanyData();
  const canAdjust = useCanAccess("PEOPLE.TIME_OFF", "MANAGE");
  const own = me === userId;
  // UX only, the gates the server asks: one's own leave by one right, a colleague's by another.
  const mayFileOwn = useCanAccess("PEOPLE.TIME_OFF", "EDIT");
  const mayFileForOthers = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "EDIT");
  const mayRequest = own ? mayFileOwn : mayFileForOthers;
  const firstName = own ? null : person ? givenName(person) || null : null;
  const todayISO = useCompanyToday();

  const balances = balancesQuery.data;
  const requests = useMemo(() => requestsQuery.data ?? [], [requestsQuery.data]);
  const policyMap = useMemo(() => new Map((policies ?? []).map((p) => [p.id, p])), [policies]);
  const isNonWorking = useMemo(() => nonWorkingDayTest(company?.workingDays), [company?.workingDays]);
  const holidays = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const h of holidaysQuery.data ?? []) {
      for (const iso of expandSpanToDays(h.holidayDate, h.endDate)) map.set(iso, [...(map.get(iso) ?? []), h.name]);
    }
    return map;
  }, [holidaysQuery.data]);
  const awaitingIds = useMemo(() => new Set((awaiting ?? []).map((r) => r.id)), [awaiting]);

  const loadingCard = balancesQuery.isLoading || policiesLoading;
  const hasBalances = Boolean(balances && balances.length > 0);
  // The window needs the balances, so nothing offers it before they are here.
  const canRequest = mayRequest && hasBalances;

  const [request, setRequest] = useState<RequestState>({ open: false });
  const [historyFor, setHistoryFor] = useState<string | null>(null);
  const [allOpen, setAllOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [opened, setOpened] = useState<Opened>(null);
  const [declining, setDeclining] = useState<string | null>(null);
  const declined = declining ? requests.find((r) => r.id === declining) : undefined;

  // `?request=1` opens the request window on arrival — the entry point a link or a redirect uses.
  const searchParams = useSearchParams();
  const requestedFromLink = searchParams.get("request") === "1";
  useEffect(() => {
    if (requestedFromLink && canRequest) setRequest({ open: true });
  }, [requestedFromLink, canRequest]);

  const historyBalances = historyFor ? (balances ?? []).filter((b) => b.policyId === historyFor) : [];
  // What Adjust changes.
  const historyCurrent = currentPeriod(historyBalances, todayISO);

  const monthError = requestsQuery.error ?? holidaysQuery.error;

  return (
    <>
      {/* One working view: on a wide page the tab fits the window and never scrolls — the card
          scrolls inside, with the fade, and the month's weeks give up height for the line under them. On a narrower page the
          side column narrows; where the month would then be too narrow to read, the two stack and the tab scrolls. */}
      <div
        className={cn(
          "grid grid-cols-1 items-start gap-8",
          "@min-[700px]/page:h-full @min-[700px]/page:grid-cols-[288px_minmax(0,1fr)] @min-[700px]/page:items-stretch @min-[700px]/page:gap-5",
          "@min-[1300px]/page:grid-cols-[340px_minmax(0,1fr)] @min-[1300px]/page:gap-6",
        )}
      >
        <ScrollFade className="flex flex-col gap-5 @min-[700px]/page:min-h-0">
          <div className="flex flex-col gap-3.5 rounded-card border border-divider bg-card p-5 @min-[700px]/page:gap-2.5 @min-[700px]/page:p-4 @min-[1300px]/page:gap-3.5 @min-[1300px]/page:p-5">
            {!loadingCard && !balancesQuery.error && !hasBalances ? (
              <NoPolicy firstName={firstName} own={own} onAssign={() => setAssignOpen(true)} />
            ) : (
              <>
                {canRequest ? (
                  <Button glyph="add" type="button" className="w-full" onClick={() => setRequest({ open: true })}>
                    {t("tab.request")}
                  </Button>
                ) : mayRequest && loadingCard ? (
                  <Skeleton className="h-9 w-full" />
                ) : null}
                {balancesQuery.error ? (
                  <ErrorState compact error={balancesQuery.error} onRetry={() => void balancesQuery.refetch()} />
                ) : (
                  <TimeOffSidePanel
                    balances={balances}
                    balancesLoading={loadingCard}
                    requests={requestsQuery.data}
                    policyMap={policyMap}
                    todayISO={todayISO}
                    onOpenBalance={setHistoryFor}
                    onOpenRequest={(id) => setOpened({ id })}
                    onOpenAll={() => setAllOpen(true)}
                  />
                )}
              </>
            )}
          </div>

          {/* Without an assignment there is no balance and no way to request — the people who manage policies get
              the entry point on the person, their own included; with no policy the empty state carries it. */}
          {hasBalances ? (
            <PermissionGate resource="PEOPLE.TIME_OFF_POLICIES" action="EDIT">
              <button
                type="button"
                onClick={() => setAssignOpen(true)}
                className="inline-flex w-fit items-center gap-2 rounded-control px-3 py-1.5 text-body font-medium text-accent-text hover:bg-subtle"
              >
                <Icon icon={Add01Icon} size="sm" />
                {t("tab.assignPolicy")}
              </button>
            </PermissionGate>
          ) : null}
        </ScrollFade>

        {monthError ? (
          <ErrorState
            error={monthError}
            title={t("tab.errorTitle")}
            message={firstName ? t("tab.errorText", { name: firstName }) : t("tab.errorTextOwn")}
            onRetry={() => { void requestsQuery.refetch(); void holidaysQuery.refetch(); }}
          />
        ) : (
          <TimeOffMonth
            requests={requests}
            policyMap={policyMap}
            holidays={holidays}
            isNonWorking={isNonWorking}
            awaitingIds={awaitingIds}
            onPick={canRequest ? (start, end) => setRequest({ open: true, start, end }) : undefined}
            onOpenRequest={(id, options) => (options?.decline ? setDeclining(id) : setOpened({ id }))}
            footer={<PersonHolidays userId={userId} />}
          />
        )}
      </div>

      {request.open && balances && (
        <RequestTimeOffModal
          isOpen={request.open}
          userId={userId}
          balances={balances}
          policyMap={policyMap}
          initialStartDate={request.start}
          initialEndDate={request.end}
          forName={own || !person ? undefined : displayName(person)}
          onCloseAction={() => setRequest({ open: false })}
        />
      )}

      {historyFor && (
        <BalanceHistoryDialog
          userId={userId}
          policy={policyMap.get(historyFor)}
          balances={historyBalances}
          current={historyCurrent}
          requests={requests}
          canAdjust={canAdjust}
          firstName={firstName}
          hiredOn={person?.hireDate ?? null}
          lastDay={person?.terminationDate ?? null}
          onClose={() => setHistoryFor(null)}
        />
      )}

      {allOpen && (
        <AllRequestsDialog
          userId={userId}
          requests={requests}
          policyMap={policyMap}
          firstName={firstName}
          open={!opened?.fromAll}
          onOpenRequest={(id) => setOpened({ id, fromAll: true })}
          onClose={() => setAllOpen(false)}
        />
      )}

      <LeaveRequestDialog
        requestId={opened?.id ?? null}
        onBack={opened?.fromAll ? () => setOpened(null) : undefined}
        onClose={() => {
          if (opened?.fromAll) setAllOpen(false);
          setOpened(null);
        }}
      />

      <DeclineLeaveDialog
        target={declined
          ? {
              requestId: declined.id,
              version: declined.version,
              startDate: declined.startDate,
              endDate: declined.endDate,
              startPart: declined.startPart,
              endPart: declined.endPart,
              fromHour: declined.fromHour,
              toHour: declined.toHour,
              policyName: policyMap.get(declined.policyId)?.name ?? null,
              policyColor: policyMap.get(declined.policyId)?.color ?? null,
              firstName: person ? givenName(person) || null : null,
            }
          : null}
        onClose={() => setDeclining(null)}
      />

      {assignOpen && (
        <AssignTimeOffPolicyModal
          userId={userId}
          firstName={firstName}
          policies={policies ?? []}
          balances={balances ?? []}
          onCloseAction={() => setAssignOpen(false)}
        />
      )}
    </>
  );
};

/** The card with no policy to show: the picture, what is missing, and Assign for whoever may. */
const NoPolicy: FC<{ firstName: string | null; own: boolean; onAssign: () => void }> = ({
  firstName, own, onAssign,
}) => {
  const t = useTranslations("leave");
  return (
    <div className="flex flex-col items-center gap-1.5 py-6 text-center">
      <Illustration scene="time-off-s" size="s" />
      <p className="mt-2 text-card-title text-primary">{t("tab.noPolicyTitle")}</p>
      <p className="text-body text-secondary">
        {own || !firstName ? t("tab.noPolicyTextOwn") : t("tab.noPolicyText", { name: firstName })}
      </p>
      <PermissionGate resource="PEOPLE.TIME_OFF_POLICIES" action="EDIT">
        <Button type="button" className="mt-4" onClick={onAssign}>
          {t("tab.assignPolicy")}
        </Button>
      </PermissionGate>
    </div>
  );
};

export default UserTimeOffCalendar;
