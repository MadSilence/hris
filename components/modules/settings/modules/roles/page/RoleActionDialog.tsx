"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArchiveConsequencesNotice, PausedRulesNotice, useArchiveImpact, useRestoreImpact } from "@/components/modules/archive";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { freeCopyName } from "@/lib/copyName";
import { messageForError } from "@/lib/errors/errorMessages";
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
      impactError={impact.error}
      onRequestCloseAction={onClose}
      onConfirmAction={async () => {
        try {
          await remove.mutateAsync({ id: role.id });
          onDeleted();
        } catch {
          // Said inside the dialog.
        }
      }}
    />
  );
};

/** Archiving takes the role from everybody who has it and pauses the flows that give it: said before it is done. */
const ArchiveRole: React.FC<Props> = ({ role, onClose }) => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const archive = useArchiveRoleAction();
  const impact = useRoleDeleteImpact(role.id);
  const consequences = useArchiveImpact("roles", role.id);
  const count = role.userCount ?? 0;
  return (
    <ConfirmActionModal
      isOpen
      title={t("roles.table.archiveTitle", { name: role.name })}
      description={count > 0 ? t("roles.table.archiveHeld", { count }) : t("roles.table.archiveNobody")}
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
      {impact.data && <RoleImpactList impact={impact.data} mode="archive" />}
      <ArchiveConsequencesNotice
        automations={consequences.data?.automations}
        planned={consequences.data?.planned}
        isLoading={consequences.isLoading}
        isError={consequences.isError}
      />
    </ConfirmActionModal>
  );
};

/** Nobody gets the role back with it, and a paused flow stays paused: the dialog names what each would give. */
const RestoreRole: React.FC<Props> = ({ role, onClose }) => {
  const t = useTranslations("settings");
  const archive = useArchiveRoleAction();
  const impact = useRestoreImpact("roles", role.id);
  return (
    <ConfirmActionModal
      isOpen
      title={t("roles.table.restoreTitle", { name: role.name })}
      description={t("roles.table.restoreBody")}
      confirmLabel={t("roles.table.unarchive")}
      isLoading={archive.isPending}
      confirmDisabled={impact.isLoading}
      errorMessage={said(archive.error)}
      onConfirmAction={async () => {
        try {
          await archive.mutateAsync({ id: role.id, archived: false });
          onClose();
        } catch {
          // Said inside the dialog.
        }
      }}
      onCancelAction={onClose}
    >
      <PausedRulesNotice rules={impact.data?.pausedRules} isLoading={impact.isLoading} isError={impact.isError} />
    </ConfirmActionModal>
  );
};
