"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { IdpGroupDTO } from "@/api/modules/identity/dto";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Label } from "@/components/desact/label";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { Illustration } from "@/components/illustrations";
import { ActionStatus } from "@/components/models/ActionStatus";
import { answered } from "@/lib/errors/answered";
import { mapIdpGroupAction } from "@/components/modules/identity/actions";
import { useIdpGroups, useInvalidateIdentity } from "@/components/modules/identity/hooks";
import { useRoles } from "@/components/modules/settings/modules/roles/hooks/useRoles";

/** The groups the provider pushed, and the roles their members hold. */
export const GroupRoles: React.FC = () => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const groups = useIdpGroups();
  const roles = useRoles();
  const invalidate = useInvalidateIdentity();
  const [editing, setEditing] = React.useState<IdpGroupDTO | null>(null);
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const mappable = (roles.data ?? []).filter((r) => !r.systemOwner && !r.isDefault && !r.isAdmin && !r.archived);

  const open = (g: IdpGroupDTO) => {
    setEditing(g);
    setPicked(new Set(g.roles.map((r) => r.id)));
    setError(null);
  };

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    const res = await answered(mapIdpGroupAction(editing.id, [...picked], editing.version));
    setBusy(false);
    if (res.status === ActionStatus.SUCCESS) {
      setEditing(null);
      void invalidate();
      return;
    }
    setError(res.errorMessage ?? null);
  };

  const opened = editing ? editing.roles.map((r) => r.id).sort().join(",") : "";
  const dirty = editing !== null && [...picked].sort().join(",") !== opened;
  const close = () => {
    if (!busy) setEditing(null);
  };

  return (
    <>
      <p className="text-hint text-tertiary">
        {t("identity.groups.description")}
      </p>
      {groups.isLoading ? (
        <Skeleton className="h-16 w-full" />
      ) : groups.error ? (
        <ErrorState error={groups.error} compact onRetry={() => void groups.refetch()} />
      ) : (groups.data ?? []).length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <Illustration scene="job-families" />
          <p className="text-body text-tertiary">{t("identity.groups.empty")}</p>
        </div>
      ) : (
        <ul className="divide-y divide-divider rounded-control border border-divider">
          {(groups.data ?? []).map((g) => (
            <li key={g.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <div className="min-w-0">
                <p className="text-body font-medium">{g.displayName}</p>
                <p className="text-hint text-tertiary">
                  {[
                    t("identity.groups.members", { count: g.memberCount }),
                    g.roles.length ? g.roles.map((r) => r.name).join(", ") : t("identity.groups.noRoles"),
                    ...(g.roles.some((r) => r.grantsAdministration) ? [t("identity.groups.grantsAdministration")] : []),
                  ].join(" · ")}
                </p>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={() => open(g)}>{t("identity.groups.roles")}</Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} onOpenChange={(o) => !o && close()}>
        <DialogContent unsaved={dirty} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("identity.groups.dialogTitle", { name: editing?.displayName ?? "" })}</DialogTitle>
            <DialogDescription>
              {t("identity.groups.dialogDescription")}
            </DialogDescription>
          </DialogHeader>
          <ul className="max-h-72 space-y-2 overflow-y-auto">
            {mappable.map((r) => (
              <li key={r.id} className="flex items-center gap-2">
                <Checkbox
                  id={`map-${r.id}`}
                  checked={picked.has(r.id)}
                  onCheckedChange={(v) =>
                    setPicked((s) => {
                      const n = new Set(s);
                      if (v) n.add(r.id);
                      else n.delete(r.id);
                      return n;
                    })
                  }
                />
                <Label htmlFor={`map-${r.id}`} className="font-normal">{r.name}</Label>
              </li>
            ))}
          </ul>
          <p className="text-hint text-tertiary">{t("identity.groups.neverGiven")}</p>
          <FormError message={error} />
          <div className="flex justify-end gap-2">
            <DialogCancel onClick={close} disabled={busy}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="button" onClick={() => void save()} disabled={busy} loading={busy} loadingLabel={tCommon("actions.saving")}>{tCommon("actions.save")}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
