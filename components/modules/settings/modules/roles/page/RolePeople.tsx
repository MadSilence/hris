"use client";

import * as React from "react";
import { Calendar03Icon, Cancel01Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { ExportDataModal, triggerExportDownload } from "@/components/ui/ExportDataModal";
import { SettingsCell, SettingsList, SettingsRow } from "@/components/ui/SettingsSheet";
import UserChip from "@/components/ui/UserChip/UserChip";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { daysUntil, useDateFormatter } from "@/lib/date";
import type { Role } from "@/models/role/Role";
import type { RoleStart } from "@/models/role/RoleStart";
import { displayName } from "@/models/user/personName";
import { GiveUpOwnerDialog } from "../dialogs/GiveUpOwnerDialog";
import { useTakeRole } from "../hooks/useTakeRole";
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
  const { taken, take } = useTakeRole(role);
  const [givingUp, setGivingUp] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);
  const later = useRoleStarts(role.id);
  const [moving, setMoving] = React.useState<RoleStart | null>(null);
  const [canceling, setCanceling] = React.useState<RoleStart | null>(null);

  const failed = people.error ?? later.error;
  if (failed) return <ErrorState error={failed} onRetry={() => { void people.refetch(); void later.refetch(); }} />;
  const starts = (later.data ?? []).filter((start) => word === null || start.name.toLowerCase().includes(word.toLowerCase()));
  const items = people.items.filter((person) => !taken.has(person.id));
  const nobody = Boolean(people.data) && Boolean(later.data) && items.length === 0 && starts.length === 0;
  return (
    <>
      <SettingsList
        wide={false}
        find={t("find")}
        query={query}
        onQuery={setQuery}
        tools={
          mayExport && (
            <Button type="button" variant="ghost" size="icon" aria-label={tSettings("roles.exportAssigned.title")} onClick={() => setExporting(true)}>
              <Icon icon={Download01Icon} size="sm" />
            </Button>
          )
        }
        columns={[
          { label: t("person"), width: "minmax(0,348fr)" },
          { label: t("job"), width: "minmax(0,268fr)" },
          { label: t("since"), width: "minmax(0,130fr)" },
        ]}
        loading={people.isLoading}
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
        {items.map((person) => {
          const name = displayName(person) || person.email || "";
          return (
            <SettingsRow
              key={person.id}
              end={mayTake(role) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("remove", { role: role.name, name })}
                  onClick={() => (role.systemOwner && person.id === me ? setGivingUp(true) : void take(person.id, name))}
                >
                  <Icon icon={Cancel01Icon} size="sm" />
                </Button>
              )}
            >
              <SettingsCell>
                <UserChip leading large id={person.id} name={name} avatarUrl={person.avatarUrl} />
              </SettingsCell>
              <SettingsCell quiet>{person.jobName || tCommon("values.empty")}</SettingsCell>
              <SettingsCell quiet>
                {person.assignedAt && (daysUntil(person.assignedAt) === 0 ? tCommon("values.today") : formatDate(person.assignedAt, { style: "medium" }))}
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
              <UserChip leading large id={start.userId} name={start.name} avatarUrl={start.avatarUrl} />
            </SettingsCell>
            <SettingsCell quiet>{start.jobName || tCommon("values.empty")}</SettingsCell>
            <SettingsCell quiet>
              {t("from", { date: formatDate(start.from, { style: "medium" }) })}
              {start.until && <span className="block">{t("until", { date: formatDate(start.until, { style: "medium" }) })}</span>}
            </SettingsCell>
          </SettingsRow>
        ))}
      </SettingsList>
      {givingUp && me && <GiveUpOwnerDialog roleId={role.id} userId={me} onClose={() => setGivingUp(false)} />}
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
