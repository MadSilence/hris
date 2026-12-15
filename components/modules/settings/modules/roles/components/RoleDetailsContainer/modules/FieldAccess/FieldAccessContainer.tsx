"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { messageForError } from "@/lib/errors/errorMessages";
import { Card, CardContent, CardHeader } from "@/components/desact/card";
import { Skeleton } from "@/components/desact/skeleton";
import { Button } from "@/components/desact/button";
import { UnfoldLessIcon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields/useUserFields";
import { useAttributeGroups } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import { useRoles } from "@/components/modules/settings/modules/roles/hooks/useRoles";
import { useRoleFieldAccess } from "@/components/modules/settings/modules/roles/hooks/useRoleFieldAccess";
import { useCanAccess } from "@/components/auth/useAccess";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import {
  buildFieldAccessBody,
  buildFieldAccessPayload,
  diffFieldAccess,
  draftFromRows,
  EMPTY_CELL,
  enforceHierarchy,
  FieldAccessDraft,
  FieldActionLevel,
  FieldScope,
} from "@/components/modules/settings/modules/roles/utils/fieldAccessDraft";
import FieldAccessView, { buildFieldGroups } from "./FieldAccessView";
import { FieldAccessSummaryModal } from "./FieldAccessSummaryModal";
import { SearchBox } from "@/components/ui/SearchBox";
import { FieldError } from "@/components/desact/field-error";

function FieldAccessSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full"/>
      ))}
    </div>
  );
}

export default function FieldAccessContainer({ roleId }: { roleId: string }) {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const { data: fields, isLoading: fieldsLoading, error: fieldsError } = useUserFields();
  const { data: attributeGroups, isLoading: groupsLoading } = useAttributeGroups();
  const { data, isLoading: accessLoading, error: accessError, save, saving, saveError } =
    useRoleFieldAccess(roleId);
  const { data: roles, isLoading: rolesLoading } = useRoles();

  const canEdit = useCanAccess("ROLES.ROLE", "EDIT");
  const isSystemRole = (roles ?? []).find((role) => role.id === roleId)?.systemOwner ?? false;
  // Read-only on a system role (the backend rejects it, RF00005) and while roles load: until then
  // `isSystemRole` defaults to false, which would make the panel briefly editable.
  const readOnly = !canEdit || isSystemRole || rolesLoading;

  const [draft, setDraft] = React.useState<FieldAccessDraft>({});
  const [query, setQuery] = React.useState("");
  const [reviewOpen, setReviewOpen] = React.useState(false);

  const groups = React.useMemo(
    () => buildFieldGroups(fields ?? [], attributeGroups),
    [fields, attributeGroups],
  );

  const [openGroups, setOpenGroups] = React.useState<string[]>([]);

  React.useEffect(() => {
    setOpenGroups(groups.map((group) => group.id));
  }, [groups]);

  const serverDraft = React.useMemo(() => draftFromRows(data?.fields), [data]);

  React.useEffect(() => {
    setDraft(serverDraft);
  }, [serverDraft]);

  const payload = React.useMemo(
    () => buildFieldAccessPayload(draft, fields),
    [draft, fields],
  );
  const serverPayload = React.useMemo(
    () => buildFieldAccessPayload(serverDraft, fields),
    [serverDraft, fields],
  );
  const isDirty = JSON.stringify(payload) !== JSON.stringify(serverPayload);

  const changes = React.useMemo(
    () => diffFieldAccess(serverDraft, draft, fields),
    [serverDraft, draft, fields],
  );

  // Wait for the attribute groups too: without them every custom field would briefly
  // fall into the ungrouped bucket.
  const isLoading = fieldsLoading || accessLoading || groupsLoading;
  const error = fieldsError ?? accessError;
  const allExpanded = openGroups.length > 0;
  const showActions = !readOnly && isDirty;
  const leaveGuard = useUnsavedChangesGuard(!readOnly && isDirty);

  const handleChange = (fieldId: string, scope: FieldScope, level: FieldActionLevel) => {
    setDraft((current) => ({
      ...current,
      [fieldId]: enforceHierarchy({ ...(current[fieldId] ?? EMPTY_CELL), [scope]: level }),
    }));
  };

  const handleSave = async () => {
    try {
      // Carries the version the matrix was loaded with — a stale one is refused (E00409).
      await save(buildFieldAccessBody(draft, fields, data?.version));
      setReviewOpen(false);
    } catch {
      // Surfaced inside the modal via saveError.
    }
  };

  return (
    <Card className="border-0 gap-3 px-0 pt-2">
      <CardHeader className="px-0 py-0">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-section-title">{t("roles.fieldAccess.title")}</h2>
            <p className="text-body text-tertiary">
              {t("roles.fieldAccess.subtitle")}
            </p>
          </div>

          <div className="flex flex-none flex-wrap items-center gap-2">
            <SearchBox searchIn="fields" value={query} onChange={setQuery}/>

            <Button type="button"
              variant="ghost"
              size="sm"
              className="gap-1.5 text-secondary"
              onClick={() => setOpenGroups(allExpanded ? [] : groups.map((group) => group.id))}
            >
              {allExpanded ? <Icon icon={UnfoldLessIcon} size="sm" /> : <Icon icon={UnfoldMoreIcon} size="sm" />}
              {allExpanded ? t("roles.review.collapseAll") : t("roles.review.expandAll")}
            </Button>

            {showActions && (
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
          <FieldAccessSkeleton/>
        ) : error ? (
          <FieldError>{t("roles.fieldAccess.loadFailed")}</FieldError>
        ) : (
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
            onOpenGroupsChange={setOpenGroups}
            onChangeAction={handleChange}
          />
        )}
      </CardContent>

      <FieldAccessSummaryModal
        isOpen={reviewOpen}
        isSaving={saving}
        // The dictionary sentence, not the backend's technical message — the same as the permissions tab.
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
