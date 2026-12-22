"use client";

import { freeCopyName } from "@/lib/copyName";
import { useCanDeletePublicHolidayCalendars } from "../../hooks/useCanDeletePublicHolidayCalendars";
import { usePublicHolidayCalendarDeleteImpact } from "../../hooks/usePublicHolidayCalendarDeleteImpact";
import { FC, type ReactNode, useMemo, useRef, useState } from "react";
import { FieldError } from "@/components/desact/field-error";
// A refusal is worded by the dictionary by `code`, not by a sentence written here.
import { messageForError } from "@/lib/errors/errorMessages";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Archive02Icon, ArchiveArrowUpIcon, CloudDownloadIcon, Copy01Icon, Delete02Icon, Download01Icon, FileAddIcon, PowerIcon, PowerOffIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import {
  ArchiveConsequencesNotice,
  PausedRulesNotice,
  useArchiveImpact,
  useRestoreImpact,
} from "@/components/modules/archive";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/desact/table";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { fittedFrame, useFittedTable, type TableColumn } from "@/components/ui/FittedColumns";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { PageDescription } from "@/components/ui/PageDescription/PageDescription";
import { HolidayCalendarBindingSection } from "@/components/modules/settings/modules/time/publicHolidays/components/HolidayCalendarBinding";
import { PublicHolidaysSettingsSkeleton } from "@/components/modules/settings/modules/time/publicHolidays/components/PublicHolidaysSettingsSkeleton";
import { PublicHolidayCalendarStatus } from "@/api/modules/publicHolidays/calendars/dto";
import { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import { ChoosePublicHolidayTemplateModal } from "@/components/modules/settings/modules/time/publicHolidays/components/modals/ChoosePublicHolidayTemplateModal";
import { useDuplicatePublicHolidayCalendar } from "@/components/modules/settings/modules/time/publicHolidays/hooks/useDuplicatePublicHolidayCalendar";
import {
  useActivatePublicHolidayCalendar,
  useArchivePublicHolidayCalendar,
  useDeactivatePublicHolidayCalendar,
  useDeletePublicHolidayCalendar,
  useRestorePublicHolidayCalendar,
} from "@/components/modules/settings/modules/time/publicHolidays/hooks/useCalendarStatusMutations";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { calendarStatus } from "@/components/modules/settings/modules/time/publicHolidays/utils";
import {
  ExportDataModal,
  ExportDataFormValues,
  triggerExportDownload,
} from "@/components/modules/settings/shared/ExportDataModal";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { showError } from "@/lib/errors/errorToast";
import { AssignmentRulesNotice } from "@/components/modules/settings/shared/AssignmentRulesNotice";
import { reportError } from "@/lib/monitoring/reportError";

/** Calendar, Country / region, Days, Years, Status, ⋯. */
const COLUMNS: TableColumn[] = [
  { cap: 360, least: 220, guess: 280 },
  { cap: 200, least: 130, guess: 150 },
  { cap: 110, least: 72, guess: 80 },
  { cap: 200, least: 110, guess: 130 },
  { cap: 140, least: 104, guess: 110 },
  48,
];

type Props = {
  calendars: PublicHolidayCalendar[];
  isLoading: boolean;
};

/** "2025–2027" for a run of years, "2025, 2027" when there is a gap. */
function formatYears(years: number[]) {
  if (!years || years.length === 0) return "";

  const sorted = [...years].sort((a, b) => a - b);
  const isContiguous = sorted.every((y, i) => i === 0 || y === sorted[i - 1] + 1);

  if (sorted.length === 1) return String(sorted[0]);
  if (isContiguous) return `${sorted[0]}–${sorted[sorted.length - 1]}`;
  return sorted.join(", ");
}

function formatCountryRegion(calendar: PublicHolidayCalendar) {
  const { sourceCountryCode: c, sourceRegionCode: r } = calendar;
  if (c && r) return `${c} / ${r}`;
  return c || r;
}

export const PublicHolidaysSettingsComponent: FC<Props> = ({ calendars, isLoading }) => {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  const strong = (chunks: ReactNode) => <strong>{chunks}</strong>;
  const router = useRouter();
  const canDelete = useCanDeletePublicHolidayCalendars();

  const [isChooseTemplateModalOpen, setIsChooseTemplateModalOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const handleExport = async ({ format }: ExportDataFormValues) => {
    try {
      await triggerExportDownload("/api/public-holiday/calendars/export", format);
      setIsExportOpen(false);
    } catch (error) {
      reportError(error, "holidayCalendarsExport");
      showError(error);
    }
  };

  const [duplicateTarget, setDuplicateTarget] = useState<PublicHolidayCalendar | null>(null);
  const [duplicateName, setDuplicateName] = useState("");
  const [duplicateTried, setDuplicateTried] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<PublicHolidayCalendar | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<PublicHolidayCalendar | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<PublicHolidayCalendar | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PublicHolidayCalendar | null>(null);
  const deleteImpact = usePublicHolidayCalendarDeleteImpact(deleteTarget?.id ?? null);

  /**
   * The name a confirmation dialog shows, kept while it closes: handlers clear the target on success,
   * which would otherwise blank the heading during the close animation.
   */
  const retainedNames = useRef<Record<string, string>>({});
  const dialogName = (key: string, target: PublicHolidayCalendar | null) => {
    if (target?.name) retainedNames.current[key] = target.name;
    return target?.name ?? retainedNames.current[key] ?? "";
  };

  const duplicate = useDuplicatePublicHolidayCalendar();
  const archive = useArchivePublicHolidayCalendar();
  const restore = useRestorePublicHolidayCalendar();
  const archiveImpact = useArchiveImpact("public-holiday/calendars", archiveTarget?.id ?? null);
  const restoreImpact = useRestoreImpact("public-holiday/calendars", restoreTarget?.id ?? null);
  const remove = useDeletePublicHolidayCalendar();
  const activate = useActivatePublicHolidayCalendar();
  const deactivate = useDeactivatePublicHolidayCalendar();

  /** Two views, not one that widens: on shows only archived, off shows everything else. */
  const calendarsInView = useMemo(
    () =>
      calendars.filter((c) =>
        showArchived
          ? c.status === PublicHolidayCalendarStatus.Archived
          : c.status !== PublicHolidayCalendarStatus.Archived,
      ),
    [calendars, showArchived],
  );

  const archivedCount = useMemo(
    () => calendars.filter((c) => c.status === PublicHolidayCalendarStatus.Archived).length,
    [calendars],
  );

  const matchingCalendars = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return calendarsInView;
    return calendarsInView.filter((c) =>
      [c.name, c.sourceCountryCode, c.sourceRegionCode, c.years.join(" ")]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q)),
    );
  }, [calendarsInView, query]);

  const viewHasCalendars = calendarsInView.length > 0;

  const openDetail = (id: string) => router.push(`/settings/time/public-holidays/${id}`);
  const handleCreateManually = () => router.push("/settings/time/public-holidays/new");

  const openDuplicate = (c: PublicHolidayCalendar) => {
    setDuplicateName(freeCopyName(t("publicHolidays.list.copyName", { name: c.name }), calendars.map((cal) => cal.name)));
    setDuplicateTried(false);
    setDuplicateTarget(c);
  };

  // Each dialog below stays open on a refusal and shows the mutation's error itself.
  const confirmDuplicate = () => {
    setDuplicateTried(true);
    if (!duplicateTarget || !duplicateName.trim()) return;
    duplicate.mutate(
      { id: duplicateTarget.id, name: duplicateName.trim() },
      { onSuccess: () => setDuplicateTarget(null) },
    );
  };

  const confirmArchive = () => {
    if (!archiveTarget) return;
    archive.mutate({ id: archiveTarget.id }, { onSuccess: () => setArchiveTarget(null) });
  };

  const confirmRestore = () => {
    if (!restoreTarget) return;
    restore.mutate({ id: restoreTarget.id }, { onSuccess: () => setRestoreTarget(null) });
  };

  /**
   * Activating only gives people days, so it does not confirm. Deactivating makes everyone assigned work
   * those days again, so that one gets a dialog saying so.
   */
  const handleActivate = (calendar: PublicHolidayCalendar) => {
    activate.mutate({ id: calendar.id }, { onError: showError });
  };

  const confirmDeactivate = () => {
    if (!deactivateTarget) return;
    deactivate.mutate({ id: deactivateTarget.id }, { onSuccess: () => setDeactivateTarget(null) });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    remove.mutate({ id: deleteTarget.id }, { onSuccess: () => setDeleteTarget(null) });
  };

  const addCalendarMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button glyph="add" type="button" >
          {t("publicHolidays.list.addCalendar")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40 rounded-control p-1">
        <DropdownMenuItem
          onSelect={() => setIsChooseTemplateModalOpen(true)}
          className="cursor-pointer"
        >
          <Icon icon={CloudDownloadIcon} size="sm" className="text-tertiary" />
          {t("publicHolidays.list.fromTemplate")}
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={handleCreateManually}
          className="cursor-pointer"
        >
          <Icon icon={FileAddIcon} size="sm" className="text-tertiary" />
          {t("publicHolidays.list.manually")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const fit = useFittedTable(COLUMNS, calendars, [matchingCalendars, isLoading]);

  return (
    <>
      <div className="flex h-(--page-fill-height) flex-col overflow-hidden">
        <div className="shrink-0">
          <div className="space-y-2">
            <SettingsPageHeader title={t("publicHolidays.list.title")} backHref="/settings" />
            <PageDescription className="text-body text-tertiary/90">
              {t("publicHolidays.list.description")}
            </PageDescription>
          </div>

          <div className="mt-5 rounded-control bg-subtle/60 px-4 py-4">
            <HolidayCalendarBindingSection kind="COMPANY_DEFAULT" refId={null} placeName={t("binding.theCompany")} />
          </div>

          <ListToolbar
            className="py-5"
            search={{ searchIn: "calendars", value: query, onChange: setQuery }}
            archived={{ count: archivedCount, showing: showArchived, onChange: setShowArchived }}
            secondary={
              <Button type="button"
                size="icon"
                variant="secondary"
                aria-label={t("publicHolidays.list.exportAria")}
                onClick={() => setIsExportOpen(true)}
              >
                <Icon icon={Download01Icon} size="sm" />
              </Button>
            }
            primary={addCalendarMenu}
          />
        </div>

        <div className="flex min-h-0 flex-1 flex-col pb-6">
          {!isLoading && !viewHasCalendars ? (
            <ListEmptyState
              scene="calendar"
              title={t("publicHolidays.list.emptyTitle")}
              description={t("publicHolidays.list.emptyDescription")}
              action={addCalendarMenu}
              className="min-h-72 flex-1"
            />
          ) : (
            <DataTable {...fittedFrame(fit)} scroll="both" frameClassName="min-h-0 flex-1">
                <TableHeader className="[&_tr]:border-divider sticky top-0 z-10 bg-page">
                  <TableRow>
                    <TableHead className="pl-4" style={fit.head(0)} {...stickyColumn("name")}>{t("publicHolidays.list.colCalendar")}</TableHead>
                    <TableHead style={fit.head(1)}>{t("publicHolidays.list.colCountryRegion")}</TableHead>
                    <TableHead style={fit.head(2)}>{t("publicHolidays.list.colDays")}</TableHead>
                    <TableHead style={fit.head(3)}>{t("publicHolidays.list.colYears")}</TableHead>
                    <TableHead style={fit.head(4)}>{t("publicHolidays.list.colStatus")}</TableHead>
                    <TableHead style={fit.head(5)} />
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {isLoading ? (
                    <PublicHolidaysSettingsSkeleton />
                  ) : matchingCalendars.length === 0 ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={6}>
                        <ListEmptyState
                          query={query}
                          archivedView={showArchived}
                          scene="calendar"
                          title={t("publicHolidays.list.emptyTitle")}
                          description={t("publicHolidays.list.emptyDescription")}
                          archivedDescription={t("publicHolidays.list.archivedDescription")}
                          action={addCalendarMenu}
                        />
                      </TableCell>
                    </TableRow>
                  ) : (
                    matchingCalendars.map((calendar) => {
                      const status = calendarStatus(calendar.status);
                      const isArchived = calendar.status === PublicHolidayCalendarStatus.Archived;
                      const isActive = calendar.status === PublicHolidayCalendarStatus.Active;
                      return (
                        <TableRow
                          key={calendar.id}
                          className="group border-divider cursor-pointer hover:bg-subtle [&_td]:py-2"
                          onClick={() => openDetail(calendar.id)}
                        >
                          <TableCell className="py-3 pl-4" {...stickyColumn("name")}>
                            <span className="flex min-w-0 items-center gap-2">
                              <CountryFlag countryCode={calendar.sourceCountryCode} />
                              <Link
                                href={`/settings/time/public-holidays/${calendar.id}`}
                                className="text-primary truncate font-medium no-underline hover:no-underline"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {calendar.name}
                              </Link>
                            </span>
                          </TableCell>
                          <TableCell className="text-tertiary">
                            {formatCountryRegion(calendar)}
                          </TableCell>
                          <TableCell className="text-tertiary">{calendar.holidayCount}</TableCell>
                          <TableCell className="text-tertiary">
                            {formatYears(calendar.years)}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={status}/>
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <div className="flex justify-end">
                              <RowActionsMenu label={t("publicHolidays.list.rowActions")}>
                                <RowAction
                                  icon={<Icon icon={Copy01Icon} size="sm" />}
                                  onClick={() => openDuplicate(calendar)}
                                >
                                  {tCommon("actions.duplicate")}
                                </RowAction>
                                {isArchived ? (
                                  <RowAction
                                    icon={<Icon icon={ArchiveArrowUpIcon} size="sm" />}
                                    onClick={() => setRestoreTarget(calendar)}
                                  >
                                    {t("publicHolidays.list.unarchive")}
                                  </RowAction>
                                ) : (
                                  <>
                                    {isActive ? (
                                      <RowAction
                                        icon={<Icon icon={PowerOffIcon} size="sm" />}
                                        onClick={() => setDeactivateTarget(calendar)}
                                      >
                                        {t("publicHolidays.list.deactivate")}
                                      </RowAction>
                                    ) : (
                                      <RowAction
                                        icon={<Icon icon={PowerIcon} size="sm" />}
                                        onClick={() => handleActivate(calendar)}
                                      >
                                        {t("publicHolidays.list.activate")}
                                      </RowAction>
                                    )}
                                    <RowAction
                                      icon={<Icon icon={Archive02Icon} size="sm" />}
                                      onClick={() => setArchiveTarget(calendar)}
                                    >
                                      {tCommon("actions.archive")}
                                    </RowAction>
                                  </>
                                )}
                                {canDelete ? (
                                  <RowActionDestructive
                                    icon={<Icon icon={Delete02Icon} size="sm" />}
                                    onClick={() => setDeleteTarget(calendar)}
                                  >
                                    {tCommon("actions.delete")}
                                  </RowActionDestructive>
                                ) : null}
                              </RowActionsMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </DataTable>
          )}
        </div>
      </div>

      <ChoosePublicHolidayTemplateModal
        isOpen={isChooseTemplateModalOpen}
        onRequestCloseAction={() => setIsChooseTemplateModalOpen(false)}
      />

      <ExportDataModal
        isOpen={isExportOpen}
        title={t("publicHolidays.list.exportTitle")}
        rowCount={calendars.length}
        rowKind="calendars"
        description={t("publicHolidays.list.exportDescription")}
        includedText={t("publicHolidays.list.exportIncluded")}
        onCancelAction={() => setIsExportOpen(false)}
        onConfirmAction={handleExport}
      />

      <ConfirmActionModal
        isOpen={!!duplicateTarget}
        title={t("publicHolidays.list.duplicate.title")}
        description={t("publicHolidays.list.duplicate.hint", { name: dialogName("duplicate", duplicateTarget) })}
        confirmLabel={tCommon("actions.duplicate")}
        isLoading={duplicate.isPending}
        errorMessage={duplicate.error ? messageForError(duplicate.error) : null}
        onConfirmAction={confirmDuplicate}
        onCancelAction={() => {
          setDuplicateTarget(null);
          duplicate.reset();
        }}
      >
        <div className="space-y-2">
          <RequiredLabel htmlFor="duplicate-calendar-name" required>{t("publicHolidays.list.duplicate.name")}</RequiredLabel>
          <Input
            id="duplicate-calendar-name"
            value={duplicateName}
            onChange={(e) => setDuplicateName(e.currentTarget.value)}
            autoFocus
          />
          <FieldError>{duplicateTried && !duplicateName.trim() ? tCommon("validation.enterName") : null}</FieldError>
        </div>
      </ConfirmActionModal>

      <ConfirmActionModal
        isOpen={!!archiveTarget}
        title={t("publicHolidays.list.archive.title", { name: dialogName("archive", archiveTarget) })}
        description={t.rich("publicHolidays.list.archive.body", { b: strong })}
        confirmLabel={tCommon("actions.archive")}
        isLoading={archive.isPending}
        confirmDisabled={archiveImpact.isLoading}
        errorMessage={archive.error ? messageForError(archive.error) : null}
        onConfirmAction={confirmArchive}
        onCancelAction={() => {
          setArchiveTarget(null);
          archive.reset();
        }}
      >
        <ArchiveConsequencesNotice
          automations={archiveImpact.data?.automations}
          planned={archiveImpact.data?.planned}
          isLoading={archiveImpact.isLoading}
          isError={archiveImpact.isError}
        />
      </ConfirmActionModal>

      <ConfirmActionModal
        isOpen={!!restoreTarget}
        title={t("publicHolidays.list.restore.title", { name: dialogName("restore", restoreTarget) })}
        description={t.rich("publicHolidays.list.restore.body", { b: strong })}
        confirmLabel={t("publicHolidays.list.unarchive")}
        isLoading={restore.isPending}
        confirmDisabled={restoreImpact.isLoading}
        errorMessage={restore.error ? messageForError(restore.error) : null}
        onConfirmAction={confirmRestore}
        onCancelAction={() => {
          setRestoreTarget(null);
          restore.reset();
        }}
      >
        <PausedRulesNotice
          rules={restoreImpact.data?.pausedRules}
          isLoading={restoreImpact.isLoading}
          isError={restoreImpact.isError}
        />
      </ConfirmActionModal>

      <ConfirmActionModal
        isOpen={!!deactivateTarget}
        title={t("publicHolidays.list.deactivateDialog.title", { name: dialogName("deactivate", deactivateTarget) })}
        description={t("publicHolidays.list.deactivateDialog.body")}
        confirmLabel={t("publicHolidays.list.deactivate")}
        isLoading={deactivate.isPending}
        errorMessage={deactivate.error ? messageForError(deactivate.error) : null}
        onConfirmAction={confirmDeactivate}
        onCancelAction={() => {
          setDeactivateTarget(null);
          deactivate.reset();
        }}
      />

      <ConfirmActionModal
        isOpen={!!deleteTarget}
        title={t("publicHolidays.list.delete.title", { name: dialogName("delete", deleteTarget) })}
        description={t("publicHolidays.list.delete.body")}
        confirmLabel={tCommon("actions.delete")}
        destructive
        isLoading={remove.isPending}
        confirmDisabled={deleteImpact.isLoading}
        errorMessage={remove.error ? messageForError(remove.error) : null}
        onConfirmAction={confirmDelete}
        onCancelAction={() => {
          setDeleteTarget(null);
          remove.reset();
        }}
      >
        <div className="text-body text-secondary">
          {deleteImpact.isLoading ? (
            <p className="m-0 text-tertiary">{t("publicHolidays.list.delete.checking")}</p>
          ) : deleteImpact.isError ? (
            <p className="m-0 text-tertiary">
              {t("publicHolidays.list.delete.checkFailed")}
            </p>
          ) : deleteImpact.data ? (
            <ul className="m-0 list-disc space-y-1 pl-5">
              <li>
                {t("publicHolidays.list.delete.people", { count: deleteImpact.data.peopleAssigned })}
              </li>
              <li>
                {t("publicHolidays.list.delete.days", { count: deleteImpact.data.holidayDays })}
              </li>
              {deleteImpact.data.feedLinks > 0 ? (
                <li>
                  {t("publicHolidays.list.delete.links", { count: deleteImpact.data.feedLinks })}
                </li>
              ) : null}
            </ul>
          ) : null}
          <AssignmentRulesNotice
            count={deleteImpact.data?.assignmentRuleCount}
            automations={deleteImpact.data?.automations}
            className="m-0 mt-1"
          />
        </div>
      </ConfirmActionModal>
    </>
  );
};

