"use client";

import { useMemo, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Archive02Icon, Download01Icon, Settings01Icon } from "@hugeicons/core-free-icons";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { useCanAccess } from "@/components/auth/useAccess";
import { ForbiddenError } from "@/components/clients/exceptions";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";
import { useArchivedView } from "@/components/utils/useViewInAddress";
import { SettingsPage, SettingsSheet } from "@/components/ui/SettingsSheet";
import { ExportDataModal } from "@/components/ui/ExportDataModal";
import { triggerExportDownload } from "@/components/ui/ExportDataModal/triggerExportDownload";
import { LeaveTypeCategory, LeaveTypeStatus } from "@/api/modules/timeOff/leaveTypes/dto";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { CategoriesDialog } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/components/CategoriesDialog";
import { reasonOf } from "@/lib/errors/errorMessages";
import { useLeaveTypes } from "@/components/modules/timeOff/data/useLeaveTypes";
import { TimeOffSwitch } from "@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/components/TimeOffSwitch";
import { useTimeOffPolicies } from "@/components/modules/timeOff/data/useTimeOffPolicies";
import { CountryPickerDialog, LawChangedNotes, LawDraftsNote } from "@/components/modules/settings/modules/time/timeOff/leaveLaw/components";
import { policyValuesOf, takePolicyDraft } from "../policyDraftHandoff";
import { AddPolicy } from "./AddPolicy";
import { CategoryTabs } from "./CategoryTabs";
import { PolicyRows, PolicyRowsSkeleton } from "./PolicyRows";
import { StartCards, type StartFrom } from "./StartCards";

