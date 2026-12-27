"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { useUser } from "@/components/hooks/useUser/useUser";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { useSalaryDate } from "../lib/useSalaryDate";
import { cn } from "@/lib/cn";
import type { SalaryExtraDTO, SalaryOverviewDTO, SalaryScheduledDTO } from "@/models/salary";
import { useMoney } from "../hideAmounts";
import { salaryBefore } from "../lib/scheduled";
import { useDeleteSalaryChange, useDeleteSalaryExtra, useSalaryOverview } from "../hooks/useSalaryQueries";
import { PayPeriodsDialog } from "../payPeriods/PayPeriodsDialog";
import { AllChangesDialog } from "./AllChangesDialog";
import { ChangeSalaryDialog, type ChangeMode } from "./ChangeSalaryDialog";
import { ExtraDialog } from "./ExtraDialog";
import { AllPayPeriodsButton, CurrentPeriodCard, HistoryCard } from "./PeriodAndHistory";
import { endsWhenTaken } from "./OnTopCard";
import { SalaryPanel } from "./SalaryPanel";

/**
 * Profile › Salary. For whoever holds `PEOPLE.SALARY` on the person
 * the full tab: the salary panel with what is paid on top, the current pay period, the salary history and their
 * windows. On one's own profile the short view: the salary and its history, nothing else. The server says which
 * (`view`); the tab only draws it. Every amount opens hidden.
 */
export function SalaryTab({ userId }: { userId: string }) {
  const t = useTranslations("salary");
  const { data, isLoading, error, refetch } = useSalaryOverview(userId);
  const { data: person } = useUser(userId);
  const firstName = person?.firstName ?? "";

  if (error instanceof ForbiddenError) return <AccessDenied compact />;
  // A refetch that failed keeps the salary already read, and a dialog open over it.
  if (error && !data) {
    return (
      <ErrorState error={error} title={t("error.title")} message={t("error.description")} onRetry={() => void refetch()} />
    );
  }
  if (isLoading || !data) return <SalaryTabSkeleton />;
  return <SalaryTabBody userId={userId} overview={data} firstName={firstName} />;
}

