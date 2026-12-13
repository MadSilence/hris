"use client";

import { FC, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Archive02Icon, ArchiveArrowUpIcon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { RowAction, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/desact/table";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { PageDescription } from "@/components/ui/PageDescription/PageDescription";
import { LeaveTypesSettingsSkeleton } from "../LeaveTypesSettingsSkeleton";
import { LEAVE_TYPE_CATEGORY_KEYS, LeaveTypeCategoryChip } from "../LeaveTypeCategoryChip/LeaveTypeCategoryChip";
import { LeaveTypeStatus } from "@/api/modules/timeOff/leaveTypes/dto";
import type { LeaveType } from "@/models/timeOff";
import { StatusBadge, type EntityStatus } from "@/components/ui/StatusBadge";

type Props = {
  leaveTypes: LeaveType[];
  isLoading: boolean;
  onCreateAction: () => void;
  onOpenAction: (leaveType: LeaveType) => void;
  onEditAction: (leaveType: LeaveType) => void;
  onArchiveAction: (leaveType: LeaveType) => void;
  onRestoreAction: (leaveType: LeaveType) => void;
};

const leaveTypeStatus = (status: LeaveTypeStatus): EntityStatus =>
  status === LeaveTypeStatus.Archived ? "archived" : "active";

export const LeaveTypesSettingsComponent: FC<Props> = ({
  leaveTypes,
  isLoading,
  onCreateAction,
  onOpenAction,
  onEditAction,
  onArchiveAction,
  onRestoreAction,
}) => {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const archivedCount = useMemo(
    () => leaveTypes.filter((lt) => lt.status === LeaveTypeStatus.Archived).length,
    [leaveTypes],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    // A switch between two views, not a widening of one.
    const base = leaveTypes.filter((lt) =>
      showArchived
        ? lt.status === LeaveTypeStatus.Archived
        : lt.status !== LeaveTypeStatus.Archived,
    );

    if (!q) return base;
    return base.filter((lt) =>
      [lt.name, lt.description, lt.category ? t(LEAVE_TYPE_CATEGORY_KEYS[lt.category]) : null]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q)),
    );
  }, [leaveTypes, query, showArchived, t]);

  const hasLeaveTypes = leaveTypes.length > 0;

  const addButton = (
    <PermissionGate resource="PEOPLE.TIME_OFF_POLICIES" action="EDIT">
      <Button glyph="add" type="button" onClick={onCreateAction}>
        {t("leaveTypes.list.add")}
      </Button>
    </PermissionGate>
  );

  return (
    <div className="flex h-(--page-fill-height) flex-col overflow-hidden">
      <div className="shrink-0">
        <div className="space-y-2">
          <SettingsPageHeader title={t("leaveTypes.list.title")} backHref="/settings" />
          <PageDescription className="text-body text-tertiary/90">
            {t("leaveTypes.list.description")}
          </PageDescription>
        </div>

        <div className="space-y-1 pb-1 pt-5">
          <h2 className="text-section-title text-primary">{t("leaveTypes.list.heading")}</h2>
          <p className="text-body text-tertiary">
            {t("leaveTypes.list.headingHint")}
          </p>
        </div>

        <ListToolbar
          className="py-5"
          search={{ searchIn: "leaveTypes", value: query, onChange: setQuery }}
          archived={{ count: archivedCount, showing: showArchived, onChange: setShowArchived }}
          primary={addButton}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col pb-6">
        {!isLoading && !hasLeaveTypes ? (
          <ListEmptyState
            scene="time-off"
            title={t("leaveTypes.list.emptyTitle")}
            description={t("leaveTypes.list.emptyDescription")}
            onCreate={onCreateAction}
            createAccess={{ resource: "PEOPLE.TIME_OFF_POLICIES" }}
            createLabel={t("leaveTypes.list.add")}
            className="min-h-72 flex-1"
          />
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            <table className="w-full caption-bottom text-body table-fixed">
              <TableHeader className="[&_tr]:border-divider sticky top-0 z-10 bg-card">
                <TableRow>
                  <TableHead className="pl-4">{t("leaveTypes.list.colType")}</TableHead>
                  <TableHead>{t("leaveTypes.list.colCategory")}</TableHead>
                  <TableHead>{t("leaveTypes.list.colStatus")}</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading ? (
                  <LeaveTypesSettingsSkeleton />
                ) : filtered.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={4}>
                      <ListEmptyState
                        query={query}
                        archivedView={showArchived}
                        scene="time-off"
                        title={t("leaveTypes.list.emptyTitle")}
                        description={t("leaveTypes.list.emptyDescription")}
                        archivedDescription={t("leaveTypes.list.archivedDescription")}
                        onCreate={onCreateAction}
                        createAccess={{ resource: "PEOPLE.TIME_OFF_POLICIES" }}
                        createLabel={t("leaveTypes.list.add")}
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((leaveType) => {
                    const status = leaveTypeStatus(leaveType.status);
                    return (
                      <TableRow
                        key={leaveType.id}
                        className="group border-divider cursor-pointer hover:bg-subtle [&_td]:py-2"
                        onClick={() => onOpenAction(leaveType)}
                      >
                        <TableCell className="py-3 pl-4">
                          <div className="flex items-center gap-2.5">
                            <div className="min-w-0">
                              <span className="font-medium text-primary">{leaveType.name}</span>
                              {leaveType.description && (
                                <p className="truncate text-hint text-tertiary">
                                  {leaveType.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <LeaveTypeCategoryChip category={leaveType.category} />
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={status}/>
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end">
                            <PermissionGate resource="PEOPLE.TIME_OFF_POLICIES" action="EDIT">
                            <RowActionsMenu label={t("leaveTypes.list.rowActions")}>
                              <RowAction
                                icon={<Icon icon={PencilEdit02Icon} size="sm" />}
                                onClick={() => onEditAction(leaveType)}
                              >
                                {tCommon("actions.edit")}
                              </RowAction>

                              {/* No separator before Archive: a separator means "permanent past this line", and archive is reversible. */}
                              {leaveType.status === LeaveTypeStatus.Active ? (
                                <RowAction
                                  icon={<Icon icon={Archive02Icon} size="sm" />}
                                  onClick={() => onArchiveAction(leaveType)}
                                >
                                  {tCommon("actions.archive")}
                                </RowAction>
                              ) : (
                                <RowAction
                                  icon={<Icon icon={ArchiveArrowUpIcon} size="sm" />}
                                  onClick={() => onRestoreAction(leaveType)}
                                >
                                  {t("leaveTypes.list.unarchive")}
                                </RowAction>
                              )}
                            </RowActionsMenu>
                            </PermissionGate>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

