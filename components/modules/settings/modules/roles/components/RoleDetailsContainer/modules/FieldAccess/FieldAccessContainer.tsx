"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { messageForError } from "@/lib/errors/errorMessages";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields/useUserFields";
import { useAttributeGroups } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import { useRoleFieldAccess } from "@/components/modules/settings/modules/roles/hooks/useRoleFieldAccess";
import {
  buildFieldAccessBody,
  buildFieldAccessPayload,
  diffFieldAccess,
  draftFromRows,
  keptFromRows,
  EMPTY_CELL,
  enforceHierarchy,
  FieldAccessDraft,
  FieldActionLevel,
  FieldScope,
} from "@/components/modules/settings/modules/roles/utils/fieldAccessDraft";
import FieldAccessView, { buildFieldGroups } from "./FieldAccessView";
import { FieldAccessSummaryModal } from "./FieldAccessSummaryModal";
import { RoleGrantsShell, useRoleGrantsGate } from "../shared/RoleGrantsShell";

export default function FieldAccessContainer({ roleId }: { roleId: string }) {
  const t = useTranslations("settings");
  const { data: fields, isLoading: fieldsLoading, error: fieldsError } = useUserFields();
  const { data: attributeGroups, isLoading: groupsLoading } = useAttributeGroups();
  const { data, isLoading: accessLoading, error: accessError, save, saving, saveError } =
    useRoleFieldAccess(roleId);
  const { canEdit, isSystemRole, readOnly } = useRoleGrantsGate(roleId);

  const [draft, setDraft] = React.useState<FieldAccessDraft>({});
  const [query, setQuery] = React.useState("");
  const [reviewOpen, setReviewOpen] = React.useState(false);

  const groups = React.useMemo(
    () => buildFieldGroups(fields ?? [], attributeGroups),
    [fields, attributeGroups],
  );
  // Every group starts open; null until the reader folds one, so groups that load later open too.
  const [folded, setFolded] = React.useState<string[] | null>(null);
  const openGroups = folded ?? groups.map((group) => group.id);
  const allExpanded = openGroups.length > 0;

  const serverDraft = React.useMemo(() => draftFromRows(data?.fields), [data]);
  const kept = React.useMemo(() => keptFromRows(data?.fields), [data]);

  React.useEffect(() => {
    setDraft(serverDraft);
  }, [serverDraft]);

  const isDirty = React.useMemo(
    () => JSON.stringify(buildFieldAccessPayload(draft, fields, kept))
      !== JSON.stringify(buildFieldAccessPayload(serverDraft, fields, kept)),
    [draft, serverDraft, fields, kept],
  );
  const changes = React.useMemo(() => diffFieldAccess(serverDraft, draft, fields), [serverDraft, draft, fields]);

  const handleChange = (fieldId: string, scope: FieldScope, level: FieldActionLevel) => {
    setDraft((current) => ({
      ...current,
      [fieldId]: enforceHierarchy({ ...(current[fieldId] ?? EMPTY_CELL), [scope]: level }),
    }));
  };

  const handleSave = async () => {
    try {
      // Carries the version the matrix was loaded with — a stale one is refused (E00409).
      await save(buildFieldAccessBody(draft, fields, data?.version, kept));
      setReviewOpen(false);
    } catch {
      // Surfaced inside the modal via saveError.
    }
  };

  return (
    <RoleGrantsShell
      title={t("roles.fieldAccess.title")}
      subtitle={t("roles.fieldAccess.subtitle")}
      searchIn="fields"
      query={query}
      onQueryChange={setQuery}
      allExpanded={allExpanded}
      onToggleAll={() => setFolded(allExpanded ? [] : groups.map((group) => group.id))}
      dirty={!readOnly && isDirty}
      saving={saving}
      onReset={() => setDraft(serverDraft)}
      onReview={() => setReviewOpen(true)}
      // Wait for the attribute groups too: without them every custom field would briefly fall into the ungrouped bucket.
      isLoading={fieldsLoading || accessLoading || groupsLoading}
      error={fieldsError ?? accessError}
      loadFailedTitle={t("roles.fieldAccess.loadFailed")}
      dialogs={
        <FieldAccessSummaryModal
          isOpen={reviewOpen}
          isSaving={saving}
          errorMessage={saveError ? messageForError(saveError) : undefined}
          changes={changes}
          onCancelAction={() => setReviewOpen(false)}
          onConfirmAction={handleSave}
        />
      }
    >
      <FieldAccessView
        groups={groups}
        draft={draft}
        serverDraft={serverDraft}
        readOnly={readOnly}
        readOnlyReason={
          isSystemRole
            ? t("roles.fieldAccess.systemRole")
            : !canEdit
              ? t("roles.fieldAccess.noPermission")
              : undefined
        }
        query={query}
        openGroups={openGroups}
        onOpenGroupsChange={setFolded}
        onChangeAction={handleChange}
      />
    </RoleGrantsShell>
  );
}