function SalaryTabBody({
  userId,
  overview,
  firstName,
}: {
  userId: string;
  overview: SalaryOverviewDTO;
  firstName: string;
}) {
  const t = useTranslations("salary");
  const formatDate = useSalaryDate();
  const { salary } = useMoney();
  const today = useCompanyToday();
  const own = overview.view === "OWN";
  const [changeMode, setChangeMode] = useState<ChangeMode | null>(null);
  const [extraDialog, setExtraDialog] = useState<{ extra: SalaryExtraDTO | null } | null>(null);
  const [removing, setRemoving] = useState<SalaryExtraDTO | null>(null);
  const ending = removing !== null && endsWhenTaken(removing);
  const [cancelling, setCancelling] = useState<SalaryScheduledDTO | null>(null);
  const [allChanges, setAllChanges] = useState(false);
  const [payPeriods, setPayPeriods] = useState(false);
  const deleteChange = useDeleteSalaryChange(userId);
  const deleteExtra = useDeleteSalaryExtra(userId);
  // What is paid from the cancelled change's date on instead: the change scheduled before it, or the current salary.
  const keeps = cancelling ? salaryBefore(overview, cancelling.effectiveFrom) : null;

  const dialogs = (
    <>
      {changeMode ? (
        <ChangeSalaryDialog
          open
          onOpenChange={(open) => !open && setChangeMode(null)}
          userId={userId}
          firstName={firstName}
          mode={changeMode}
          current={overview.current}
          scheduled={overview.scheduled ?? []}
          defaultCurrency={overview.defaultCurrency}
          extras={overview.extras ?? []}
        />
      ) : null}
      {extraDialog ? (
        <ExtraDialog
          open
          onOpenChange={(open) => !open && setExtraDialog(null)}
          userId={userId}
          firstName={firstName}
          extra={extraDialog.extra}
          current={overview.current}
          history={overview.history}
          defaultCurrency={overview.defaultCurrency}
        />
      ) : null}
      <AllChangesDialog
        open={allChanges}
        onOpenChange={setAllChanges}
        userId={userId}
        canEdit={overview.canEdit}
        canAdd={overview.canAdd}
        onChangeSalary={() => {
          setAllChanges(false);
          setChangeMode({ kind: "new" });
        }}
        scheduled={overview.scheduled ?? []}
        onEditScheduled={(change) => {
          setAllChanges(false);
          setChangeMode({ kind: "edit", change });
        }}
        onCancelScheduled={(change) => {
          setAllChanges(false);
          setCancelling(change);
        }}
      />
      <PayPeriodsDialog open={payPeriods} onOpenChange={setPayPeriods} userId={userId} firstName={firstName} />
      {cancelling ? (
        <ConfirmActionModal
          isOpen
          destructive
          title={t("cancelScheduled.title")}
          description={
            keeps
              ? t("cancelScheduled.description", {
                  name: firstName,
                  amount: salary(keeps),
                  date: formatDate(cancelling.effectiveFrom),
                })
              : t("cancelScheduled.descriptionFirst", { name: firstName, date: formatDate(cancelling.effectiveFrom) })
          }
          confirmLabel={t("cancelScheduled.confirm")}
          isLoading={deleteChange.isPending}
          errorMessage={deleteChange.error ? messageForError(deleteChange.error) : null}
          onCancelAction={() => {
            deleteChange.reset();
            setCancelling(null);
          }}
          onConfirmAction={async () => {
            try {
              await deleteChange.mutateAsync({ userId, changeId: cancelling.id });
              setCancelling(null);
              showSuccess(t("cancelScheduled.toast"));
            } catch {
              // The refusal stays in the dialog (errorMessage) — ConfirmActionModal keeps it open.
            }
          }}
        />
      ) : null}
      <ConfirmActionModal
        isOpen={removing !== null}
        destructive
        title={t(ending ? "onTop.endTitle" : "onTop.removeTitle", { name: removing?.name ?? "" })}
        description={t(removing?.paid ? "onTop.paidDescription" : "onTop.removeDescription")}
        confirmLabel={t(ending ? "onTop.endConfirm" : "onTop.remove")}
        isLoading={deleteExtra.isPending}
        errorMessage={deleteExtra.error ? messageForError(deleteExtra.error) : null}
        onCancelAction={() => {
          deleteExtra.reset();
          setRemoving(null);
        }}
        onConfirmAction={async () => {
          if (!removing) return;
          try {
            await deleteExtra.mutateAsync({ userId, extraId: removing.id });
            setRemoving(null);
            showSuccess(ending ? t("onTop.ended", { name: removing.name }) : t("onTop.removed"));
          } catch {
            // The refusal stays in the dialog (errorMessage) — ConfirmActionModal keeps it open.
          }
        }}
      />
    </>
  );

  // No salary yet — the payroll illustration and, for whoever may, Add salary. A first salary dated ahead is a salary.
  if (!overview.current && !overview.scheduled?.length) {
    return (
      <>
        <EmptyState
          fill
          scene="payroll"
          title={t("empty.title")}
          description={t("empty.description", { name: firstName })}
          onCreate={overview.canAdd ? () => setChangeMode({ kind: "first" }) : undefined}
          createLabel={t("empty.add")}
        />
        {dialogs}
      </>
    );
  }

  const hourly = (overview.current ?? overview.scheduled?.[0])?.basis === "HOUR";
  // Somebody not counted against attendance keeps the card too: their salary and what is paid with it.
  const periods = own ? [] : overview.currentPeriod ?? [];
  const history = (
    <HistoryCard history={overview.history} today={today} hourly={hourly} onAllChanges={own ? undefined : () => setAllChanges(true)} />
  );

  return (
    <div className="flex max-w-310 flex-col gap-5 pb-10">
      <SalaryPanel
        overview={overview}
        own={own}
        onChangeSalary={() => setChangeMode({ kind: "new" })}
        onEditScheduled={(change) => setChangeMode({ kind: "edit", change })}
        onCancelScheduled={setCancelling}
        onAddExtra={() => setExtraDialog({ extra: null })}
        onEditExtra={(extra) => setExtraDialog({ extra })}
        onRemoveExtra={setRemoving}
      />

      {/* The pay period and the history side by side, not stretched to each other; with no pay period, the history alone. */}
      <div className={cn("grid items-start gap-5", periods.length > 0 && "lg:grid-cols-[minmax(0,519fr)_minmax(0,701fr)]")}>
        {periods.length > 0 ? (
          <div className="flex min-w-0 flex-col gap-3">
            {periods.map((p) => (
              <CurrentPeriodCard key={`${p.periodStart}-${p.currency}`} period={p} userId={userId} />
            ))}
            <AllPayPeriodsButton onClick={() => setPayPeriods(true)} />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-col gap-3">
          {history}
          {periods.length === 0 && overview.hasPayPeriods ? <AllPayPeriodsButton onClick={() => setPayPeriods(true)} /> : null}
        </div>
      </div>
      {dialogs}
    </div>
  );
}

/** Skeletons in the same places, the panel and the two cards. */
function SalaryTabSkeleton() {
  return (
    <div className="flex max-w-310 flex-col gap-5" aria-busy="true">
      <div className="flex h-71 flex-col gap-4 rounded-panel bg-subtle px-7 py-6">
        <Skeleton className="h-8 w-46" />
        <Skeleton className="h-11 w-40" />
        <Skeleton className="h-5 w-72" />
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,519fr)_minmax(0,701fr)]">
        <Skeleton className="h-72 rounded-card" />
        <Skeleton className="h-72 rounded-card" />
      </div>
    </div>
  );
}
