"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { NodRing } from "@/components/desact/nod";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";
import { messageForError } from "@/lib/errors/errorMessages";
import type { Role } from "@/models/role/Role";
import { displayName, type NameParts } from "@/models/user/personName";
import { useAssignUserRolesAction } from "../hooks/Role/useAssignUserRolesAction/useAssignUserRolesAction";
import { useRoles } from "../hooks/useRoles";
import { rolesInOrder } from "../utils/roleOrder";
import { useRoleAbout } from "../utils/useRoleAbout";
import { useRoleRights } from "./useRoleRights";

export type RolesPerson = NameParts & { id: string; email?: string; roles?: readonly { id: string }[] | null };

/** One person's roles: every role with what it is for, the ones they have ticked. */
export const PersonRolesDialog: React.FC<{ person: RolesPerson; onClose: () => void; onSaved?: () => void }> = ({ person, onClose, onSaved }) => {
  const t = useTranslations("roles.people");
  const tCommon = useTranslations("common");
  const about = useRoleAbout();
  const rights = useRoleRights();
  const roles = useRoles();
  const save = useAssignUserRolesAction();
  const [held] = React.useState(() => (person.roles ?? []).map((role) => role.id));
  const [picked, setPicked] = React.useState<ReadonlySet<string>>(new Set(held));
  const [leaving, setLeaving] = React.useState(false);
  const dirty = picked.size !== held.length || held.some((id) => !picked.has(id));

  // An archived role is only here to be taken off.
  const listed = rolesInOrder((roles.data ?? []).filter((role) => !role.archived || held.includes(role.id)));
  const close = () => {
    if (save.isPending) return;
    if (dirty) setLeaving(true);
    else onClose();
  };
  const submit = async () => {
    if (!dirty) return onClose();
    try {
      await save.mutateAsync({ userId: person.id, roleIds: [...picked], currentRoleIds: held });
      onSaved?.();
      onClose();
    } catch {
      // Said above the buttons.
    }
  };
  const mayFlip = (role: Role) => (held.includes(role.id) ? rights.mayTake(role) || (role.archived && rights.mayGivePeople) : rights.mayGive(role));
  const why = (role: Role) =>
    role.isDefault ? t("everyone") : role.isManager ? t("byReports") : role.isTeamLead ? t("byTeams") : mayFlip(role) ? undefined : t(held.includes(role.id) ? "cannotTake" : "tooHigh");

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent className="sm:max-w-[560px]" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{t("title", { name: displayName(person) || person.email || "" })}</DialogTitle>
          </DialogHeader>
          {roles.error ? (
            <ErrorState error={roles.error} compact onRetry={() => void roles.refetch()} />
          ) : !roles.data ? (
            <div className="flex h-40 items-center justify-center"><NodRing size="md" /></div>
          ) : (
            <ul className="max-h-[55vh] overflow-y-auto">
              {listed.map((role) => {
                const reason = why(role);
                return (
                  <li key={role.id} className="border-b border-divider last:border-b-0">
                    <label className={cn("flex min-h-[59px] items-center gap-3 py-2", !reason && "cursor-pointer")}>
                      <Checkbox
                        checked={role.isDefault || picked.has(role.id)}
                        disabled={Boolean(reason) || save.isPending}
                        onCheckedChange={() => setPicked((before) => {
                          const next = new Set(before);
                          if (!next.delete(role.id)) next.add(role.id);
                          return next;
                        })}
                      />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="flex items-center gap-2 text-body font-medium text-primary">
                          <span className="truncate">{role.name}</span>
                          {role.archived && <StatusBadge status="archived" />}
                        </span>
                        {about(role) && <span className="text-label font-normal text-secondary">{about(role)}</span>}
                      </span>
                      {reason && <span className="max-w-40 shrink-0 text-right text-label font-normal text-secondary">{reason}</span>}
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
          <FormError message={save.error ? messageForError(save.error) : null} />
          <DialogFooter>
            <DialogCancel type="button" variant="secondary" disabled={save.isPending} onClick={close}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="button" loading={save.isPending} disabled={!roles.data} onClick={() => void submit()}>{tCommon("actions.save")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={leaving}
        onSaveAction={() => void submit()}
        onCancelAction={() => setLeaving(false)}
        onConfirmAction={onClose}
        changes={new Set([...held, ...picked]).size - held.filter((id) => picked.has(id)).length}
      />
    </>
  );
};
