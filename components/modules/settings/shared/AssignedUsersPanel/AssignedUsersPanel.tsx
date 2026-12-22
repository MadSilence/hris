"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/desact/table";
import { Cancel01Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ForbiddenError } from "@/components/clients/exceptions";
import type { AccessAction, ResourceCode } from "@/models/access";
import type { AssignedUser } from "@/models/assignedUser";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { AssignPeopleModal, type AssignTargetKind } from "@/components/audience/assignment/AssignPeopleModal";
import { assignedUsersQueryKey } from "@/components/audience/assignment/hooks/useAssignedUsers";
import { unassignUserAction } from "@/components/audience/assignment/actions/assignmentActions";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError } from "@/lib/errors/errorToast";
import { explain } from "@/lib/feedback/explainToast";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { UserStatusBadge } from "@/components/ui/StatusBadge";
import { SearchBox } from "@/components/ui/SearchBox";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { fittedFrame, useFittedTable, type TableColumn } from "@/components/ui/FittedColumns";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import { AssignmentHistoryList, HistoryToggle } from "@/components/audience/assignment/history/AssignmentHistory";
import { assignableTypeOf } from "@/components/audience/assignment/assignableTypes";
import { displayName } from "@/models/user/personName";

export interface AssignedUsersPanelProps {
  title?: string;
  description: string;
  manageResource?: ResourceCode;
  /** The action that lets somebody assign and unassign. EDIT unless the resource has no EDIT. */
  manageAction?: AccessAction;
  rows?: AssignedUser[];
  isLoading?: boolean;
  /** The fetch that failed, if any, so a refusal or an outage does not read as an empty list. */
  error?: unknown;
  total?: number;
  /** The reader sees only the people their access covers — `total` may count more than the rows. */
  limited?: boolean;
  query?: string;
  onQueryChange?: (value: string) => void;
  secondaryColumn?: { header: string; render: (user: AssignedUser) => ReactNode };
  /** The empty list's words, where "nobody assigned yet" is not what it means (a list nobody assigns to). */
  empty?: { title: string; description: string };
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  onExport?: () => void;
  fillParent?: boolean;
  /** Whether the target is archived: the engine refuses assignments to it (`INVALID_TARGET`), so none are offered. */
  isArchived?: boolean;

  assign?: {
    basePath: string;
    assignableId: string;
    assignableName?: string;
    kind: AssignTargetKind;
    semantics?: "add" | "replace";
    invalidateKeys?: QueryKey[];
  };
}

/** Person, the second column, Status, and Unassign when people are assigned from here. */
const COLUMNS: TableColumn[] = [
  { cap: 320, least: 200, guess: 240 },
  { cap: 320, least: 140, guess: 200 },
  { cap: 150, least: 104, guess: 120 },
];
const REMOVE = 40;

const SCROLL_OFFSET = "calc(100cqh - 390px)";

