"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Archive02Icon, Copy01Icon, Delete02Icon, PencilEdit02Icon, Shield02Icon, UserAccountIcon, UserMultipleIcon,
} from "@hugeicons/core-free-icons";
import { AssignPeopleModal } from "@/components/audience/assignment/AssignPeopleModal";
import { useCanAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ArchivedPill, UnarchiveButton } from "@/components/modules/settings/shared/ArchivedItems";
import { SavedElsewhere, SettingsLoadError, SettingsNotFound, SettingsPage, SettingsTabs } from "@/components/modules/settings/shared/SettingsSheet";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { FloatingSaveBar } from "@/components/ui/FloatingSaveBar";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { messageForError } from "@/lib/errors/errorMessages";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { showSuccess } from "@/lib/errors/errorToast";
import type { Role } from "@/models/role/Role";
import { mandatoryKind } from "@/models/role/roleTraits";
import { FieldsGrid } from "../fields/FieldsGrid";
import { AccessGrid } from "../grid/AccessGrid";
import { LedTeams } from "../grid/useGridWords";
import { GridSkeleton } from "../grid/GridSkeleton";
import { ReviewDialog } from "../grid/ReviewDialog";
import { useRoles } from "../hooks/useRoles";
import { rolesQueryKeys } from "../utils/rolesQueryKeys";
import { AddRolePeopleDialog } from "./AddRolePeopleDialog";
import { RoleActionDialog, type RoleDialog } from "./RoleActionDialog";
import { RolePeople } from "./RolePeople";
import { useRoleAccessGrid, useRoleFieldsGrid } from "./useRoleGrid";
import { useRoleRights } from "./useRoleRights";

export const ROLES_HREF = "/settings/people/roles";
export const roleHref = (id: string, tab?: Tab) => `${ROLES_HREF}/${id}${tab && tab !== "permissions" ? `?tab=${tab}` : ""}`;

/** The names a notification's link carries. */
const TABS = ["permissions", "field-access", "people"] as const;
type Tab = (typeof TABS)[number];

export default function RolePageContainer({ roleId }: { roleId: string }) {
  const t = useTranslations("roles");
  const roles = useRoles();
  if (roles.isError) return <SettingsLoadError error={roles.error} onRetry={() => void roles.refetch()} />;
  const steps = [{ label: t("title"), href: ROLES_HREF }];
  if (!roles.data) {
    return <SettingsPage title="" steps={steps}><GridSkeleton columns={6} className="max-w-[1120px]" /></SettingsPage>;
  }
  const role = roles.data.find((one) => one.id === roleId);
  if (!role) {
    return <SettingsNotFound scene="policies" title={t("notFound")} steps={steps} openLabel={t("openAll")} />;
  }
  return <RolePage key={role.id} role={role} roles={roles.data} steps={steps} />;
}