/** Settings › Time off: the policies by category. `category` comes from the address, and so does the chat's `draft` of a new policy. */
export const TimeOffMain: FC<{ category?: string; draft?: string }> = ({ category, draft }) => {
  const t = useTranslations("timeOff.main");
  const tCommon = useTranslations("common");
  const tLaw = useTranslations("timeOff.law");
  const types = useLeaveTypes();
  const policies = useTimeOffPolicies();
  const canManage = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "MANAGE");
  const canExport = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "EDIT");
  // A category's own link leaves it, so the archive shown is always the current category's.
  const [archivedAsked, setArchivedAsked] = useArchivedView();
  const [managing, setManaging] = useState(false);
  const [adding, setAdding] = useState<StartFrom | "ask" | null>(null);
  const [closedDraft, setClosedDraft] = useState<string | null>(null);
  const drafted = useMemo(() => (draft && draft !== closedDraft ? takePolicyDraft(draft) : null), [draft, closedDraft]);
  const [pickingCountry, setPickingCountry] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const active = useMemo(
    () => (types.data ?? []).filter((one) => one.status !== LeaveTypeStatus.Archived).sort((a, b) => a.position - b.position),
    [types.data],
  );
  const current = active.find((one) => one.id === category) ?? active[0];
  const error = types.data ? policies.data ? null : policies.error : types.error;

  if (error instanceof ForbiddenError) return <AccessDenied />;
  if (error) {
    return (
      <SettingsPage title={t("title")}>
        <ErrorState
          error={error}
          title={t("errorTitle")}
          message={t("errorText")}
          onRetry={() => { void types.refetch(); void policies.refetch(); }}
        />
      </SettingsPage>
    );
  }

  const loading = !types.data || !policies.data;
  const mine = (policies.data ?? []).filter((one) => one.leaveTypeId === current?.id);
  const archived = mine.filter((one) => one.status === TimeOffPolicyStatus.Archived);
  const showingArchived = archivedAsked && archived.length > 0;
  const shown = showingArchived ? archived : mine.filter((one) => one.status !== TimeOffPolicyStatus.Archived);
  const countOf = (id: string) =>
    (policies.data ?? []).filter((one) => one.leaveTypeId === id && one.status !== TimeOffPolicyStatus.Archived).length;
  const unpaid = current?.category === LeaveTypeCategory.Unpaid;
  // noddo keeps the one for holidays itself, so it says nothing about how far the company has come.
  const own = (policies.data ?? []).filter((one) => !one.forHolidays);
  const starting = canManage && !loading && current !== undefined && own.length === 0;
  const lawDrafts = own.filter((one) => one.lawCountry && one.status === TimeOffPolicyStatus.Draft);
  const firstVisit = canManage && lawDrafts.length > 0 && own.every((one) => one.status === TimeOffPolicyStatus.Draft);
  const lawCountries = new Set(lawDrafts.map((one) => one.lawCountry));
  const lawCountry = lawCountries.size === 1 ? lawDrafts[0].lawCountry ?? undefined : undefined;

  return (
    <SettingsPage
      title={t("title")}
      tabs={<TimeOffSwitch current="policies" />}
      action={
        <>
          {canExport && !loading ? (
            <Button type="button" variant="secondary" size="icon" aria-label={t("export")} onClick={() => setExporting(true)}>
              <Icon icon={Download01Icon} size="sm" />
            </Button>
          ) : null}
          {canManage ? (
            <>
              <Button type="button" variant="secondary" disabled={loading} onClick={() => setManaging(true)}>
                <Icon icon={Settings01Icon} size="sm" />
                {t("categories")}
              </Button>
              <Button type="button" glyph="add" disabled={!current || loading} onClick={() => setAdding("ask")}>
                {t("add")}
              </Button>
            </>
          ) : null}
        </>
      }
    >
      <div className="mx-auto mb-5 flex min-h-9 w-full max-w-[1000px] flex-wrap items-center justify-center gap-3">
        {loading ? (
          <div className="flex gap-2">
            {[0, 1, 2, 3].map((tab) => <span key={tab} className="shimmer h-9 w-28 rounded-pill bg-mist" />)}
          </div>
        ) : current && policies.data?.length ? (
          <CategoryTabs types={active} current={current.id} countOf={countOf} />
        ) : null}
        {showingArchived ? (
          <span className="ml-auto">
            <ArchivedToggle count={archived.length} showingArchived onChange={setArchivedAsked} />
          </span>
        ) : null}
      </div>
      {firstVisit ? (
        <LawDraftsNote countryCode={lawCountry} count={lawDrafts.length} onPickCountry={() => setPickingCountry(true)} />
      ) : null}
      <LawChangedNotes canHide={canManage} />
      {loading ? (
        <PolicyRowsSkeleton />
      ) : shown.length > 0 ? (
        <PolicyRows policies={shown} view={`${current?.id} ${showingArchived}`} />
      ) : starting ? (
        <StartCards onStart={setAdding} />
      ) : (
        <SettingsSheet className="max-w-[1000px]">
          <EmptyState
            inCard
            scene="time-off"
            className="pt-16 pb-18"
            title={archived.length > 0
              ? t("allArchivedTitle", { name: current?.name ?? "" })
              : unpaid ? t("emptyUnpaidTitle") : t("emptyTitle", { name: current?.name ?? "" })}
            description={archived.length > 0 ? tCommon("emptyState.allArchived") : t(unpaid ? "emptyUnpaidText" : "emptyText")}
            onCreate={canManage && current ? () => setAdding("ask") : undefined}
            createLabel={t("add")}
          />
        </SettingsSheet>
      )}
      {!loading && !showingArchived && archived.length > 0 && current ? (
        <button
          type="button"
          onClick={() => setArchivedAsked(true)}
          className="mx-auto mt-4 inline-flex h-7 items-center gap-1.5 rounded-control px-2 text-label text-secondary outline-none hover:text-primary focus-visible:shadow-focus"
        >
          <Icon icon={Archive02Icon} size="sm" />
          {t("archived", { count: archived.length })}
        </button>
      ) : null}

      {managing && types.data ? (
        <CategoriesDialog types={types.data} policies={policies.data ?? []} onClose={() => setManaging(false)} />
      ) : null}
      {drafted && canManage && current && !loading ? (
        <AddPolicy
          key={draft}
          category={active.find((one) => one.id === drafted.categoryId) ?? current}
          categories={active}
          policies={(policies.data ?? []).filter((one) => one.status !== TimeOffPolicyStatus.Archived)}
          written={policyValuesOf(drafted.policy)}
          onClose={() => setClosedDraft(draft ?? null)}
        />
      ) : null}
      {adding && current ? (
        <AddPolicy
          category={current}
          categories={(types.data ?? []).filter((one) => one.status !== LeaveTypeStatus.Archived)}
          policies={(policies.data ?? []).filter((one) => one.status !== TimeOffPolicyStatus.Archived)}
          from={adding === "ask" ? undefined : adding}
          onClose={() => setAdding(null)}
        />
      ) : null}
      {pickingCountry ? (
        <CountryPickerDialog title={tLaw("countries.another")} nextTo={firstVisit ? lawCountry : undefined} onClose={() => setPickingCountry(false)} />
      ) : null}
      <ExportDataModal
        isOpen={exporting}
        title={t("exportTitle")}
        description={t("exportText")}
        includedText={t("exportIncluded")}
        errorMessage={exportError}
        onCancelAction={() => { setExporting(false); setExportError(null); }}
        onConfirmAction={async ({ format }) => {
          setExportError(null);
          try {
            await triggerExportDownload("/api/time-off/policies/export", format);
            setExporting(false);
          } catch (failure) {
            setExportError(reasonOf(failure) ?? t("exportFailed"));
          }
        }}
      />
    </SettingsPage>
  );
};
