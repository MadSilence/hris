"use client";

import { messageForError } from "@/lib/errors/errorMessages";
import React from "react";
import { useTranslations } from "next-intl";
import { useRolePermissions } from "@/components/modules/settings/modules/roles/hooks/useRolePermissions";
import { AccessAction, RESOURCE_DEFINITIONS, RESOURCE_GROUPS, ResourceCode } from "@/models/access";
import {
  ACCESS_ACTION_LABEL_KEYS,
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
import RolePermissionsView from "./RolePermissionsView";
import { RolePermissionsSummaryModal } from "./RolePermissionsSummaryModal";
import { ScopeFilterModal } from "./ScopeFilterModal";
import { RoleGrantsShell, useRoleGrantsGate } from "../shared/RoleGrantsShell";

const ALL_GROUPS = RESOURCE_GROUPS.map((group) => group.id);

export default function RolePermissionsContainer({ roleId }: { roleId: string }) {
  const tAccess = useTranslations("access");
  const t = useTranslations("settings");
  const { data, isLoading, error, save, saving, saveError } = useRolePermissions(roleId);
  const { canEdit, isSystemRole, readOnly } = useRoleGrantsGate(roleId);

  const [draft, setDraft] = React.useState<RolePermissionsDraft>({});
  const [scopeFilters, setScopeFilters] = React.useState<RoleScopeFilters>({});
  // Which cell's custom filter is being edited, if any.
  const [editingCell, setEditingCell] =
    React.useState<{ resource: ResourceCode; action: AccessAction } | null>(null);
  const [reviewOpen, setReviewOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [openGroups, setOpenGroups] = React.useState<string[]>(ALL_GROUPS);
  const allExpanded = openGroups.length > 0;

  const serverDraft = React.useMemo(() => draftFromPermissions(data?.permissions ?? []), [data]);
  const serverFilters = React.useMemo(() => scopeFiltersFromPermissions(data?.permissions ?? []), [data]);

  React.useEffect(() => {
    setDraft(serverDraft);
    setScopeFilters(serverFilters);
  }, [serverDraft, serverFilters]);

  const isDirty = React.useMemo(
    () => JSON.stringify(buildRolePermissionsPayload(draft, scopeFilters))
      !== JSON.stringify(buildRolePermissionsPayload(serverDraft, serverFilters)),
    [draft, scopeFilters, serverDraft, serverFilters],
  );
  const changes = React.useMemo(
    () => diffRolePermissions(serverDraft, draft, serverFilters, scopeFilters),
    [serverDraft, draft, serverFilters, scopeFilters],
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


  return (
    <RoleGrantsShell
      title={t("roles.permissions.title")}
      subtitle={t("roles.permissions.subtitle")}
      searchIn="permissions"
      query={query}
      onQueryChange={setQuery}
      allExpanded={allExpanded}
      onToggleAll={() => setOpenGroups(allExpanded ? [] : ALL_GROUPS)}
      dirty={!readOnly && isDirty}
      saving={saving}
      onReset={() => {
        setDraft(serverDraft);
        setScopeFilters(serverFilters);
      }}
      onReview={() => setReviewOpen(true)}
      isLoading={isLoading}
      error={error}
      loadFailedTitle={t("roles.permissions.loadFailed")}
      dialogs={
        <>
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
        </>
      }
    >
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
    </RoleGrantsShell>
  );
}

/** "People profiles · View", not the codes "PEOPLE.PROFILE · VIEW". */
function grantLabel(
  tAccess: ReturnType<typeof useTranslations<"access">>,
  t: ReturnType<typeof useTranslations<"settings">>,
  resource: ResourceCode,
  action: AccessAction,
): string {
  const definition = RESOURCE_DEFINITIONS[resource];
  const label = definition ? tAccess(`resources.${definition.messageKey}.label`) : resource;
  return t("roles.permissions.grantLabel", { resource: label, action: t(ACCESS_ACTION_LABEL_KEYS[action]) });
}
