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
import { ArchivedItems } from "@/components/modules/settings/shared/ArchivedItems";
import { ExportOrgTreeModal } from "@/components/modules/settings/shared/ExportOrgTreeModal";
import { PersonFace, PersonLine } from "@/components/modules/settings/shared/PersonLine";
import {
  SettingsCell,
  SettingsList,
  SettingsLoadError,
  SettingsPage,
  SettingsRow,
} from "@/components/modules/settings/shared/SettingsSheet";
import { RestoreUnit } from "@/components/modules/settings/shared/UnitDialogs";
import { cn } from "@/lib/cn";
import { canAccess } from "@/models/access";
import type { Team, TeamPerson } from "@/models/teams";
import { AddTeamDialog } from "./AddTeamDialog";
import { findTeams, membersByTeam, TEAMS_HREF } from "./teamList";

const FACES = 4;

/** Up to four faces and how many more there are; a face the search found comes first, ringed. */
const Faces: React.FC<{ people: TeamPerson[]; found: ReadonlySet<string>; count: number }> = ({ people, found, count }) => {
  const shown = [...people.filter((one) => found.has(one.id)), ...people.filter((one) => !found.has(one.id))].slice(0, FACES);
  return (
    <span aria-hidden className="flex shrink-0">
      {shown.map((person, index) => (
        <PersonFace
          key={person.id}
          person={person}
          className={cn(index > 0 && "-ml-1", found.has(person.id) ? "relative z-1 ring-2 ring-accent" : "ring-2 ring-card")}
        />
      ))}
      {shown.length > 0 && count > shown.length && (
        <span className="-ml-1 flex size-6 items-center justify-center rounded-pill bg-mist text-micro text-secondary ring-2 ring-card">
          +{count - shown.length}
        </span>
      )}
    </span>
  );
};

/** Settings › Teams: one line per team. */
export default function TeamsContainer() {
  const t = useTranslations("structure.teams");
  const tShared = useTranslations("structure.shared");
  const { access } = useAccess();
  const canEdit = canAccess({ access, resource: "ORG.TEAM", action: "EDIT" });
  const seesPeople = canAccess({ access, resource: "PEOPLE.PROFILE", action: "VIEW" });
  const teams = useTeams();
  const people = useTeamPeople(seesPeople);
  const [query, setQuery] = React.useState("");
  const [restoring, setRestoring] = React.useState<Team | null>(null);
  const [adding, setAdding] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);
  const members = React.useMemo(() => membersByTeam(people.data ?? []), [people.data]);

  if (teams.isError) return <SettingsLoadError error={teams.error} onRetry={() => void teams.refetch()} />;

  const all = teams.data ?? [];
  const live = all.filter((one) => one.status !== "ARCHIVED");
  const gone = all.filter((one) => one.status === "ARCHIVED");
  const found = findTeams(live, members, query);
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
          <ArchivedItems
            title={t("archivedTitle")}
            text={(restorable) => tShared("archived.text", { restorable: String(restorable) })}
            busy={restoring !== null}
            items={gone.map((team) => ({
              id: team.id,
              name: team.name,
              archivedAt: team.archivedAt,
              archivedByName: team.archivedByName,
              href: `${TEAMS_HREF}/${team.id}`,
              onUnarchive: canEdit ? () => setRestoring(team) : undefined,
            }))}
          />
        }
        columns={[
          { label: t("list.team"), width: "minmax(0,1.2fr)" },
          { label: t("list.members"), width: "minmax(0,1fr)" },
          { label: t("lead"), width: "minmax(0,0.8fr)" },
        ]}
        loading={teams.data === undefined}
        nothingFound={!nothingYet && query.trim() !== "" && found.length === 0}
        nothingHint={t("list.nothingHint")}
        empty={
          nothingYet && (
            <div className="border-t border-divider py-12">
              <EmptyState scene="team-and-org" title={gone.length > 0 ? tShared("archived.emptyTitle") : t("list.emptyTitle")} description={gone.length > 0 ? tShared("archived.emptyText") : t("list.emptyDescription")} action={add} />
            </div>
          )
        }
      >
        {found.map(({ team, people: matched }) => (
          <SettingsRow key={team.id} href={`${TEAMS_HREF}/${team.id}`} title={team.name}>
            <SettingsCell>
              <span className="flex items-center gap-3">
                <span className="w-28 shrink-0">
                  <Faces people={members.get(team.id) ?? []} found={matched} count={team.memberCount} />
                </span>
                <span className="font-medium">{t("list.people", { count: team.memberCount })}</span>
              </span>
            </SettingsCell>
            <SettingsCell>{team.lead && <PersonLine person={team.lead} />}</SettingsCell>
          </SettingsRow>
        ))}
      </SettingsList>
      {restoring && <RestoreUnit kind="teams" unit={restoring} allUnits={all} onFinished={() => setRestoring(null)} />}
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
