"use client";

import { FC, Fragment, FormEvent, useEffect, useMemo, useState } from "react";
import { setNestedObjectValues, useFormik } from "formik";
import * as yup from "yup";
import { useTranslations } from "next-intl";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Badge } from "@/components/desact/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/desact/tooltip";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { DialogCancel, DialogFooter } from "@/components/desact/dialog";

import { Role } from "@/models/role/Role";
import { UsersSearchItemDTO } from "@/models/user/fields";
import { useAccess } from "@/components/auth/useAccess";
import { isSystemOwner } from "@/models/access";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { useRoleAccessPreview } from "@/components/modules/settings/modules/roles/hooks/useRoleAccessPreview";
import { ResolvedAccessPanel } from "./ResolvedAccessPanel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { displayName } from "@/models/user/personName";

export type AssignRolesFormValues = {
  roleIds: string[];
};

type AssignRolesTab = "roles" | "permissions" | "fields";

/**
 * Only the identity bits the form actually renders. Narrower than `UsersSearchItemDTO` so the
 * person profile — which carries a `User`, not a search row — can open the same dialog.
 */
export type AssignRolesTarget = Pick<
  UsersSearchItemDTO,
  "id" | "firstName" | "lastName" | "email" | "status" | "avatarUrl" | "roles"
>;

export interface AssignRolesFormProps {
  isLoading?: boolean;
  user: AssignRolesTarget | null;
  allRoles: Role[];
  onCancelAction: () => void;
  onDirtyChangeAction?: (isDirty: boolean) => void;
  onSubmitAction: (values: AssignRolesFormValues) => void | Promise<void>;
}

const schema = yup.object({
  roleIds: yup.array().of(yup.string().required()).required(),
});

function setKey(ids: string[]) {
  return [...new Set(ids)].sort().join("|");
}

function getInitials(
  firstName?: string | null,
  lastName?: string | null,
  email?: string | null,
) {
  const first = (firstName ?? "").trim();
  const last = (lastName ?? "").trim();
  const initials = `${first ? first[0] : ""}${last ? last[0] : ""}`;

  if (initials) return initials.toUpperCase();

  const normalizedEmail = (email ?? "").trim();

  return (normalizedEmail[0] ?? "—").toUpperCase();
}

function getInitialRoleIds(user: AssignRolesTarget | null) {
  if (!user) return [];

  return (user.roles ?? []).map((role) => role.id);
}

