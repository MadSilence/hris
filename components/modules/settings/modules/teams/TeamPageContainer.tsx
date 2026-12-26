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
import { EmptyState } from "@/components/feedback/EmptyState";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { usePlaceDraft } from "@/components/modules/settings/modules/places";
import { useTeams } from "@/components/modules/settings/modules/teams/hooks/useTeams/useTeams";
import { useUpdateTeam } from "@/components/modules/settings/modules/teams/hooks/useUpdateTeam/useUpdateTeam";
import { ArchivedPill } from "@/components/modules/settings/shared/ArchivedItems";
import {
  SettingsField,
  SettingsLoadError,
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
import { messageForError } from "@/lib/errors/errorMessages";
import { canAccess } from "@/models/access";
import type { Team } from "@/models/teams";
import { displayName } from "@/models/user/personName";
import { AddTeamPeopleDialog } from "./AddTeamPeopleDialog";
import { TeamMembers } from "./TeamMembers";
import { TEAMS_HREF } from "./teamList";

const valuesOf = (team: Team) => ({ name: team.name, lead: team.lead as PickedUser | null });

export default function TeamPageContainer({ teamId }: { teamId: string }) {
  const t = useTranslations("structure.teams");
  const tPlaces = useTranslations("structure.places");
  const teams = useTeams();

  if (teams.isError && !teams.data) return <SettingsLoadError error={teams.error} onRetry={() => void teams.refetch()} />;
  const steps = [{ label: t("page.title"), href: TEAMS_HREF }];
  if (!teams.data) {
    return <SettingsPage title="" steps={steps}><SettingsSheetSkeleton sections={[2, 1]} /></SettingsPage>;
  }
  const team = teams.data.find((one) => one.id === teamId);
  if (!team) {
    return (
      <SettingsPage title={t("page.notFound")} steps={steps}>
        <EmptyState scene="team-and-org" title={t("page.notFound")} description={tPlaces("notFoundText")} />
      </SettingsPage>
    );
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
  const draft = usePlaceDraft(valuesOf(team), team.version);
  const { values, change } = draft;
  const guard = useUnsavedChangesGuard(draft.dirty);
  const [tried, setTried] = React.useState(false);
  const [adding, setAdding] = React.useState(false);
  const nameError = tried && !values.name.trim() ? tShared("nameRequired") : null;

  const save = async (): Promise<boolean> => {
    setTried(true);
    if (!values.name.trim()) return false;
    if (!draft.dirty) return true;
    try {
      await update.mutateAsync({
        id: team.id,
        name: values.name.trim(),
        // Sent only when changed: somebody who has not started reads as no lead here, and a rename must not drop them.
        ...(values.lead?.id !== team.lead?.id && { leadId: values.lead?.id ?? null }),
        version: draft.version,
      });
      draft.clear();
      setTried(false);
      return true;
    } catch {
      return false;
    }
  };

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
                    disabled={update.isPending}
                  />
                </SettingsField>
                <SettingsField label={t("lead")} htmlFor={`${id}-lead`}>
                  <UserPickerField
                    id={`${id}-lead`}
                    value={values.lead}
                    placeholder={t("noLead")}
                    onChange={(lead) => change({ lead })}
                    disabled={update.isPending}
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
          <TeamMembers teamId={team.id} canEdit={canPlace} />
          {canEdit && (
            <SettingsSaveRow
              dirty={draft.dirty}
              saving={update.isPending}
              error={draft.dirty && update.error ? messageForError(update.error) : null}
              onSave={() => void save()}
            />
          )}
        </SettingsSheet>
      </SettingsPage>
      {adding && <AddTeamPeopleDialog team={team} onClose={() => setAdding(false)} />}
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={save}
        changedName={team.name}
      />
    </>
  );
};