export default function AssignedUsersPanel({
  title,
  description,
  manageResource,
  manageAction = "EDIT",
  rows = [],
  isLoading = false,
  error,
  total,
  limited = false,
  query,
  onQueryChange,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  onExport,
  assign,
  secondaryColumn,
  empty,
  fillParent = false,
  isArchived = false,
}: AssignedUsersPanelProps) {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const secondary = secondaryColumn ?? {
    header: t("shared.assignedPanel.position"),
    render: (u: AssignedUser) => u.jobName,
  };
  const queryClient = useQueryClient();
  const [internalQuery, setInternalQuery] = useState("");
  const [assignOpen, setAssignOpen] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  /** Unassign confirms. */
  const [removeTarget, setRemoveTarget] = useState<AssignedUser | null>(null);
  /** Who had it when, by which rule or by hand — the same panel, a second view. */
  const [showHistory, setShowHistory] = useState(false);
  const historyType = assign ? assignableTypeOf(assign.basePath) : undefined;

  const q = query ?? internalQuery;
  const setQuery = onQueryChange ?? setInternalQuery;
  const searching = q.trim().length > 0;

  const isEmpty = !isLoading && !error && rows.length === 0;
  const canRemove = Boolean(assign);

  const fit = useFittedTable(canRemove ? [...COLUMNS, REMOVE] : COLUMNS, isLoading, [rows, isLoading, showHistory]);

  const handleRemove = async (userId: string) => {
    if (!assign) return;

    setRemovingId(userId);
    try {
      const result = await unassignUserAction(assign.basePath, assign.assignableId, userId);
      if (result.status === ActionStatus.SUCCESS) {
        await queryClient.invalidateQueries({
          queryKey: assignedUsersQueryKey(assign.basePath, assign.assignableId),
        });
        await Promise.all(
          (assign.invalidateKeys ?? []).map((key) =>
            queryClient.invalidateQueries({ queryKey: key }),
          ),
        );
      } else {
      // A row action: there is no dialog left to put the refusal in, so it goes to the card.
        showActionError(result);
      }
    } finally {
      setRemovingId(null);
    }
  };

  const confirmRemove = async () => {
    if (!removeTarget) return;
    await handleRemove(removeTarget.id);
    setRemoveTarget(null);
  };

  // Nothing is shown disabled: with no way to assign there is no button, and on an archived record it says why when
  // pressed.
  const assignButton = assign ? (
    <Button type="button"

      onClick={() => (isArchived ? explain(t("shared.assignedPanel.archived")) : setAssignOpen(true))}
    >
      {t("shared.assignedPanel.assign")}
    </Button>
  ) : null;

  const rootClass = fillParent
    ? "flex h-full min-h-0 flex-col gap-6"
    : "space-y-6";
  const scrollClass = fillParent
    ? "min-h-0 flex-1 overflow-y-auto pr-1"
    : "overflow-y-auto pr-1";
  const scrollStyle = fillParent ? undefined : { maxHeight: SCROLL_OFFSET };
  const emptyClass = fillParent ? "min-h-0 flex-1" : "";
  const emptyStyle = fillParent ? undefined : { minHeight: SCROLL_OFFSET };

  const infoBlock = (
    <div className="flex-none space-y-1 pt-2 pb-1">
      <h2 className="text-section-title text-primary">
        {title ?? t("shared.assignedPanel.title")}
        {error ? null : <span className="font-normal text-tertiary"> ({total ?? rows.length})</span>}
      </h2>
      <p className="text-body text-tertiary">{description}</p>
      {limited && !error ? (
        <p className="text-hint text-tertiary">{t("shared.assignedPanel.limited")}</p>
      ) : null}
    </div>
  );

  // A count of nothing and a toolbar for data we could not read are both lies. The heading stays so
  // the reader knows which panel failed; everything that acts on the list goes.
  if (error) {
    return (
      <div className={rootClass}>
        {infoBlock}
        {error instanceof ForbiddenError ? <AccessDenied compact/> : <ErrorState error={error} compact/>}
      </div>
    );
  }

  return (
    <div className={rootClass}>
      {infoBlock}

      <div className="flex flex-none items-center justify-between gap-4">
        {/* The search reads the roster; the history is its own list, newest first. */}
        {showHistory ? <span/> : <SearchBox searchIn="people" value={q} onChange={setQuery}/>}

        <div className="flex items-center gap-3">
          {historyType ? <HistoryToggle showing={showHistory} onChange={setShowHistory}/> : null}

          {manageResource ? (
            <PermissionGate resource={manageResource} action={manageAction}>
              {assignButton}
            </PermissionGate>
          ) : (
            assignButton
          )}

          {/* No handler, no button: an offered control that does nothing reads as a broken export. */}
          {onExport ? (
            <Button type="button"
              size="icon"
              variant="secondary"
              aria-label={tCommon("actions.export")}
              onClick={onExport}
            >
              <Icon icon={Download01Icon} size="sm" />
            </Button>
          ) : null}
        </div>
      </div>

      {showHistory && historyType && assign ? (
        <div className={scrollClass} style={scrollStyle}>
          <AssignmentHistoryList assignableType={historyType} assignableId={assign.assignableId}/>
        </div>
      ) : isEmpty ? (
        <div style={emptyStyle}>
          <ListEmptyState
            query={searching ? q : ""}
            scene="people"
            title={limited && (total ?? 0) > 0 ? t("shared.assignedPanel.emptyHiddenTitle") : (empty?.title ?? t("shared.assignedPanel.emptyTitle"))}
            description={limited && (total ?? 0) > 0
              ? t("shared.assignedPanel.emptyHiddenDescription")
              : (empty?.description ?? t("shared.assignedPanel.emptyDescription"))}
            /* An archived record takes no new people, so the block is a panel rather than a
               button — a control that cannot work is not offered. */
            action={assign && !isArchived ? (
              <Button type="button" onClick={() => setAssignOpen(true)}>{t("shared.assignedPanel.assignPeople")}</Button>
            ) : undefined}
            className={emptyClass}
          />
        </div>
      ) : (
        <DataTable
          {...fittedFrame(fit)}
          scroll="both"
          frameClassName={fillParent ? "min-h-0 flex-1" : "max-h-[calc(100cqh-390px)]"}
          after={hasMore ? (
            <div className="flex justify-center py-3">
              <Button type="button" variant="secondary" size="sm" onClick={onLoadMore} disabled={isLoadingMore}>
                {isLoadingMore ? tCommon("states.loading") : t("shared.assignedPanel.loadMore")}
              </Button>
            </div>
          ) : null}
        >
            <TableHeader className="[&_tr]:border-divider sticky top-0 z-10 bg-page">
              <TableRow>
                <TableHead className="pl-4" style={fit.head(0)} {...stickyColumn("name")}>{t("shared.assignedPanel.user")}</TableHead>
                <TableHead style={fit.head(1)}>{secondary.header}</TableHead>
                <TableHead style={fit.head(2)}>{tCommon("fields.status")}</TableHead>
                {canRemove ? <TableHead style={fit.head(3)}/> : null}
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={`assigned-skel-${i}`} className="border-divider [&_td]:py-2">
                    <TableCell className="py-2 pl-4" {...stickyColumn("name")}>
                      <div className="flex items-center gap-2.5">
                        <Skeleton className="h-7 w-7 rounded-pill"/>
                        <Skeleton className="h-4 w-32"/>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-24 rounded-pill"/>
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-16 rounded-pill"/>
                    </TableCell>
                    {canRemove ? <TableCell className="w-10"/> : null}
                  </TableRow>
                ))
              ) : (
                rows.map((u) => {
                  const fullName = displayName(u) || u.email;

                  return (
                    <TableRow key={u.id} className="group border-divider hover:bg-subtle [&_td]:py-2">
                      <TableCell className="py-2 pl-4" {...stickyColumn("name")}>
                        <UserChip
                          id={u.id}
                          name={fullName}
                          avatarUrl={u.avatarUrl}
                          firstName={u.firstName}
                          lastName={u.lastName}
                          email={u.email}
                        />
                      </TableCell>

                      <TableCell className="truncate text-tertiary">{secondary.render(u)}</TableCell>

                      <TableCell>
                        <UserStatusBadge status={u.status}/>
                      </TableCell>

                      {canRemove ? (
                        <TableCell className="w-10 pr-2 text-right">
                          {manageResource ? (
                            <PermissionGate resource={manageResource} action={manageAction}>
                              <RemoveButton
                                name={fullName}
                                disabled={removingId === u.id}
                                onClick={() => setRemoveTarget(u)}
                              />
                            </PermissionGate>
                          ) : (
                            <RemoveButton
                              name={fullName}
                              disabled={removingId === u.id}
                              onClick={() => setRemoveTarget(u)}
                            />
                          )}
                        </TableCell>
                      ) : null}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </DataTable>
      )}

      {assign ? (
        <AssignPeopleModal
          isOpen={assignOpen}
          onCloseAction={() => setAssignOpen(false)}
          basePath={assign.basePath}
          assignableId={assign.assignableId}
          assignableName={assign.assignableName}
          kind={assign.kind}
          semantics={assign.semantics ?? "replace"}
          invalidateKeys={assign.invalidateKeys}
        />
      ) : null}

      <ConfirmActionModal
        isOpen={removeTarget !== null}
        title={t("shared.assignedPanel.unassignTitle")}
        description={removeTarget
          ? t("shared.assignedPanel.unassignBody", {
              name: displayName(removeTarget) || removeTarget.email,
            })
          : t("shared.assignedPanel.unassignBodyUnnamed")}
        confirmLabel={t("shared.assignedPanel.unassign")}
        destructive
        isLoading={removingId === removeTarget?.id}
        onConfirmAction={confirmRemove}
        onCancelAction={() => setRemoveTarget(null)}
      />
    </div>
  );
}

function RemoveButton({
  name,
  disabled,
  onClick,
}: {
  name: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  const t = useTranslations("settings");
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={t("shared.assignedPanel.unassignNamed", { name })}
      className="inline-flex h-7 w-7 items-center justify-center rounded-tag text-tertiary transition hover:bg-mist hover:text-danger-text disabled:opacity-50"
    >
      <Icon icon={Cancel01Icon} size="sm" />
    </button>
  );
}

