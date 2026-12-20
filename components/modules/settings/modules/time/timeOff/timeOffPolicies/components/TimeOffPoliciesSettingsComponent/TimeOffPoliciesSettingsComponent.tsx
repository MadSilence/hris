"use client";

import { FC, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Archive02Icon, ArchiveArrowUpIcon, Copy01Icon, Delete02Icon, Download01Icon, PlayIcon, ViewIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { useCanAccess } from "@/components/auth/useAccess";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { DataTable, stickyColumn, TruncatedText } from "@/components/ui/DataTable";
import { fittedFrame, useFittedTable, type TableColumn } from "@/components/ui/FittedColumns";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/desact/table";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { ExportDataModal } from "@/components/modules/settings/shared/ExportDataModal";
import type { ExportDataFormValues } from "@/components/modules/settings/shared/ExportDataModal/ExportDataForm";
import { triggerExportDownload } from "@/components/modules/settings/shared/ExportDataModal/triggerExportDownload";
import { PageDescription } from "@/components/ui/PageDescription/PageDescription";
import { TimeOffPoliciesSettingsSkeleton } from "../TimeOffPoliciesSettingsSkeleton";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { TimeOffPolicy } from "@/models/timeOff";
import { StatusBadge, type EntityStatus } from "@/components/ui/StatusBadge";

/** Policy, Unit, Pay type, Status, ⋯. */
const COLUMNS: TableColumn[] = [
  { cap: 420, least: 220, guess: 300 },
  { cap: 140, least: 90, guess: 110 },
  { cap: 140, least: 90, guess: 110 },
  { cap: 140, least: 104, guess: 110 },
  48,
];

type Props = {
  policies: TimeOffPolicy[];
  isLoading: boolean;
  title?: string;
  backHref?: string;
  onCreateAction: () => void;
  onOpenAction: (policy: TimeOffPolicy) => void;
  onActivateAction: (policy: TimeOffPolicy) => void;
  onArchiveAction: (policy: TimeOffPolicy) => void;
  onUnarchiveAction: (policy: TimeOffPolicy) => void;
  onDeleteAction: (policy: TimeOffPolicy) => void;
  onDuplicateAction: (policy: TimeOffPolicy) => void;
};

/** This entity's three states, in the product's vocabulary. */
const policyStatus = (status: TimeOffPolicyStatus): EntityStatus => {
  switch (status) {
    case TimeOffPolicyStatus.Active:
      return "active";
    case TimeOffPolicyStatus.Archived:
      return "archived";
    default:
      return "draft";
  }
};

export const TimeOffPoliciesSettingsComponent: FC<Props> = ({
  policies,
  isLoading,
  title,
  backHref,
  onCreateAction,
  onOpenAction,
  onActivateAction,
  onArchiveAction,
  onUnarchiveAction,
  onDeleteAction,
  onDuplicateAction,
}) => {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  // UX only, the rights the endpoints ask for: every write on a policy MANAGE, the export EDIT.
  const canManage = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "MANAGE");
  const canExport = useCanAccess("PEOPLE.TIME_OFF_POLICIES", "EDIT");
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExport = async ({ format }: ExportDataFormValues) => {
    setExportError(null);
    try {
      await triggerExportDownload("/api/time-off/policies/export", format);
      setIsExportOpen(false);
    } catch (error) {
      // In the dialog, not the console: a failed download is otherwise completely silent.
      setExportError(error instanceof Error ? error.message : t("policies.list.exportFailed"));
    }
  };

  const archivedCount = useMemo(
    () => policies.filter((p) => p.status === TimeOffPolicyStatus.Archived).length,
    [policies],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    // A switch between two views, not a widening of one.
    const base = policies.filter((p) =>
      showArchived
        ? p.status === TimeOffPolicyStatus.Archived
        : p.status !== TimeOffPolicyStatus.Archived,
    );

    if (!q) return base;
    return base.filter((p) =>
      [p.name, p.description, p.unit, p.paid ? "paid" : "unpaid"]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q)),
    );
  }, [policies, query, showArchived]);

  const hasPolicies = policies.length > 0;

  const addPolicyButton = canManage ? (
    <Button glyph="add" type="button" onClick={onCreateAction}>
      {t("policies.list.add")}
    </Button>
  ) : null;

  const fit = useFittedTable(COLUMNS, policies, [filtered, isLoading]);

  return (
    <div className="flex h-(--page-fill-height) flex-col overflow-hidden">
      <div className="shrink-0">
        <div className="space-y-2">
          <SettingsPageHeader title={title ?? t("policies.list.title")} backHref={backHref ?? "/settings"} />
          <PageDescription className="text-body text-tertiary/90">
            {t("policies.list.description")}
          </PageDescription>
        </div>

        <div className="space-y-1 pb-1 pt-5">
          <h2 className="text-section-title text-primary">{t("policies.list.heading")}</h2>
          <p className="text-body text-tertiary">
            {t("policies.list.headingHint")}
          </p>
        </div>

        <ListToolbar
          className="py-5"
          search={{ searchIn: "policies", value: query, onChange: setQuery }}
          archived={{ count: archivedCount, showing: showArchived, onChange: setShowArchived }}
          secondary={canExport ? (
            <Button type="button"
              size="icon"
              variant="secondary"
              aria-label={t("policies.list.exportAria")}
              onClick={() => setIsExportOpen(true)}
            >
              <Icon icon={Download01Icon} size="sm" />
            </Button>
          ) : null}
          primary={addPolicyButton}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col pb-6">
        {!isLoading && !hasPolicies ? (
          <ListEmptyState
            scene="time-off"
            title={t("policies.list.emptyTitle")}
            description={t("policies.list.emptyDescription")}
            onCreate={canManage ? onCreateAction : undefined}
            createLabel={t("policies.list.add")}
            className="min-h-72 flex-1"
          />
        ) : (
          <DataTable {...fittedFrame(fit)} scroll="both" frameClassName="min-h-0 flex-1">
              <TableHeader className="[&_tr]:border-divider sticky top-0 z-10 bg-page">
                <TableRow>
                  <TableHead className="pl-4" style={fit.head(0)} {...stickyColumn("name")}>{t("policies.list.colPolicy")}</TableHead>
                  <TableHead style={fit.head(1)}>{t("policies.list.colUnit")}</TableHead>
                  <TableHead style={fit.head(2)}>{t("policies.list.colPayType")}</TableHead>
                  <TableHead style={fit.head(3)}>{t("policies.list.colStatus")}</TableHead>
                  <TableHead style={fit.head(4)} />
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading ? (
                  <TimeOffPoliciesSettingsSkeleton />
                ) : filtered.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={5}>
                      <ListEmptyState
                        query={query}
                        archivedView={showArchived}
                        scene="time-off"
                        title={t("policies.list.emptyTitle")}
                        description={t("policies.list.emptyDescription")}
                        archivedDescription={t("policies.list.archivedDescription")}
                        onCreate={canManage ? onCreateAction : undefined}
                        createLabel={t("policies.list.add")}
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((policy) => {
                    const status = policyStatus(policy.status);
                    return (
                      <TableRow
                        key={policy.id}
                        className="group border-divider cursor-pointer hover:bg-subtle [&_td]:py-2"
                        onClick={() => onOpenAction(policy)}
                      >
                        <TableCell className="py-3 pl-4" {...stickyColumn("name")}>
                          <TruncatedText className="block font-medium text-primary" text={policy.name} />
                        </TableCell>
                        <TableCell className="text-tertiary">
                          {policy.unit === "DAYS" ? t("policies.overview.days") : t("policies.overview.hours")}
                        </TableCell>
                        <TableCell className="text-tertiary">
                          {policy.paid ? t("policies.overview.paid") : t("policies.overview.unpaid")}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={status}/>
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end">
                            <RowActionsMenu label={t("policies.list.rowActions")}>
                              <RowAction
                                icon={<Icon icon={ViewIcon} size="sm" />}
                                onClick={() => onOpenAction(policy)}
                              >
                                {tCommon("actions.open")}
                              </RowAction>

                              {canManage && (
                                <RowAction
                                  icon={<Icon icon={Copy01Icon} size="sm" />}
                                  onClick={() => onDuplicateAction(policy)}
                                >
                                  {tCommon("actions.duplicate")}
                                </RowAction>
                              )}

                              {canManage && policy.status === TimeOffPolicyStatus.Draft && (
                                <RowAction
                                  icon={<Icon icon={PlayIcon} size="sm" />}
                                  onClick={() => onActivateAction(policy)}
                                >
                                  {t("policies.detail.activate")}
                                </RowAction>
                              )}

                              {canManage && policy.status === TimeOffPolicyStatus.Active && (
                                <RowAction
                                  icon={<Icon icon={Archive02Icon} size="sm" />}
                                  onClick={() => onArchiveAction(policy)}
                                >
                                  {tCommon("actions.archive")}
                                </RowAction>
                              )}

                              {/* Restores as a draft, not active: restoring and resuming accrual stay two decisions. */}
                              {canManage && policy.status === TimeOffPolicyStatus.Archived && (
                                <RowAction
                                  icon={<Icon icon={ArchiveArrowUpIcon} size="sm" />}
                                  onClick={() => onUnarchiveAction(policy)}
                                >
                                  {t("policies.list.unarchive")}
                                </RowAction>
                              )}

                              {canManage && policy.status === TimeOffPolicyStatus.Draft && (
                                <RowActionDestructive
                                  icon={<Icon icon={Delete02Icon} size="sm" />}
                                  onClick={() => onDeleteAction(policy)}
                                >
                                  {tCommon("actions.delete")}
                                </RowActionDestructive>
                              )}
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

      <ExportDataModal
        isOpen={isExportOpen}
        title={t("policies.list.exportTitle")}
        description={t("policies.list.exportDescription")}
        includedText={t("policies.list.exportIncluded")}
        errorMessage={exportError}
        onCancelAction={() => setIsExportOpen(false)}
        onConfirmAction={handleExport}
      />
    </div>
  );
};

