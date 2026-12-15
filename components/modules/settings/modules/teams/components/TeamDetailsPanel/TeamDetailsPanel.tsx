"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Archive02Icon, ArchiveArrowUpIcon, Delete02Icon, InformationCircleIcon, PencilEdit02Icon, Target02Icon, UserGroupIcon, UserMultipleIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import {
  Tabs, TabsList, TabsTrigger, TabsContent,
} from "@/components/desact/tabs";
import {
  RowAction,
  RowActionDestructive,
  RowActionsMenu,
} from "@/components/ui/RowActionsMenu";
import type { TeamTreeNode } from "@/models/teams";
import { TeamPeopleTab } from "@/components/modules/settings/modules/teams/components/TeamPeopleTab/TeamPeopleTab";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { displayName } from "@/models/user/personName";

type Props = {
  team: TeamTreeNode;
  parentName: string | null;
  /** Set when a people-search hit points into this team: opens the People tab on them. */
  peopleFocus?: { userId: string; name: string } | null;
  onEdit: () => void;
  onArchive: () => void;
  onActivate: () => void;
  onDelete: () => void;
  onRecenter: () => void;
};

function LeadSection({ team }: { team: TeamTreeNode }) {
  const t = useTranslations("structure.teams");
  const tShared = useTranslations("structure.shared");
  const lead = team.lead;

  return (
    <div>
      <h3 className="mb-2 text-hint font-semibold text-tertiary">{t("labels.lead")}</h3>

      {lead ? (
        <UserChip
          id={lead.id}
          name={displayName(lead) || tShared("lead")}
          firstName={lead.firstName}
          lastName={lead.lastName}
          avatarUrl={lead.avatarUrl}
          className="hover:bg-subtle hover:shadow-none"
        />
      ) : (
        <p className="text-body text-tertiary">{tShared("noLead")}</p>
      )}
    </div>
  );
}

export function TeamDetailsPanel({
  team,
  parentName,
  peopleFocus,
  onEdit,
  onArchive,
  onActivate,
  onDelete,
  onRecenter,
}: Props) {
  const t = useTranslations("structure.teams");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (peopleFocus) setActiveTab("people");
  }, [peopleFocus]);
  const isArchived = team.status === "ARCHIVED";

  return (
    <div className="flex h-full min-h-0 flex-col gap-5 p-6">
      <div className="flex flex-none items-start gap-4">
        <div className="flex h-12 w-12 flex-none items-center justify-center rounded-popover bg-mist">
          <Icon icon={UserMultipleIcon} size="lg" className="text-secondary" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-section-title text-primary">{team.name}</h2>
            {isArchived && (
              <StatusBadge status="archived" className="px-1.5 py-0.5 text-hint" />
            )}
          </div>
          {team.code && (
            <span className="mt-1 inline-block rounded-tag border border-divider bg-subtle px-1.5 py-0.5 font-mono text-hint text-tertiary">
              {team.code}
            </span>
          )}
        </div>

        <div className="flex flex-none items-center gap-1">
          <button
            type="button"
            onClick={onRecenter}
            aria-label={tShared("centerOnChart")}
            title={tShared("centerOnChart")}
            className="flex h-8 w-8 items-center justify-center rounded-control text-tertiary hover:bg-mist hover:text-secondary"
          >
            <Icon icon={Target02Icon} size="sm" />
          </button>

          <RowActionsMenu label={t("details.actions")}>
            <PermissionGate resource="ORG.TEAM" action="EDIT">
              {!isArchived && (
                <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" />} onClick={onEdit}>
                  {tCommon("actions.edit")}
                </RowAction>
              )}
              {isArchived ? (
                <RowAction icon={<Icon icon={ArchiveArrowUpIcon} size="sm" />} onClick={onActivate}>
                  {tShared("unarchive")}
                </RowAction>
              ) : (
                <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={onArchive}>
                  {tCommon("actions.archive")}
                </RowAction>
              )}
            </PermissionGate>
            <PermissionGate resource="ORG.TEAM" action="MANAGE">
              <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={onDelete}>
                {tCommon("actions.delete")}
              </RowActionDestructive>
            </PermissionGate>
          </RowActionsMenu>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex min-h-0 flex-1 flex-col">
        <TabsList className="flex-none">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Icon icon={InformationCircleIcon} size="sm" />
            {tShared("overview")}
          </TabsTrigger>
          <TabsTrigger value="people" className="flex items-center gap-2">
            <Icon icon={UserGroupIcon} size="sm" />
            {tShared("people")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5 -mx-1.5 min-h-0 flex-1 space-y-5 overflow-y-auto px-1.5">
          <div>
            <h3 className="mb-2 text-hint font-semibold text-tertiary">{tCommon("fields.description")}</h3>
            {team.description ? (
              <p className="text-body leading-relaxed text-secondary">{team.description}</p>
            ) : (
              <p className="text-body text-tertiary">{tShared("noDescription")}</p>
            )}
          </div>

          <LeadSection team={team} />

          <div>
            <h3 className="mb-2 text-hint font-semibold text-tertiary">{t("labels.parent")}</h3>
            <p className="text-body text-secondary">{parentName ?? tShared("noneTopLevel")}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-control border border-divider p-3.5">
              <p className="mb-1 text-hint text-tertiary">{tShared("directPeople")}</p>
              <p className="text-page-title leading-none text-primary">{team.memberCount}</p>
            </div>
            <div className="rounded-control border border-divider p-3.5">
              <p className="mb-1 text-hint text-tertiary">{t("details.directSub")}</p>
              <p className="text-page-title leading-none text-primary">{team.directSubNodes}</p>
            </div>
            <div className="rounded-control border border-divider p-3.5">
              <p className="mb-1 text-hint text-tertiary">{tShared("totalPeople")}</p>
              <p className="text-page-title leading-none text-primary">{team.totalPeople}</p>
              <p className="mt-1 text-hint leading-none text-tertiary">{t("details.inclSub")}</p>
            </div>
            <div className="rounded-control border border-divider p-3.5">
              <p className="mb-1 text-hint text-tertiary">{t("details.totalSub")}</p>
              <p className="text-page-title leading-none text-primary">{team.totalSubNodes}</p>
              <p className="mt-1 text-hint leading-none text-tertiary">{tShared("allLevelsBelow")}</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="people" className="mt-5 flex min-h-0 flex-1 flex-col">
          <TeamPeopleTab
            teamId={team.id}
            teamName={team.name}
            isArchived={isArchived}
            hasChildren={(team.children?.length ?? 0) > 0}
            initialQuery={peopleFocus?.name}
            highlightUserId={peopleFocus?.userId ?? null}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
