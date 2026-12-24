"use client";

import { useTranslations } from "next-intl";
import { ErrorState } from "@/components/feedback/ErrorState";

/** A page opened from a link whose answer never came. The link may be fine, so it offers to try again, not a new link. */
export const LinkLoadFailed: React.FC = () => {
  const t = useTranslations("common");
  return <ErrorState error={null} message={t("errorState.unreachable")} />;
};
