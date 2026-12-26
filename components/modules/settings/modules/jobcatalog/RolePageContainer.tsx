"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Briefcase01Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { NotFoundError } from "@/components/clients/exceptions";
import { Input } from "@/components/desact/input";
import { EmptyState } from "@/components/feedback/EmptyState";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { usePlaceDraft } from "@/components/modules/settings/modules/places";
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
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { messageForError } from "@/lib/errors/errorMessages";
import { canAccess } from "@/models/access";
import type { JobFamily, JobLevel, JobRole } from "@/models/job";
import { AddRolePeople } from "./AddRolePeople";
import { JOB_CATALOG_HREF } from "./catalogRows";
import { useJobFamilies, useJobLevelLadder, useJobRole, useSaveJobRole } from "./hooks/useJobCatalog";
import { RoleActions } from "./RoleActions";
import { RoleLevels } from "./RoleLevels";

const valuesOf = (role: JobRole) => ({
  name: role.name,
  familyId: role.familyId,
  // Sorted, so opening and closing the same level is no change. An archived level of a live role is not open.
  levelIds: role.positions
    .flatMap((position) => (position.levelId && (role.archived || !position.archived) ? [position.levelId] : []))
    .sort(),
});
const versionsOf = (role: JobRole): Record<string, number> =>
  Object.fromEntries(role.positions.map((position) => [position.id, position.version]));

/** One role: its name, its family and the levels it is open at. */
export default function RolePageContainer({ roleId }: { roleId: string }) {
  const t = useTranslations("structure.jobCatalog");
  const tPlaces = useTranslations("structure.places");
  const { access } = useAccess();
  const seesLevels = canAccess({ access, resource: "JOBS.LEVEL", action: "VIEW" });
  const role = useJobRole(roleId);
  const families = useJobFamilies();
  const ladder = useJobLevelLadder(seesLevels);
  const steps = [{ label: t("page.title"), href: JOB_CATALOG_HREF }];

  if (role.error instanceof NotFoundError) {
    return (
      <SettingsPage title={t("page.notFound")} steps={steps}>
        <EmptyState scene="team-and-org" title={t("page.notFound")} description={tPlaces("notFoundText")} />
      </SettingsPage>
    );
  }
  const failed = [role, families, ladder].find((one) => one.isError && one.data === undefined);
  if (failed) {
    return (
      <SettingsLoadError
        error={failed.error}
        onRetry={() => [role, families, ladder].forEach((one) => one.isError && void one.refetch())}
      />
    );
  }
  if (!role.data || !families.data || (seesLevels && !ladder.data)) {
    return <SettingsPage title="" steps={steps}><SettingsSheetSkeleton sections={[2, 3]} /></SettingsPage>;
  }
  const levels: JobLevel[] = ladder.data?.levels ?? role.data.positions.flatMap((position) =>
    position.levelId ? [{ id: position.levelId, name: position.levelName ?? "" }] : []);
  return <RolePage pageId={roleId} role={role.data} families={families.data} ladder={levels} steps={steps} />;
}

const RolePage: React.FC<{
  /** The id in the address: any of the role's positions. */
  pageId: string;
  role: JobRole;
  families: JobFamily[];
  ladder: JobLevel[];
  steps: { label: string; href: string }[];
}> = ({ pageId, role, families, ladder, steps }) => {
  const t = useTranslations("structure.jobCatalog.role");
  const tPlaces = useTranslations("structure.places");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const id = React.useId();
  const router = useRouter();
  const { access } = useAccess();
  const save = useSaveJobRole();
  const canEdit = canAccess({ access, resource: "JOBS.TITLE", action: "EDIT" }) && !role.archived;
  const seesPeople = canAccess({ access, resource: "PEOPLE.PROFILE", action: "VIEW" });
  const draft = usePlaceDraft(valuesOf(role), versionsOf(role));
  const { values, change } = draft;
  const guard = useUnsavedChangesGuard(draft.dirty);
  const [tried, setTried] = React.useState(false);
  const nameError = tried && !values.name.trim() ? tShared("nameRequired") : null;
  const familyError = tried && !values.familyId ? t("familyRequired") : null;

  const submit = async (): Promise<boolean> => {
    setTried(true);
    if (!values.name.trim() || !values.familyId) return false;
    if (!draft.dirty) return true;
    try {
      const saved = await save.mutateAsync({
        id: role.id,
        name: values.name.trim(),
        familyId: values.familyId,
        levelIds: values.levelIds,
        versions: draft.version ?? {},
      });
      draft.clear();
      setTried(false);
      // The position in the address may have been folded into another.
      if (!saved.positions.some((position) => position.id === pageId)) router.replace(`${JOB_CATALOG_HREF}/${saved.id}`);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <>
      <SettingsPage
        title={role.name}
        steps={steps}
        under={role.archived && <ArchivedPill item={role} />}
        action={
          <>
            <RoleActions role={role} />
            {canEdit && seesPeople && <AddRolePeople role={role} />}
          </>
        }
      >
        <SettingsSheet>
          <SettingsSection icon={Briefcase01Icon} title={tPlaces("general")}>
            {canEdit ? (
              <>
                <SettingsField label={tCommon("fields.name")} htmlFor={`${id}-name`} error={nameError}>
                  <Input
                    id={`${id}-name`}
                    value={values.name}
                    maxLength={255}
                    onChange={(event) => change({ name: event.target.value })}
                    aria-invalid={Boolean(nameError) || undefined}
                    disabled={save.isPending}
                  />
                </SettingsField>
                <SettingsField label={t("family")} htmlFor={`${id}-family`} error={familyError}>
                  <SearchableSelect
                    id={`${id}-family`}
                    options={families
                      .filter((family) => !family.archived || family.id === role.familyId)
                      .map((family) => ({ value: family.id, label: family.name }))}
                    value={values.familyId}
                    onChange={(familyId) => change({ familyId })}
                    findLabel={t("findFamily")}
                    clearable={false}
                    aria-invalid={Boolean(familyError) || undefined}
                    disabled={save.isPending}
                  />
                </SettingsField>
              </>
            ) : (
              <>
                <SettingsValue label={tCommon("fields.name")} value={role.name} />
                <SettingsValue label={t("family")} value={role.familyName} />
              </>
            )}
          </SettingsSection>
          <RoleLevels
            role={role}
            ladder={ladder}
            levelIds={values.levelIds}
            onChange={canEdit && !save.isPending ? (levelIds) => change({ levelIds: [...levelIds].sort() }) : undefined}
            seesPeople={seesPeople}
          />
          {canEdit && (
            <SettingsSaveRow
              dirty={draft.dirty}
              saving={save.isPending}
              error={draft.dirty && save.error ? messageForError(save.error) : null}
              onSave={() => void submit()}
            />
          )}
        </SettingsSheet>
      </SettingsPage>
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={submit}
        changedName={role.name}
      />
    </>
  );
};
