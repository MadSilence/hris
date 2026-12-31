"use client";

import { useTranslations } from "next-intl";

/** Before the title of anything a test run of a flow made. */
export const TestTag = () => {
  const t = useTranslations("notifications");
  return (
    <span className="mr-2 inline-flex h-5 items-center rounded-tag bg-mist px-1.5 align-middle text-hint font-medium text-secondary">
      {t("inbox.test")}
    </span>
  );
};
