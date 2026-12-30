"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { HierarchySquare01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { useUnitForm } from "@/components/modules/settings/modules/places";
import { useTeams } from "@/components/modules/settings/modules/teams/hooks/useTeams/useTeams";
import { useUpdateTeam } from "@/components/modules/settings/modules/teams/hooks/useUpdateTeam/useUpdateTeam";
import { ArchivedPill } from "@/components/modules/settings/shared/ArchivedItems";
import {
  SavedElsewhere,
  SettingsField,
  SettingsLoadError,
  SettingsNotFound,
  SettingsPage,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
  SettingsSheetSkeleton,
  SettingsValue,
} from "@/components/modules/settings/shared/SettingsSheet";
import { UnitActions } from "@/components/modules/settings/shared/UnitActions";
import { UserPickerField, type PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { canAccess } from "@/models/access";
import type { Team } from "@/models/teams";
import { displayName } from "@/models/user/personName";
import { AddTeamPeopleDialog } from "./AddTeamPeopleDialog";
import { TeamMembers } from "./TeamMembers";
import { TEAMS_HREF } from "./teamList";

const valuesOf = (team: Team) => ({ name: team.name, lead: team.lead as PickedUser | null });

export default function TeamPageContainer({ teamId }: { teamId: string }) {
  const t = useTranslations("structure.teams");
  const teams = useTeams();

  if (teams.isError && !teams.data) return <SettingsLoadError error={teams.error} onRetry={() => void teams.refetch()} />;
  const steps = [{ label: t("page.title"), href: TEAMS_HREF }];
  if (!teams.data) {
    return <SettingsPage title="" steps={steps}><SettingsSheetSkeleton sections={[2, 1]} /></SettingsPage>;
  }
  const team = teams.data.find((one) => one.id === teamId);
  if (!team) {
    return <SettingsNotFound scene="team-and-org" title={t("page.notFound")} steps={steps} openLabel={t("page.openAll")} />;
  }
  return <TeamPage key={team.id} team={team} all={teams.data} steps={steps} />;
}

const TeamPage: React.FC<{ team: Team; all: Team[]; steps: { label: string; href: string }[] }> = ({ team, all, steps }) => {
  const t = useTranslations("structure.teams");
  const tPlaces = useTranslations("structure.places");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const id = React.useId();
  const { access } = useAccess();
  const update = useUpdateTeam();
  const archived = team.status === "ARCHIVED";
  const canEdit = canAccess({ access, resource: "ORG.TEAM", action: "EDIT" }) && !archived;
  const canPlace = canEdit || (canAccess({ access, resource: "PEOPLE.PROFILE", action: "EDIT" }) && !archived);
  const seesPeople = canAccess({ access, resource: "PEOPLE.PROFILE", action: "VIEW" });
  const form = useUnitForm({
    stored: valuesOf(team),
    version: team.version,
    nameRequired: tShared("nameRequired"),
    send: ({ values, from, version }) =>
      update.mutateAsync({
        id: team.id,
        name: values.name,
        // Sent only when changed here: a lead who has not started reads as none until they do, and a rename must not drop them.
        ...(values.lead?.id !== from.lead?.id && { leadId: values.lead?.id ?? null }),
        version,
      }),
  });
  const { values, change, nameError, saving } = form;
  const [adding, setAdding] = React.useState(false);

  return (
    <>
      <SettingsPage
        title={team.name}
        steps={steps}
        under={archived && <ArchivedPill item={team} />}
        action={
          <>
            <UnitActions
              kind="teams"
              unit={team}
              all={all}
              exported={{
                id: team.id,
                name: team.name,
                depth: 0,
                directSubNodes: 0,
                memberCount: team.memberCount,
                totalPeople: team.memberCount,
              }}
              listHref={TEAMS_HREF}
            />
            {seesPeople && !archived && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button asChild size="icon" variant="secondary">
                    <Link href={`/organization/chart?team=${team.id}`} aria-label={t("showInChart")}>
                      <Icon icon={HierarchySquare01Icon} size="sm" />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("showInChart")}</TooltipContent>
              </Tooltip>
            )}
            {canPlace && (
              <Button type="button" onClick={() => setAdding(true)}>{t("addPeople.button")}</Button>
            )}
          </>
        }
      >
        {form.savedElsewhere && <SavedElsewhere />}
        <SettingsSheet>
          <SettingsSection icon={UserGroupIcon} title={tPlaces("general")}>
            {canEdit ? (
              <>
                <SettingsField label={tCommon("fields.name")} htmlFor={`${id}-name`} error={nameError}>
                  <Input
                    id={`${id}-name`}
                    value={values.name}
                    maxLength={255}
                    onChange={(event) => change({ name: event.target.value })}
                    aria-invalid={Boolean(nameError) || undefined}
                    disabled={saving}
                  />
                </SettingsField>
                <SettingsField label={t("lead")} htmlFor={`${id}-lead`}>
                  <UserPickerField
                    id={`${id}-lead`}
                    value={values.lead}
                    placeholder={t("noLead")}
                    onChange={(lead) => change({ lead })}
                    disabled={saving}
                  />
                </SettingsField>
              </>
            ) : (
              <>
                <SettingsValue label={tCommon("fields.name")} value={team.name} />
                <SettingsValue label={t("lead")} value={team.lead ? displayName(team.lead) : t("noLead")} />
              </>
            )}
          </SettingsSection>
          <TeamMembers teamId={team.id} leadId={team.lead?.id} canEdit={canPlace} />
          {canEdit && (
            <SettingsSaveRow {...form.saveRow} />
          )}
        </SettingsSheet>
      </SettingsPage>
      {adding && <AddTeamPeopleDialog team={team} onClose={() => setAdding(false)} />}
      <ConfirmCancelModal {...form.leaving} />
    </>
  );
};
