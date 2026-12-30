"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/desact/button";
import { NodRing } from "@/components/desact/nod";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { updateUserAction } from "@/components/modules/organization/modules/profile/actions/updateUserAction";
import { AuthBack } from "@/components/modules/auth/layout";
import { getWaitingOnMeQueryKey } from "@/components/modules/notifications/utils/notificationsQueryKeys";
import { WelcomeFrame, type FirstRunCompany } from "./FirstRunPieces";
import { OwnFieldRows } from "./OwnFieldRows";
import { useOwnFields } from "./useOwnFields";

/**
 * *Finish your profile*: the welcome's fields step alone, the person's own blank fields only; the list is taken once,
 * when the page opens. Save is one request, all or nothing: a refused field keeps the form as it was typed.
 */
export const FinishProfileContainer: React.FC<{ company: FirstRunCompany }> = ({ company }) => {
  const t = useTranslations("firstRun");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { userId } = useCurrentUser();
  const own = useOwnFields({ blankOnly: true });

  const [busy, setBusy] = React.useState(false);

  const goBack = React.useCallback(() => {
    // Back where the person came from; opened on its own (a typed address), the product's home.
    if (window.history.length > 1) router.back();
    else router.push("/dashboard");
  }, [router]);

  const save = async () => {
    if (own.hasErrors) return;
    const changed = own.changes();
    const hasAttributes = Object.keys(changed.attributes).length > 0;
    if (!userId || (!hasAttributes && Object.keys(changed.own).length === 0)) {
      goBack();
      return;
    }

    setBusy(true);
    own.clearRefusals();
    const res = await updateUserAction({ userId, ...changed.own, ...(hasAttributes ? { attributes: changed.attributes } : {}) });
    setBusy(false);
    if (res.status !== ActionStatus.SUCCESS) {
      if (own.refuse(res.fieldErrors)) return;
      toast.error(res.errorMessage ?? t("finishProfile.saveFailed"), {
        action: { label: t("finishProfile.retry"), onClick: () => void saveRef.current() },
      });
      return;
    }
    // Home's card counts the blank fields left; it is asked again, so a finished profile takes the card away.
    void own.refresh();
    void queryClient.invalidateQueries({ queryKey: getWaitingOnMeQueryKey() });
    goBack();
  };

  // Retry runs the latest save, with whatever is typed by then.
  const saveRef = React.useRef(save);
  saveRef.current = save;

  // Nothing to finish (an old link, a typed address): go back rather than show an empty form.
  const nothingToFinish = own.ready && own.isEmpty;
  React.useEffect(() => {
    if (nothingToFinish) goBack();
  }, [nothingToFinish, goBack]);

  if (own.welcome.error) return <ErrorState error={own.welcome.error} />;

  if (!own.ready || nothingToFinish) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <NodRing size="md" label="" className="text-tertiary" />
      </div>
    );
  }

  return (
    <WelcomeFrame company={company} back={<AuthBack onClick={goBack} />}>
      <div className="fr-head-centred flex flex-col gap-2">
        <h1 className="text-auth-title text-primary">{t("finishProfile.title")}</h1>
        <p className="text-auth-lead text-secondary">{t("finishProfile.lead")}</p>
      </div>
      <OwnFieldRows own={own} />
      <div className="flex flex-col gap-3">
        <Button type="button" size="lg" className="w-full" onClick={() => void save()} loading={busy} loadingLabel={tCommon("actions.saving")}>
          {t("finishProfile.save")}
        </Button>
        <button type="button" className="fr-skip" onClick={goBack}>
          {t("finishProfile.notNow")}
        </button>
      </div>
    </WelcomeFrame>
  );
};
