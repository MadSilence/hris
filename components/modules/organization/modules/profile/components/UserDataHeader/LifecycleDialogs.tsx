"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { PEOPLE_SEARCH_QK } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearch";
import {
  cancelInviteAction,
  deleteUserAction,
  setActiveAction,
} from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import { usePersonAction } from "@/components/modules/organization/modules/profile/hooks/usePersonAction";
import { useSetInactive } from "@/components/modules/organization/modules/profile/hooks/useSetInactive";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { showSuccess } from "@/lib/errors/errorToast";
import { givenName } from "@/models/user/personName";
import type { User } from "@/models/user/User";
import { setActiveDescriptionKey } from "./headerStatus";
import { DeleteProfileModal } from "./modals/DeleteProfileModal";

type DialogProps = { user: User; firstName: string; open: boolean; onCloseAction: () => void };
type RefreshingDialogProps = DialogProps & { refreshAction: (userId: string) => Promise<unknown> };

/** Inactive is an archive: a confirm, as every archive gets. */
export function SetInactiveDialog({ user, firstName, open, onCloseAction }: DialogProps) {
  const t = useTranslations("organization");
  const inactive = useSetInactive(user.id, givenName(user));
  return (
    <ConfirmActionModal
      isOpen={open}
      title={t("profile.setInactive.title", { name: firstName })}
      description={t("profile.setInactive.description", { name: firstName })}
      confirmLabel={t("profile.header.setInactive")}
      isLoading={inactive.isBusy}
      errorMessage={inactive.error}
      onCancelAction={() => {
        onCloseAction();
        inactive.clearError();
      }}
      onConfirmAction={async () => {
        if (await inactive.setInactive()) onCloseAction();
      }}
    />
  );
}

export function SetActiveDialog({ user, firstName, open, onCloseAction, refreshAction }: RefreshingDialogProps) {
  const t = useTranslations("organization");
  const { run, isBusy, error, clearError } = usePersonAction();
  return (
    <ConfirmActionModal
      isOpen={open}
      title={t("profile.setActive.title", { name: firstName })}
      description={t(setActiveDescriptionKey(user), { name: firstName })}
      confirmLabel={t("profile.header.setActive")}
      isLoading={isBusy}
      errorMessage={error}
      onCancelAction={() => {
        onCloseAction();
        clearError();
      }}
      onConfirmAction={() => run(() => setActiveAction({ userId: user.id }), async () => {
        onCloseAction();
        showSuccess(t("profile.setActive.done", { name: firstName }));
        await refreshAction(user.id);
      })}
    />
  );
}

export function CancelInvitationDialog({ user, firstName, open, onCloseAction, refreshAction }: RefreshingDialogProps) {
  const t = useTranslations("organization");
  const { run, isBusy, error, clearError } = usePersonAction();
  return (
    <ConfirmActionModal
      isOpen={open}
      title={t("profile.cancelInvitation.title", { name: firstName })}
      description={user.accountStatus === "INVITED"
        ? t("profile.cancelInvitation.descriptionSent", { name: firstName })
        : t("profile.cancelInvitation.description", { name: firstName })}
      confirmLabel={t("profile.header.cancelInvitation")}
      destructive
      isLoading={isBusy}
      errorMessage={error}
      onCancelAction={() => {
        onCloseAction();
        clearError();
      }}
      onConfirmAction={() => run(() => cancelInviteAction({ userId: user.id }), async () => {
        onCloseAction();
        showSuccess(t("profile.cancelInvitation.done"));
        await refreshAction(user.id);
      })}
    />
  );
}

export function DeletePersonDialog({ user, firstName, fullName, open, onCloseAction }: DialogProps & { fullName: string }) {
  const t = useTranslations("organization");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { run, isBusy, error, clearError } = usePersonAction();
  return (
    <DeleteProfileModal
      isOpen={open}
      userId={user.id}
      firstName={firstName}
      fullName={fullName}
      isBusy={isBusy}
      error={error}
      onClose={() => {
        onCloseAction();
        clearError();
      }}
      onConfirm={(approverStepsTo) => run(() => deleteUserAction({ userId: user.id, approverStepsTo }), () => {
        onCloseAction();
        showSuccess(t("profile.delete.deleted", { name: fullName }));
        void queryClient.invalidateQueries({ queryKey: [PEOPLE_SEARCH_QK] });
        router.push("/organization/people");
      }, t("profile.header.deleteFailed"))}
    />
  );
}
