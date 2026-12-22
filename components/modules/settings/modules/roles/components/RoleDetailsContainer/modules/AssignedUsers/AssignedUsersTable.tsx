"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/desact/card";
import { Archive02Icon } from "@hugeicons/core-free-icons";
import { AssignmentHistoryList } from "@/components/audience/assignment/history/AssignmentHistory";
import type { UsersSearchItemDTO } from "@/models/user/fields";
import AssignedUsersTableHeader from "./AssignedUsersTableHeader";
import AssignedUsersTableContent from "./AssignedUsersTableContent";
import { AssignUsersModal } from "@/components/modules/settings/modules/roles/components/RoleDetailsContainer/modules/AssignedUsers/modals/AssignUsersModal/AssignUsersModal";
import { ExportAssignedUsersModal } from "@/components/modules/settings/modules/roles/components/RoleDetailsContainer/modules/AssignedUsers/modals/ExportAssignedUsersModal";
import { Banner } from "@/components/desact/alert";
import type { Role } from "@/models/role/Role";
import { whyNotByHand } from "@/models/role/roleTraits";
import { LOCK_MESSAGE } from "@/components/modules/settings/modules/roles/utils/roleLockMessages";
import { useAccess } from "@/components/auth/useAccess";
import { isSystemOwner } from "@/models/access";

export interface AssignedUsersTableProps {
  roleId: string;
  role?: Role;
  rows: UsersSearchItemDTO[] | undefined;
  isLoading?: boolean;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  query: string;
  onQueryChange: (v: string) => void;
  onExport: (values: { format: "csv" | "xlsx" }) => void;
  onRemoveUser: (userId: string) => Promise<unknown> | void;
}

export default function AssignedUsersTable({
  roleId,
  role,
  rows = [],
  isLoading = false,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  query,
  onQueryChange,
  onExport,
  onRemoveUser,
}: AssignedUsersTableProps) {
  const t = useTranslations("settings");
  const readerIsOwner = isSystemOwner(useAccess().access);
  const roleName = role?.name;
  const isArchived = role?.archived ?? false;
  // The same rule the assign dialog and the backend follow: giving asks it of a person who does not hold the role,
  // taking of one who does.
  const cannotGive = role ? whyNotByHand(role, { readerIsOwner, held: false }) : null;
  const cannotTake = role ? whyNotByHand(role, { readerIsOwner, held: true }) : null;
  const [exportOpen, setExportOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  /** Who held the role, by which rule or by hand, and when: the table's second view. */
  const [showHistory, setShowHistory] = useState(false);

  return (
    <>
      <Card className="border-0 gap-3">
        {/* Archiving took the role from everybody, so the list below is empty;
            say why rather than letting someone try to assign people to it. */}
        {isArchived && (
          <Banner icon={Archive02Icon} title={t("roles.assigned.archivedTitle")}>
            {t("roles.assigned.archivedBody")}
          </Banner>
        )}

        <CardHeader className="pt-2 px-0">
          <AssignedUsersTableHeader
            query={query}
            onQueryChange={onQueryChange}
            cannotAssignReason={cannotGive
              ? t(cannotGive === "archived" ? "roles.assigned.archivedCannotAssign" : LOCK_MESSAGE[cannotGive])
              : undefined}
            onAssignClick={() => setAssignOpen(true)}
            onExportClick={() => setExportOpen(true)}
            showHistory={showHistory}
            onShowHistoryChange={setShowHistory}
          />
        </CardHeader>

        <CardContent className="px-0">
          {showHistory ? (
            <AssignmentHistoryList assignableType="ROLE" assignableId={roleId} />
          ) : (
            <AssignedUsersTableContent
              rows={rows}
              isLoading={isLoading}
              hasMore={hasMore}
              isLoadingMore={isLoadingMore}
              onLoadMore={onLoadMore}
              onRemoveUser={onRemoveUser}
              disableRemove={cannotTake !== null}
              disableRemoveReason={cannotTake && cannotTake !== "default" ? t(LOCK_MESSAGE[cannotTake]) : undefined}
              isSystemOwnerRole={role?.systemOwner ?? false}
              emptyText={
                isArchived
                  ? t("roles.assigned.emptyArchived")
                  : t("roles.assigned.empty")
              }
            />
          )}
        </CardContent>
      </Card>

      <AssignUsersModal
        isOpen={assignOpen}
        roleId={roleId}
        roleName={roleName}
        onCloseAction={() => setAssignOpen(false)}
      />

      <ExportAssignedUsersModal
        isOpen={exportOpen}
        isLoading={false}
        roleName={roleName ?? t("pages.roleDetail.fallbackName")}
        onCancelAction={() => setExportOpen(false)}
        onConfirmAction={(values) => {
          onExport(values);
          setExportOpen(false);
        }}
      />
    </>
  );
}