const RolePage: React.FC<{ role: Role; roles: Role[]; steps: { label: string; href: string }[] }> = ({ role, roles, steps }) => {
  const t = useTranslations("roles");
  const router = useRouter();
  const asked = useSearchParams()?.get("tab");
  const tab: Tab = TABS.find((one) => one === asked) ?? "permissions";
  const rights = useRoleRights();
  const everyone = roles.find((one) => one.isDefault);
  const access = useRoleAccessGrid(role, everyone);
  const { grid: fields, sections } = useRoleFieldsGrid(role, everyone);
  const guard = useUnsavedChangesGuard(access.dirty || fields.dirty);
  const [reviewing, setReviewing] = React.useState<"access" | "fields" | null>(null);
  const [dialog, setDialog] = React.useState<{ kind: RoleDialog; role: Role } | null>(null);
  const [adding, setAdding] = React.useState<"people" | "rule" | null>(null);

  const canChange = rights.mayChange(role);
  const canManage = useCanAccess("ROLES.ROLE", "MANAGE");
  const about = mandatoryKind(role) === null ? role.description?.trim() : undefined;
  const note = role.archived ? t("locked.archived") : role.locked && rights.mayAdd ? t(`locked.${role.locked}`) : undefined;
  const current = tab === "permissions" ? access : tab === "field-access" ? fields : null;
  const review = reviewing === "access" ? access : reviewing === "fields" ? fields : null;
  const lines = review?.lines() ?? [];

  const save = async () => {
    if (!review) return;
    try {
      await review.save();
      setReviewing(null);
      showSuccess(t("review.saved"));
    } catch (refusal) {
      // Said inside the review, which stays open with the draft; a colleague's save is said above the grid, where the
      // review can be read again.
      if (isSavedElsewhere(refusal)) setReviewing(null);
    }
  };

  return (
    <>
      <SettingsPage
        title={role.name}
        steps={steps}
        under={(about || role.archived) && (
          <>
            {about && <p className="max-w-[720px] break-words">{about}</p>}
            {role.archived && <ArchivedPill item={role} />}
          </>
        )}
        action={
          <>
            <MoreActions role={role} onPick={(kind) => setDialog({ kind, role })} />
            {role.archived && canManage && canChange && <UnarchiveButton onClick={() => setDialog({ kind: "restore", role })} />}
            {rights.mayGive(role) && (
              <Button type="button" onClick={() => setAdding("people")}>{t("add.button")}</Button>
            )}
          </>
        }
        tabs={
          <SettingsTabs
            label={role.name}
            current={tab}
            tabs={[
              { id: "permissions", label: t("tabs.access"), href: roleHref(role.id), icon: Shield02Icon },
              { id: "field-access", label: t("tabs.fields"), href: roleHref(role.id, "field-access"), icon: UserAccountIcon },
              { id: "people", label: t("tabs.people"), href: roleHref(role.id, "people"), icon: UserMultipleIcon, count: role.userCount },
            ]}
          />
        }
      >
        {current?.savedElsewhere && <SavedElsewhere className={tab === "permissions" ? "max-w-[1120px]" : "max-w-[800px]"} />}
        {tab === "people" ? (
          <RolePeople role={role} />
        ) : current?.error ? (
          <ErrorState error={current.error} onRetry={current.retry} />
        ) : !current?.ready ? (
          <GridSkeleton columns={tab === "permissions" ? 6 : 3} className={tab === "permissions" ? "max-w-[1120px]" : "max-w-[800px]"} />
        ) : tab === "permissions" ? (
          <LedTeams.Provider value={role.isTeamLead}>
            <AccessGrid
              role={role.name}
              admin={role.isAdmin}
              draft={access.draft}
              saved={access.saved}
              base={access.base}
              readOnly={!canChange}
              note={note}
              onChange={access.change}
            />
          </LedTeams.Provider>
        ) : (
          <FieldsGrid role={role.name} grid={fields} sections={sections} readOnly={!canChange} note={note} />
        )}
        {current?.dirty && (
          <FloatingSaveBar
            label={role.name}
            changeCount={current.changes}
            isSaving={current.saving}
            onCancel={current.drop}
            onSave={() => setReviewing(tab === "permissions" ? "access" : "fields")}
          />
        )}
      </SettingsPage>
      {review && (
        <ReviewDialog
          title={t("review.title", { role: role.name })}
          parts={[{ id: role.id, people: role.userCount, lines }]}
          saving={review.saving}
          error={review.saveError ? messageForError(review.saveError) : null}
          onKeep={() => setReviewing(null)}
          onSave={() => void save()}
        />
      )}
      {dialog && (
        <RoleActionDialog
          kind={dialog.kind}
          role={dialog.role}
          allRoles={roles}
          onClose={() => setDialog(null)}
          onDuplicated={(id) => router.push(roleHref(id))}
          onDeleted={() => router.push(ROLES_HREF)}
        />
      )}
      {adding === "people" && <AddRolePeopleDialog role={role} onClose={() => setAdding(null)} onByRule={() => setAdding("rule")} />}
      {/* A rule that keeps giving the role, or a whole filter of people at once. */}
      <AssignPeopleModal
        isOpen={adding === "rule"}
        onCloseAction={() => setAdding(null)}
        basePath="/roles"
        assignableId={role.id}
        assignableName={role.name}
        kind="role"
        semantics="add"
        temporal
        invalidateKeys={[rolesQueryKeys.roles()]}
      />
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        // Leaving saves through the review too: a change to access is read before it is sent.
        onSaveAction={() => setReviewing(access.dirty ? "access" : "fields")}
        changes={access.changes + fields.changes}
      />
    </>
  );
};

/** What is done to a role rarely. A role every company has, or one the reader may not change, can only be copied. */
const MoreActions: React.FC<{ role: Role; onPick: (kind: RoleDialog) => void }> = ({ role, onPick }) => {
  const t = useTranslations("roles.menu");
  const tSettings = useTranslations("settings");
  const tCommon = useTranslations("common");
  const canManage = useCanAccess("ROLES.ROLE", "MANAGE");
  const { mayAdd, mayChange } = useRoleRights();
  const own = mandatoryKind(role) === null && mayChange(role);
  if (!mayAdd && !own) return null;
  // A menu of one action is that action.
  if (!own) {
    return (
      <Button type="button" variant="secondary" onClick={() => onPick("duplicate")}>
        <Icon icon={Copy01Icon} size="sm" />
        {tCommon("actions.duplicate")}
      </Button>
    );
  }
  return (
    <RowActionsMenu label={tSettings("roles.table.rowActions")} trigger="secondary">
      <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" />} onClick={() => onPick("rename")}>{t("edit")}</RowAction>
      {mayAdd && <RowAction icon={<Icon icon={Copy01Icon} size="sm" />} onClick={() => onPick("duplicate")}>{tCommon("actions.duplicate")}</RowAction>}
      {canManage && !role.archived && (
        <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={() => onPick("archive")}>{t("archive")}</RowAction>
      )}
      {canManage && (
        <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => onPick("delete")}>{t("delete")}</RowActionDestructive>
      )}
    </RowActionsMenu>
  );
};
