"use client";

import { messageForError } from "@/lib/errors/errorMessages";
import { ErrorState } from "@/components/feedback/ErrorState";
import React from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader } from "@/components/desact/card";
import { Skeleton } from "@/components/desact/skeleton";
import { Button } from "@/components/desact/button";
import { UnfoldLessIcon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useRolePermissions } from "@/components/modules/settings/modules/roles/hooks/useRolePermissions";
import { useRoles } from "@/components/modules/settings/modules/roles/hooks/useRoles";
import { useCanAccess } from "@/components/auth/useAccess";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { AccessAction, RESOURCE_GROUPS, ResourceCode } from "@/models/access";
import {
  buildRolePermissionsBody,
  buildRolePermissionsPayload,
  choiceToScopes,
  diffRolePermissions,
  draftFromPermissions,
  RolePermissionsDraft,
  RoleScopeFilters,
  ScopeChoice,
  scopeFiltersFromPermissions,
  scopesToChoice,
} from "@/components/modules/settings/modules/roles/utils/rolePermissionsPayload";
import { ACCESS_ACTION_LABEL_KEYS } from "@/components/modules/settings/modules/roles/utils/rolePermissionsPayload";
import RolePermissionsView from "./RolePermissionsView";
import { RolePermissionsSummaryModal } from "./RolePermissionsSummaryModal";
import { ScopeFilterModal } from "./ScopeFilterModal";
import { SearchBox } from "@/components/ui/SearchBox";

function PermissionsSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full"/>
      ))}
    </div>
  );
}

