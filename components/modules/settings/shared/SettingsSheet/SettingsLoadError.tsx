"use client";

import { useTranslations } from "next-intl";
import { ErrorState } from "@/components/feedback/ErrorState";

/** A settings page that could not load: only the message, in the middle of the page. */
export const SettingsLoadError: React.FC<{ error: unknown; onRetry: () => void }> = ({ error, onRetry }) => {
  const t = useTranslations("settings.hub");
  return (
    <div className="flex min-h-(--page-fill-height) flex-col justify-center">
      <ErrorState error={error} title={t("errorTitle")} message={t("errorText")} onRetry={onRetry} />
    </div>
  );
};
