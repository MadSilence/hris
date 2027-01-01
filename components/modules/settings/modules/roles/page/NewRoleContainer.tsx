"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import type { RoleDraft } from "@/api/modules/operations/propose/draftRole";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { FloatingSaveBar } from "@/components/ui/FloatingSaveBar";
import { SettingsLoadError, SettingsNotFound, SettingsPage } from "@/components/ui/SettingsSheet";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import type { Role } from "@/models/role/Role";
import { AccessGrid } from "../grid/AccessGrid";
import { accessChanges } from "../grid/changes";
import { countChanges, draftOf, type AccessDraft } from "@/models/role/grid/draft";
import { GridSkeleton } from "../grid/GridSkeleton";
import { ReviewDialog } from "../grid/ReviewDialog";
import { useGridWords } from "../grid/useGridWords";
import { useRolePermissions } from "../hooks/useRolePermissions";
import { useRoles } from "@/components/hooks/useRoles";
import { takeRoleDraft } from "./roleDraftHandoff";
import { roleHref, ROLES_HREF } from "./RolePageContainer";
import { useSaveRoleDraft } from "./useSaveRoleDraft";

const NOTHING: AccessDraft = {};

/** A role that is not made yet: what noddo AI drafted, to check and change. It exists only once it is saved. */
export default function NewRoleContainer() {
  const t = useTranslations("roles");
  const roles = useRoles();
  const id = useSearchParams()?.get("draft") ?? "";
  // Read after the first render: the draft is in this tab's storage, which the server does not have.
  const [taken, setTaken] = React.useState<{ id: string; draft: RoleDraft | null } | null>(null);
  React.useEffect(() => setTaken({ id, draft: id ? takeRoleDraft(id) : null }), [id]);
  const draft = taken?.id === id ? taken.draft : undefined;

  if (roles.isError) return <SettingsLoadError error={roles.error} onRetry={() => void roles.refetch()} />;
  const steps = [{ label: t("title"), href: ROLES_HREF }];
  // A draft is given once: a reloaded page has none.
  if (draft === null) return <SettingsNotFound scene="policies" title={t("draftGone")} steps={steps} openLabel={t("openAll")} />;
  if (!roles.data || !draft) {
    return <SettingsPage title="" steps={steps}><GridSkeleton columns={6} className="max-w-[1120px]" /></SettingsPage>;
  }
  return <NewRole key={id} draft={draft} everyone={roles.data.find((role) => role.isDefault)} steps={steps} />;
}

const NewRole: React.FC<{ draft: RoleDraft; everyone?: Role; steps: { label: string; href: string }[] }> = ({ draft, everyone, steps }) => {
  const t = useTranslations("roles");
  const router = useRouter();
  const words = useGridWords();
  const all = useRolePermissions(everyone?.id ?? "");
  const base = React.useMemo(() => draftOf(all.data?.permissions ?? []), [all.data]);
  const [name, setName] = React.useState(draft.name);
  const [drafted] = React.useState(() => draftOf(draft.permissions));
  const [access, setAccess] = React.useState(drafted);
  const [reviewing, setReviewing] = React.useState(false);
  const save = useSaveRoleDraft(draft.copyOf);
  const saving = useMutation({ mutationFn: save });
  const guard = useUnsavedChangesGuard(!saving.isSuccess);
  const changes = countChanges(NOTHING, access);

  // The grid draws a role; this one has no flags and nobody in it yet.
  const role: Role = {
    id: "", name, systemOwner: false, isDefault: false, isAdmin: false, isManager: false, isTeamLead: false, archived: false,
    createdAt: "", updatedAt: "",
  };

  const confirm = () =>
    saving.mutate({ name, description: draft.description, access }, {
      onSuccess: (id) => {
        showSuccess(t("new.created"));
        router.replace(roleHref(id));
      },
    });

  return (
    <>
      <SettingsPage
        title={name}
        onRename={async (next) => {
          setName(next);
          return true;
        }}
        steps={steps}
        under={draft.description && <p className="max-w-[720px] break-words">{draft.description}</p>}
      >
        {all.error ? (
          <ErrorState error={all.error} onRetry={() => void all.refetch()} />
        ) : everyone && !all.data ? (
          <GridSkeleton columns={6} className="max-w-[1120px]" />
        ) : (
          <AccessGrid role={role} draft={access} saved={NOTHING} start={drafted} base={base} readOnly={false} onChange={setAccess} />
        )}
        <FloatingSaveBar
          label={name}
          changeCount={changes}
          isSaving={saving.isPending}
          onCancel={() => router.push(ROLES_HREF)}
          onSave={() => setReviewing(true)}
        />
      </SettingsPage>
      {reviewing && (
        <ReviewDialog
          title={t("review.title", { role: name })}
          parts={[{ id: "new", people: 0, lines: accessChanges(NOTHING, access, base).map((one) => ({ gain: one.gain, text: words.change(one) })) }]}
          saving={saving.isPending}
          error={saving.error ? messageForError(saving.error) : null}
          onKeep={() => setReviewing(false)}
          onSave={confirm}
        />
      )}
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={() => setReviewing(true)}
        changes={changes}
      />
    </>
  );
};
