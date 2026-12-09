"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { EmptyState } from "@/components/feedback/EmptyState";

type Props = {
  /** The settings entry's own name, so the page answers the link that led to it. */
  title: string;
  /** Leave the header out when a layout above already renders one (Import & Export has tabs). */
  withHeader?: boolean;
};

/**
 * What a settings entry that is not built yet opens: one shared page saying plainly that it is coming, so the wording
 * cannot drift and the day a page is built there is one line to remove.
 */
export const ComingSoonSettingsPage: React.FC<Props> = ({ title, withHeader = true }) => {
  const t = useTranslations("settings");
  return (
  <div className="flex flex-col gap-6">
    {withHeader ? <SettingsPageHeader title={title} backHref="/settings" /> : null}
    <EmptyState
      scene="coming-soon"
      title={t("comingSoon.title", { title })}
      description={t("comingSoon.description")}
    />
  </div>
  );
};
