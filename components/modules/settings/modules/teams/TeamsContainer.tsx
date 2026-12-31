"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download01Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { useTeamPeople } from "@/components/modules/settings/modules/teams/hooks/useTeamPeople/useTeamPeople";
import { useTeams } from "@/components/modules/settings/modules/teams/hooks/useTeams/useTeams";
import { ARCHIVED_END_WIDTH, ArchivedRow, useArchivedColumns } from "@/components/modules/settings/shared/ArchivedItems";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";
import { ExportOrgTreeModal } from "@/components/modules/settings/shared/ExportOrgTreeModal";
import { PeopleFaces, PersonLine } from "@/components/ui/PersonLine";
import {
  SettingsCell,
  SettingsList,
  SettingsLoadError,
  SettingsPage,
  SettingsRow,
} from "@/components/ui/SettingsSheet";
import { useRefreshUnits } from "@/components/modules/settings/shared/unitLifecycle";
import { useUnarchiveWithUndo } from "@/components/modules/archive";
import { useArchivedView } from "@/components/utils/useViewInAddress";
import { canAccess } from "@/models/access";
import { displayName } from "@/models/user/personName";
import { AddTeamDialog } from "./AddTeamDialog";
import { findTeams, membersByTeam, TEAMS_HREF } from "./teamList";

/** Settings › Teams: one line per team. */
export default function TeamsContainer() {
  const t = useTranslations("structure.teams");
  const tCommon = useTranslations("common");
  const { access } = useAccess();
  const canEdit = canAccess({ access, resource: "ORG.TEAM", action: "EDIT" });
  const seesPeople = canAccess({ access, resource: "PEOPLE.PROFILE", action: "VIEW" });
  const teams = useTeams();
  const people = useTeamPeople(seesPeople);
  const [query, setQuery] = React.useState("");
  const [showingArchived, setShowingArchived] = useArchivedView();
  const archivedColumns = useArchivedColumns();
  const refresh = useRefreshUnits("teams");
  const unarchive = useUnarchiveWithUndo({ kind: "TEAM_UNARCHIVE", resource: "teams", invalidate: () => refresh() });
  const [adding, setAdding] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);
  const members = React.useMemo(() => membersByTeam(people.data ?? []), [people.data]);

  if (teams.isError && !teams.data) return <SettingsLoadError error={teams.error} onRetry={() => void teams.refetch()} />;

  const all = teams.data ?? [];
  const gone = all.filter((one) => one.status === "ARCHIVED" && !unarchive.back.has(one.id));
  const live = all.filter((one) => !gone.includes(one));
  const found = findTeams(showingArchived ? gone : live, members, query);
  const nothingYet = teams.data !== undefined && live.length === 0;
  const add = canEdit && <Button type="button" glyph="add" onClick={() => setAdding(true)}>{t("create.title")}</Button>;

  return (
    <SettingsPage
      title={t("page.title")}
      action={
        !nothingYet && (
          <>
            {canEdit && live.length > 0 && (
              <Button type="button" size="icon" variant="secondary" aria-label={t("container.export")} onClick={() => setExporting(true)}>
                <Icon icon={Download01Icon} size="sm" />
              </Button>
            )}
            {add}
          </>
        )
      }
    >
      <SettingsList
        find={t("list.find")}
        query={query}
        onQuery={setQuery}
        tools={
          <ArchivedToggle count={teams.data && gone.length} showingArchived={showingArchived} onChange={setShowingArchived} />
        }
        endWidth={showingArchived ? ARCHIVED_END_WIDTH : undefined}
        columns={showingArchived ? archivedColumns(t("list.team")) : [
          { label: t("list.team"), width: "minmax(0,1.2fr)" },
          { label: t("list.members"), width: "minmax(0,1fr)" },
          { label: t("lead"), width: "minmax(0,0.8fr)" },
        ]}
        loading={teams.data === undefined}
        nothingFound={(!nothingYet || showingArchived) && query.trim() !== "" && found.length === 0}
        nothingHint={t("list.nothingHint")}
        empty={
          nothingYet && !showingArchived && (
            <div className="border-t border-divider py-12">
              <EmptyState scene="team-and-org" title={t(gone.length > 0 ? "list.allArchivedTitle" : "list.emptyTitle")} description={gone.length > 0 ? tCommon("emptyState.allArchived") : t("list.emptyDescription")} action={add} />
            </div>
          )
        }
      >
        {found.map(({ team, people: matched }) => showingArchived ? (
          <ArchivedRow
            key={team.id}
            item={{ ...team, href: `${TEAMS_HREF}/${team.id}`, onUnarchive: canEdit ? () => void unarchive.start(team) : undefined }}
            busy={unarchive.busy}
          />
        ) : (
          <SettingsRow key={team.id} href={`${TEAMS_HREF}/${team.id}`} title={team.name}>
            <SettingsCell>
              <span className="flex items-center gap-3">
                <span className="w-28 shrink-0">
                  <PeopleFaces
                    people={(members.get(team.id) ?? []).map((one) => ({ ...one, name: displayName(one) || one.email }))}
                    ringed={matched}
                    count={team.memberCount}
                  />
                </span>
                <span className="font-medium">{t("list.people", { count: team.memberCount })}</span>
              </span>
            </SettingsCell>
            <SettingsCell>{team.lead ? <PersonLine person={team.lead} /> : <span className="text-tertiary">{t("noLead")}</span>}</SettingsCell>
          </SettingsRow>
        ))}
      </SettingsList>
      {adding && <AddTeamDialog onClose={() => setAdding(false)} />}
      <ExportOrgTreeModal
        isOpen={exporting}
        onClose={() => setExporting(false)}
        kind="team"
        nodes={live.map((team) => ({
          id: team.id,
          name: team.name,
          depth: 0,
          directSubNodes: 0,
          memberCount: team.memberCount,
          totalPeople: team.memberCount,
        }))}
        buildExportUrl={(id) => `/api/teams/${id}/export`}
      />
    </SettingsPage>
  );
}
