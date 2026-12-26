"use client";

import * as React from "react";
import { Calendar03Icon, Cancel01Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { AssignmentHistoryList, HistoryToggle } from "@/components/audience/assignment/history/AssignmentHistory";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import { ExportDataModal, triggerExportDownload } from "@/components/modules/settings/shared/ExportDataModal";
import { SettingsCell, SettingsList, SettingsRow } from "@/components/modules/settings/shared/SettingsSheet";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { useDateFormatter } from "@/lib/date";
import type { Role } from "@/models/role/Role";
import type { RoleStart } from "@/models/role/RoleStart";
import { displayName } from "@/models/user/personName";
import RemoveAssignedUserDialog from "../dialogs/RemoveAssignedUserDialog";
import { useRemoveUserFromRoleAction } from "../hooks/Role/useRemoveUserFromRoleAction/useRemoveUserFromRoleAction";
import { useRoleStarts } from "../hooks/useRoleStarts";
import { useRoleUsers } from "../hooks/useRoleUsers";
import { CancelRoleStartDialog, MoveRoleStartDialog } from "./RoleStartDialogs";
import { useRoleRights } from "./useRoleRights";

/** Who has the role and since when, then who gets it on a later day. */
export const RolePeople: React.FC<{ role: Role }> = ({ role }) => {
  const t = useTranslations("roles.people");
  const tCommon = useTranslations("common");
  const tSettings = useTranslations("settings");
  const formatDate = useDateFormatter();
  const me = useCurrentUser().user?.id;
  const { mayExport, mayTake } = useRoleRights();
  const [query, setQuery] = React.useState("");
  const settled = useDebouncedValue(query.trim(), 250);
  const word = settled.length >= 2 ? settled : null;
  const people = useRoleUsers(role.id, word);
  const remove = useRemoveUserFromRoleAction();
  const [history, setHistory] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);
  const later = useRoleStarts(role.id);
  const [moving, setMoving] = React.useState<RoleStart | null>(null);
  const [canceling, setCanceling] = React.useState<RoleStart | null>(null);

  const failed = people.error ?? later.error;
  if (failed) return <ErrorState error={failed} onRetry={() => { void people.refetch(); void later.refetch(); }} />;
  const starts = (later.data ?? []).filter((start) => word === null || start.name.toLowerCase().includes(word.toLowerCase()));
  const nobody = Boolean(people.data) && Boolean(later.data) && people.items.length === 0 && starts.length === 0;
  return (
    <>
      <SettingsList
        wide={false}
        find={t("find")}
        query={query}
        onQuery={setQuery}
        tools={
          <span className="flex items-center gap-1">
            <HistoryToggle showing={history} onChange={setHistory} />
            {mayExport && (
              <Button type="button" variant="ghost" size="icon" aria-label={tSettings("roles.exportAssigned.title")} onClick={() => setExporting(true)}>
                <Icon icon={Download01Icon} size="sm" />
              </Button>
            )}
          </span>
        }
        columns={[
          { label: t("person"), width: "minmax(0,1.2fr)" },
          { label: t("job"), width: "minmax(0,1.2fr)" },
          { label: t("since"), width: "minmax(0,0.7fr)" },
        ]}
        loading={people.isLoading}
        instead={history ? <AssignmentHistoryList assignableType="ROLE" assignableId={role.id} /> : undefined}
        nothingFound={nobody && word !== null}
        empty={nobody && word === null && (
          <EmptyState
            compact
            scene="team-and-org"
            title={t("empty")}
            description={role.archived ? tSettings("roles.assigned.emptyArchived") : t("emptyText")}
          />
        )}
        after={people.hasNextPage && (
          <div className="flex justify-center border-t border-divider py-3">
            <Button type="button" variant="secondary" size="sm" loading={people.isFetchingNextPage} onClick={() => void people.fetchNextPage()}>
              {t("more")}
            </Button>
          </div>
        )}
      >
        {people.items.map((person) => {
          const name = displayName(person) || person.email || "";
          return (
            <SettingsRow
              key={person.id}
              end={mayTake(role) && (
                <RemoveAssignedUserDialog
                  userLabel={name}
                  removingOwnOwnerRole={role.systemOwner && person.id === me}
                  onConfirm={() => remove.mutateAsync({ userId: person.id, roleId: role.id })}
                  trigger={
                    <Button type="button" variant="ghost" size="icon-sm" aria-label={t("remove", { role: role.name, name })}>
                      <Icon icon={Cancel01Icon} size="sm" />
                    </Button>
                  }
                />
              )}
            >
              <SettingsCell>
                <UserChip id={person.id} name={name} avatarUrl={person.avatarUrl} />
              </SettingsCell>
              <SettingsCell>{person.jobName ?? <span className="text-tertiary">{tCommon("values.none")}</span>}</SettingsCell>
              <SettingsCell quiet>
                {person.assignedAt && formatDate(person.assignedAt, { style: "medium" })}
                {person.assignedUntil && <span className="block">{t("until", { date: formatDate(person.assignedUntil, { style: "medium" }) })}</span>}
              </SettingsCell>
            </SettingsRow>
          );
        })}
        {!people.hasNextPage && starts.map((start) => (
          <SettingsRow
            key={`later-${start.userId}`}
            end={start.mayChange && (
              <RowActionsMenu label={t("starts.actions", { name: start.name })}>
                <RowAction icon={<Icon icon={Calendar03Icon} size="sm" className="text-tertiary" />} onClick={() => setMoving(start)}>
                  {t("starts.change")}
                </RowAction>
                <RowActionDestructive icon={<Icon icon={Cancel01Icon} size="sm" />} onClick={() => setCanceling(start)}>
                  {t("starts.cancel")}
                </RowActionDestructive>
              </RowActionsMenu>
            )}
          >
            <SettingsCell>
              <UserChip id={start.userId} name={start.name} avatarUrl={start.avatarUrl} />
            </SettingsCell>
            <SettingsCell>{start.jobName ?? <span className="text-tertiary">{tCommon("values.none")}</span>}</SettingsCell>
            <SettingsCell quiet>
              {t("from", { date: formatDate(start.from, { style: "medium" }) })}
              {start.until && <span className="block">{t("until", { date: formatDate(start.until, { style: "medium" }) })}</span>}
            </SettingsCell>
          </SettingsRow>
        ))}
      </SettingsList>
      {moving && <MoveRoleStartDialog role={role} start={moving} onClose={() => setMoving(null)} />}
      {canceling && <CancelRoleStartDialog role={role} start={canceling} onClose={() => setCanceling(null)} />}
      <ExportDataModal
        isOpen={exporting}
        title={tSettings("roles.exportAssigned.title")}
        description={tSettings("roles.exportAssigned.description", { role: role.name })}
        includedText={tSettings("roles.exportAssigned.included")}
        onCancelAction={() => setExporting(false)}
        onConfirmAction={({ format }) => {
          void triggerExportDownload(`/api/roles/${role.id}/users/export`, format);
          setExporting(false);
        }}
      />
    </>
  );
};