export default function RolePermissionsContainer({ roleId }: { roleId: string }) {
  const tAccess = useTranslations("access");
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const { data, isLoading, error, save, saving, saveError } = useRolePermissions(roleId);
  const { data: roles, isLoading: rolesLoading } = useRoles();

  const canEdit = useCanAccess("ROLES.ROLE", "EDIT");
  const isSystemRole = (roles ?? []).find((role) => role.id === roleId)?.systemOwner ?? false;
  // Read-only on a system role (the backend refuses with 422 SYSTEM_ROLE_NOT_EDITABLE, and a system owner is
  // allowed everything anyway) and while roles load: until then `isSystemRole` is false, not "unknown", and
  // anything toggled in that window would be refused on save.
  const readOnly = !canEdit || isSystemRole || rolesLoading;

  const [draft, setDraft] = React.useState<RolePermissionsDraft>({});
  const [scopeFilters, setScopeFilters] = React.useState<RoleScopeFilters>({});
  // Which cell's custom filter is being edited, if any.
  const [editingCell, setEditingCell] =
    React.useState<{ resource: ResourceCode; action: AccessAction } | null>(null);
  const [reviewOpen, setReviewOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [openGroups, setOpenGroups] = React.useState<string[]>(
    RESOURCE_GROUPS.map((group) => group.id),
  );

  const allExpanded = openGroups.length > 0;
  const toggleAllGroups = () =>
    setOpenGroups(allExpanded ? [] : RESOURCE_GROUPS.map((group) => group.id));

  const serverDraft = React.useMemo(
    () => draftFromPermissions(data?.permissions ?? []),
    [data],
  );

  const serverFilters = React.useMemo(
    () => scopeFiltersFromPermissions(data?.permissions ?? []),
    [data],
  );

  React.useEffect(() => {
    setDraft(serverDraft);
    setScopeFilters(serverFilters);
  }, [serverDraft, serverFilters]);

  const payload = React.useMemo(
    () => buildRolePermissionsPayload(draft, scopeFilters),
    [draft, scopeFilters],
  );
  const serverPayload = React.useMemo(
    () => buildRolePermissionsPayload(serverDraft, serverFilters),
    [serverDraft, serverFilters],
  );
  const isDirty = JSON.stringify(payload) !== JSON.stringify(serverPayload);

  const changes = React.useMemo(
    () => diffRolePermissions(serverDraft, draft),
    [serverDraft, draft],
  );

  const handleChange = (resource: ResourceCode, action: AccessAction, choice: ScopeChoice) => {
    setDraft((current) => {
      const resourceDraft = { ...(current[resource] ?? {}) };
      const scopes = choiceToScopes(choice);

      resourceDraft[action] = scopes;

      // Actions are not hierarchical on the backend, so granting EDIT/MANAGE without VIEW
      // produces a role that cannot open a single page. Grant VIEW alongside by default;
      // it stays editable, and the row warns if it is taken away deliberately.
      const grantsHigherAccess = action !== "VIEW" && scopes.length > 0;
      const hasNoViewYet = scopesToChoice(resourceDraft.VIEW) === "NONE";

      if (grantsHigherAccess && hasNoViewYet) {
        resourceDraft.VIEW = scopes;
      }

      return { ...current, [resource]: resourceDraft };
    });
  };

  const handleSave = async () => {
    try {
      // Carries the version the grants were loaded with: a colleague's save in between is refused
      // (E00409) and the review stays open with the draft intact, instead of being overwritten.
      await save(buildRolePermissionsBody(draft, scopeFilters, data?.version));
      setReviewOpen(false);
    } catch {
      // Surfaced inside the modal via saveError.
    }
  };

  const showFooter = !readOnly && isDirty;
  const leaveGuard = useUnsavedChangesGuard(!readOnly && isDirty);

  return (
    <Card className="border-0 gap-3 px-0 pt-2">
      <CardHeader className="px-0 py-0">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-section-title">{t("roles.permissions.title")}</h2>
            <p className="text-body text-tertiary">
              {t("roles.permissions.subtitle")}
            </p>
          </div>

          <div className="flex flex-none flex-wrap items-center gap-2">
            <SearchBox searchIn="permissions" value={query} onChange={setQuery}/>

            <Button type="button" variant="ghost" size="sm" className="gap-1.5 text-secondary" onClick={toggleAllGroups}>
              {allExpanded ? <Icon icon={UnfoldLessIcon} size="sm" /> : <Icon icon={UnfoldMoreIcon} size="sm" />}
              {allExpanded ? t("roles.review.collapseAll") : t("roles.review.expandAll")}
            </Button>

            {showFooter && (
              <>
                <Button type="button" variant="secondary" onClick={() => setDraft(serverDraft)} disabled={saving}>
                  {tCommon("actions.reset")}
                </Button>
                <Button type="button" onClick={() => setReviewOpen(true)} disabled={saving}>
                  {t("roles.review.reviewAndSave")}
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-0 pb-0 pt-0 max-h-[calc(100cqh-328px)] overflow-y-auto">
        {isLoading ? (
          <PermissionsSkeleton/>
        ) : error ? (
          <ErrorState error={error} title={t("roles.permissions.loadFailed")} compact/>
        ) : (
          <RolePermissionsView
            draft={draft}
            serverDraft={serverDraft}
            readOnly={readOnly}
            query={query}
            openGroups={openGroups}
            onOpenGroupsChange={setOpenGroups}
            readOnlyReason={
              isSystemRole
                ? t("roles.permissions.systemRole")
                : !canEdit
                  ? t("roles.permissions.noPermission")
                  : undefined
            }
            onChangeAction={handleChange}
            scopeFilters={scopeFilters}
            onEditFilters={(resource, action) => setEditingCell({ resource, action })}
          />
        )}
      </CardContent>

      {editingCell && (
        <ScopeFilterModal
          isOpen
          grantLabel={grantLabel(tAccess, t, editingCell.resource, editingCell.action)}
          value={scopeFilters[editingCell.resource]?.[editingCell.action]}
          onCancelAction={() => setEditingCell(null)}
          onConfirmAction={(segment) => {
            setScopeFilters((current) => ({
              ...current,
              [editingCell.resource]: {
                ...(current[editingCell.resource] ?? {}),
                [editingCell.action]: segment,
              },
            }));
            setEditingCell(null);
          }}
        />
      )}

      <RolePermissionsSummaryModal
        isOpen={reviewOpen}
        isSaving={saving}
        errorMessage={saveError ? messageForError(saveError) : undefined}
        changes={changes}
        onCancelAction={() => setReviewOpen(false)}
        onConfirmAction={handleSave}
      />

      <ConfirmCancelModal
        isOpen={leaveGuard.pendingHref !== null}
        onCancelAction={leaveGuard.stay}
        onConfirmAction={leaveGuard.leave}
        // Save goes through the review, as the page's own Save does: an access change is read before it is sent.
        onSaveAction={() => setReviewOpen(true)}
      />
    </Card>
  );
}

/** "People profiles · View", not the codes "PEOPLE.PROFILE · VIEW". */
function grantLabel(
  tAccess: ReturnType<typeof useTranslations<"access">>,
  t: ReturnType<typeof useTranslations<"settings">>,
  resource: ResourceCode,
  action: AccessAction,
): string {
  const definition = RESOURCE_GROUPS.flatMap((g) => g.resources).find((r) => r.code === resource);
  const label = definition ? tAccess(`resources.${definition.messageKey}.label`) : resource;
  return t("roles.permissions.grantLabel", { resource: label, action: t(ACCESS_ACTION_LABEL_KEYS[action]) });
}
