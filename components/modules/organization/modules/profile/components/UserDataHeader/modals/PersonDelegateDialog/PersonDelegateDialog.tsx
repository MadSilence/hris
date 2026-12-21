"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import type { DelegationPersonRef } from "@/api/modules/delegations/dto";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Label } from "@/components/desact/label";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { chooseDelegateForPersonAction } from "@/components/modules/delegations/actions";
import { personDelegateQK, useOnLeaveNote, usePersonDelegate } from "@/components/modules/delegations/hooks";
import { UserPickerField, type PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { showSuccess } from "@/lib/errors/errorToast";

type Props = {
  open: boolean;
  userId: string;
  firstName: string;
  onCloseAction: () => void;
};

const toPicked = (ref: DelegationPersonRef | null): PickedUser | null => {
  if (!ref) return null;
  const [first, ...rest] = (ref.name ?? "").split(" ");
  return { id: ref.id, firstName: first || null, lastName: rest.join(" ") || null };
};

/**
 * Who decides for this person while they are on leave, picked by an Admin — for somebody who is away already and left
 * nobody. Clearing the field goes back to their line manager.
 */
export const PersonDelegateDialog: React.FC<Props> = ({ open, userId, firstName, onCloseAction }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const current = usePersonDelegate(userId, open);
  const onLeave = useOnLeaveNote(open);
  // Undefined until the Admin touches the field: what is stored shows through.
  const [picked, setPicked] = React.useState<PickedUser | null | undefined>(undefined);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const close = () => {
    if (busy) return;
    setPicked(undefined);
    setError(null);
    onCloseAction();
  };

  const data = current.data;
  const value = picked === undefined ? toPicked(data?.delegate ?? null) : picked;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (picked === undefined) {
      close();
      return;
    }
    setBusy(true);
    setError(null);
    const result = await chooseDelegateForPersonAction(userId, picked?.id ?? null);
    setBusy(false);
    if (result.status !== ActionStatus.SUCCESS || !result.data) {
      setError(result.errorMessage ?? null);
      return;
    }
    queryClient.setQueryData(personDelegateQK(userId), result.data);
    setPicked(undefined);
    showSuccess(t("profile.delegate.done", { name: firstName }));
    onCloseAction();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{t("profile.delegate.title", { name: firstName })}</DialogTitle>
            <DialogDescription>{t("profile.delegate.lead", { name: firstName })}</DialogDescription>
          </DialogHeader>

          {current.isError ? (
            <ErrorState error={current.error} />
          ) : !data ? (
            <Skeleton className="h-9 w-full" />
          ) : (
            <>
              {data.delegateLeft && picked === undefined && (
                <InlineAlert tone="pending">{t("profile.delegate.left", { name: data.delegateLeft.name ?? "" })}</InlineAlert>
              )}
              {!data.delegatesOnLeave && (
                <InlineAlert>{t("profile.delegate.switchedOff", { name: firstName })}</InlineAlert>
              )}
              <div>
                <Label htmlFor="person-delegate">{t("profile.delegate.field")}</Label>
                <UserPickerField
                  id="person-delegate"
                  value={value}
                  onChange={setPicked}
                  noteFor={onLeave}
                  placeholder={t("profile.delegate.lineManager")}
                  disabled={busy}
                />
              </div>
            </>
          )}
          <FormError message={error} />

          <DialogFooter>
            <DialogCancel onClick={close} disabled={busy}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" loading={busy} disabled={!data}>{tCommon("actions.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
