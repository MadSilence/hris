"use client";

import { useTranslations } from "next-intl";

/** `replaced`: the computer shows a newer code by now. `expired`: used, too old, or never one of ours. */
export type DeadCode = "replaced" | "expired";

/** What a phone reads when the code it scanned opens nothing. */
export function DeadPhotoCode({ why }: { why: DeadCode }) {
  const t = useTranslations("firstRun");
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-center">
      {why === "replaced" ? (
        <>
          <h1 className="fr-title fr-title-done">
            {t("mobileAvatar.replaced.title")}
            <em>{t("mobileAvatar.replaced.titleAccent")}</em>
          </h1>
          <p className="fr-lead">{t("mobileAvatar.replaced.body")}</p>
        </>
      ) : (
        <>
          <h1 className="text-auth-title text-primary">{t("mobileAvatar.expired.title")}</h1>
          <p className="text-auth-lead text-secondary">{t("mobileAvatar.expired.body")}</p>
        </>
      )}
    </div>
  );
}
