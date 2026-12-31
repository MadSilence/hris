"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArchiveConsequencesNotice, PausedRulesNotice, useArchiveImpact, useRestoreImpact } from "@/components/modules/archive";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { freeCopyName } from "@/lib/copyName";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import type { Role } from "@/models/role/Role";
import { DeleteRoleModal } from "../dialogs/DeleteRoleModal";
import { RoleImpactList } from "../dialogs/RoleImpactList";
import { UpsertRoleNameModal } from "../dialogs/UpsertRoleNameModal";
import { useArchiveRoleAction } from "../hooks/Role/useArchiveRoleAction/useArchiveRoleAction";
import { useDeleteRoleAction } from "../hooks/Role/useDeleteRoleAction/useDeleteRoleAction";
import { useDuplicateRoleAction } from "../hooks/Role/useDuplicateRoleAction/useDuplicateRoleAction";
import { useRenameRoleAction } from "../hooks/Role/useRenameRoleAction/useRenameRoleAction";
import { useRoleDeleteImpact } from "../hooks/useRoleDeleteImpact";

export type RoleDialog = "rename" | "duplicate" | "archive" | "restore" | "delete";

type Props = {
  /** The role as it was when the dialog opened. */
  role: Role;
  allRoles: readonly Role[];
  onClose: () => void;
  onDuplicated: (id: string) => void;
  onDeleted: () => void;
};

/** The dialog that does one thing to a role. Mounted while open. */
export const RoleActionDialog: React.FC<Props & { kind: RoleDialog }> = ({ kind, ...props }) => {
  if (kind === "archive") return <ArchiveRole {...props} />;
  if (kind === "restore") return <RestoreRole {...props} />;
  if (kind === "delete") return <DeleteRole {...props} />;
  return <NameRole {...props} mode={kind} />;
};

const said = (error: unknown) => (error ? messageForError(error) : undefined);

const NameRole: React.FC<Props & { mode: "rename" | "duplicate" }> = ({ role, allRoles, mode, onClose, onDuplicated }) => {
  const t = useTranslations("settings");
  const rename = useRenameRoleAction();
  const duplicate = useDuplicateRoleAction();
  const names = allRoles.map((one) => one.name);
  return (
    <UpsertRoleNameModal
      isOpen
      isLoading={rename.isPending || duplicate.isPending}
      errorMessage={said(rename.error ?? duplicate.error)}
      mode={mode}
      initialName={mode === "rename" ? role.name : freeCopyName(t("roles.table.copyName", { name: role.name }), names)}
      initialDescription={mode === "rename" ? role.description ?? "" : ""}
      // The role being edited keeps its own name, so it must not collide with itself.
      takenNames={allRoles.filter((one) => mode === "duplicate" || one.id !== role.id).map((one) => one.name)}
      onCancelAction={onClose}
      onConfirmAction={async (values) => {
        try {
          if (mode === "rename") {
            await rename.mutateAsync({ id: role.id, name: values.name, description: values.description, version: role.version });
            onClose();
          } else {
            const made = await duplicate.mutateAsync({ id: role.id, name: values.name });
            onClose();
            onDuplicated(made.id);
          }
        } catch {
          // Said inside the dialog.
        }
      }}
    />
  );
};

const DeleteRole: React.FC<Props> = ({ role, onClose, onDeleted }) => {
  const tCommon = useTranslations("common");
  const impact = useRoleDeleteImpact(role.id);
  const remove = useDeleteRoleAction();
  return (
    <DeleteRoleModal
      isOpen
      isLoading={remove.isPending}
      errorMessage={said(remove.error)}
      roleName={role.name}
      impact={impact.data}
      isImpactLoading={impact.isLoading}
      onRequestCloseAction={onClose}
      onConfirmAction={async () => {
        try {
          await remove.mutateAsync({ id: role.id });
          showSuccess(tCommon("deletedToast", { name: role.name }));
          onDeleted();
        } catch {
          // Said inside the dialog.
        }
      }}
    />
  );
};

/** Its people keep an archived role and lose what it gave; the flows that give it pause: said before it is done. */
const ArchiveRole: React.FC<Props> = ({ role, onClose }) => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const archive = useArchiveRoleAction();
  const impact = useRoleDeleteImpact(role.id);
  const consequences = useArchiveImpact("roles", role.id);
  const count = impact.data?.peopleCount ?? 0;
  return (
    <ConfirmActionModal
      isOpen
      title={t("roles.table.archiveTitle", { name: role.name })}
      description={
        impact.isLoading ? t("roles.delete.checking") : count > 0 ? t("roles.table.archiveHeld", { count }) : t("roles.table.archiveNobody")
      }
      confirmLabel={tCommon("actions.archive")}
      isLoading={archive.isPending}
      confirmDisabled={impact.isLoading || consequences.isLoading}
      errorMessage={said(archive.error)}
      onConfirmAction={async () => {
        try {
          await archive.mutateAsync({ id: role.id, archived: true });
          onClose();
        } catch {
          // Said inside the dialog.
        }
      }}
      onCancelAction={onClose}
    >
      {impact.isError && <p className="text-body text-secondary">{t("roles.table.archiveUnchecked")}</p>}
      {impact.data && <RoleImpactList impact={impact.data} />}
      <ArchiveConsequencesNotice
        planned={consequences.data?.planned}
        isLoading={consequences.isLoading}
        isError={consequences.isError}
      />
    </ConfirmActionModal>
  );
};

/** Everybody still holding the role gets its access back at once, so they are named; a paused flow stays paused. */
const RestoreRole: React.FC<Props> = ({ role, onClose }) => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const archive = useArchiveRoleAction();
  const impact = useRestoreImpact("roles", role.id);
  const count = impact.data?.peopleCount ?? 0;
  const holders = impact.data?.holders ?? [];
  const unnamed = count - holders.length;
  return (
    <ConfirmActionModal
      isOpen
      title={t("roles.table.restoreTitle", { name: role.name })}
      description={
        impact.isLoading ? t("roles.delete.checking") : impact.isError ? t("roles.table.restoreUnknown") : count > 0 ? t("roles.table.restoreHeld", { count }) : t("roles.table.restoreNobody")
      }
      confirmLabel={t("roles.table.unarchive")}
      isLoading={archive.isPending}
      confirmDisabled={impact.isLoading}
      errorMessage={said(archive.error)}
      onConfirmAction={async () => {
        try {
          await archive.mutateAsync({ id: role.id, archived: false });
          onClose();
          showUndoToast({
            message: tCommon("unarchivedToast", { name: role.name, parents: "none", flows: impact.data?.pausedRules?.length ?? -1 }),
            name: role.name,
            onUndo: () => archive.mutateAsync({ id: role.id, archived: true }),
          });
        } catch {
          // Said inside the dialog.
        }
      }}
      onCancelAction={onClose}
    >
      {holders.length > 0 && (
        <p className="m-0 text-body text-secondary">
          {unnamed > 0
            ? t("roles.delete.holderNames", { names: holders.join(", "), count: unnamed })
            : t("roles.delete.holderNamesAll", { names: holders.join(", ") })}
        </p>
      )}
      <PausedRulesNotice rules={impact.data?.pausedRules} isLoading={impact.isLoading} isError={impact.isError} />
    </ConfirmActionModal>
  );
};