export const AssignRolesForm: FC<AssignRolesFormProps> = ({
  isLoading = false,
  user,
  allRoles,
  onCancelAction,
  onDirtyChangeAction,
  onSubmitAction,
}) => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const { access } = useAccess();
  const iAmOwner = isSystemOwner(access);
  const [tab, setTab] = useState<AssignRolesTab>("roles");

  const initialRoleIds = useMemo(() => getInitialRoleIds(user), [user]);

  const formik = useFormik<AssignRolesFormValues>({
    initialValues: {
      roleIds: initialRoleIds,
    },
    enableReinitialize: true,
    validationSchema: schema,
    validateOnBlur: false,
    validateOnChange: false,
    onSubmit: onSubmitAction,
  });

  const hasChanges = useMemo(
    () => setKey(formik.values.roleIds) !== setKey(initialRoleIds),
    [formik.values.roleIds, initialRoleIds],
  );

  // The default role is always granted but is not a checkbox the admin ticks, so it has to be
  // added explicitly or the preview would understate what the person ends up with.
  const effectiveRoleIds = useMemo(() => {
    const defaults = allRoles.filter((role) => role.isDefault).map((role) => role.id);
    return [...new Set([...formik.values.roleIds, ...defaults])];
  }, [formik.values.roleIds, allRoles]);

  const preview = useRoleAccessPreview(effectiveRoleIds, tab !== "roles");

  /**
   * Archived roles are never offered, but one the person already holds has to stay visible —
   * otherwise the list quietly claims they have fewer roles than they do, and there is no way to
   * take the archived one off them.
   */
  const visibleRoles = useMemo(
    () => allRoles.filter((role) => !role.archived || initialRoleIds.includes(role.id)),
    [allRoles, initialRoleIds],
  );

  useEffect(() => {
    onDirtyChangeAction?.(hasChanges);
  }, [hasChanges, onDirtyChangeAction]);

  const toggleRole = (roleId: string) => {
    const checked = formik.values.roleIds.includes(roleId);

    void formik.setFieldValue(
      "roleIds",
      checked
        ? formik.values.roleIds.filter((id) => id !== roleId)
        : [...formik.values.roleIds, roleId],
    );
  };

  const handleReset = () => {
    void formik.setFieldValue("roleIds", initialRoleIds);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isLoading || !user) return;
    // The same roles: nothing to apply, and the form closes as if it had.
    if (!hasChanges) {
      onCancelAction();
      return;
    }

    const errors = await formik.validateForm();

    await formik.setTouched(setNestedObjectValues(errors, true), true);

    if (Object.keys(errors).length > 0) return;

    await formik.submitForm();
  };

  const fullName =
    displayName(user ?? {}) ||
    user?.email ||
    t("roles.assign.fallbackUser");

  const initials = getInitials(user?.firstName, user?.lastName, user?.email);

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-8 mt-4 flex items-center gap-4">
        <Avatar className="h-16 w-16 shrink-0">
          {user?.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={fullName} /> : null}
          <AvatarFallback name={fullName}>
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <h3 className="truncate font-semibold">{fullName}</h3>

          {user?.email && (
            <p className="truncate text-body text-tertiary">
              {user.email}
            </p>
          )}

          {user?.status && (
            <Badge variant="neutral" className="mt-1">
              {user.status}
            </Badge>
          )}
        </div>
      </div>

      {/* The three tabs answer the two questions an admin has here: which roles, and what those
          roles actually add up to. The preview follows the *selection*, not what is saved. */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as AssignRolesTab)}>
        <TabsList>
          <TabsTrigger value="roles">{t("roles.assign.tabRoles")}</TabsTrigger>
          <TabsTrigger value="permissions">{t("roles.assign.tabPermissions")}</TabsTrigger>
          <TabsTrigger value="fields">{t("roles.assign.tabFields")}</TabsTrigger>
        </TabsList>

        <TabsContent value="permissions" className="mt-4 max-h-[320px] overflow-y-auto">
          <ResolvedAccessPanel
            isLoading={preview.isLoading}
            systemOwner={preview.data?.systemOwner ?? false}
            rows={preview.data?.permissions}
            emptyText={t("roles.assign.noModuleAccess")}
          />
        </TabsContent>

        <TabsContent value="fields" className="mt-4 max-h-[320px] overflow-y-auto">
          <ResolvedAccessPanel
            isLoading={preview.isLoading}
            systemOwner={preview.data?.systemOwner ?? false}
            rows={preview.data?.fields}
            emptyText={t("roles.assign.noFieldAccess")}
          />
        </TabsContent>

        <TabsContent value="roles" className="mt-4">
      <TooltipProvider delayDuration={200}>
        <div className="space-y-2">
          {visibleRoles.length === 0 ? (
            <div className="text-body text-tertiary">{t("roles.assign.noRoles")}</div>
          ) : (
            visibleRoles.map((role) => {
              const checked = formik.values.roleIds.includes(role.id);
              // Default is always on; System Owner can only be granted or revoked by an owner (an Admin
              // assigns every other role). An archived role can be taken away but never put back, so
              // the box locks again once it is clear. Manager follows the reporting line, so it shows
              // whether the person holds it and nobody ticks it.
              const locked =
                role.isDefault
                || role.isManager
                || (role.systemOwner && !iAmOwner)
                || (role.archived && !checked);
              const lockMsg = role.isDefault
                ? t("roles.assign.lockDefault")
                : role.isManager
                  ? t("roles.assign.lockManager")
                : role.systemOwner && !iAmOwner
                  ? t("roles.assign.lockOwner")
                  : role.archived
                    ? t("roles.assign.lockArchived")
                    : null;

              const rowClass = `flex items-center gap-3 rounded-control px-2 py-2 ${
                locked ? "cursor-default" : "cursor-pointer hover:bg-subtle"
              }`;
              const row = (
                <label
                  className={rowClass}
 >
                  <Checkbox
                    checked={role.isDefault ? true : checked}
                    onCheckedChange={() => {
                      if (!locked) toggleRole(role.id);
                    }}
                    disabled={isLoading || locked}
                  />

                  <div className="flex min-w-0 items-center gap-2">
                    <div className="truncate text-body font-medium">{role.name}</div>

                    {role.systemOwner && (
                      <Badge variant="neutral" className="shrink-0">{t("roles.table.system")}</Badge>
                    )}

                    {role.isDefault && (
                      <Badge variant="neutral" className="shrink-0">{t("roles.table.default")}</Badge>
                    )}

                    {(role.isAdmin || role.isManager) && (
                      <Badge variant="neutral" className="shrink-0">{t("roles.table.mandatory")}</Badge>
                    )}

                    {role.archived && (
                      <StatusBadge status="archived" className="shrink-0" />
                    )}
                  </div>
                </label>
              );

              return (
                <Fragment key={role.id}>
                  {lockMsg ? (
                    <Tooltip>
                      <TooltipTrigger asChild>{row}</TooltipTrigger>
                      <TooltipContent>{lockMsg}</TooltipContent>
                    </Tooltip>
                  ) : (
                    row
                  )}
                </Fragment>
              );
            })
          )}
        </div>
      </TooltipProvider>
        </TabsContent>
      </Tabs>

      <DialogFooter className="mt-8">
        {hasChanges ? (
          <Button
            type="button"
            variant="secondary"
            disabled={isLoading}
            onClick={handleReset}
 >
            {tCommon("actions.reset")}
          </Button>
        ) : (
          <DialogCancel
            type="button"
            variant="secondary"
            disabled={isLoading}
            onClick={onCancelAction}
 >
            {tCommon("actions.cancel")}
          </DialogCancel>
        )}

        <Button
          type="submit"
          disabled={isLoading}
 >
          {tCommon("actions.apply")}
        </Button>
      </DialogFooter>
    </form>
  );
};
