"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/feedback/EmptyState";
import { OrganizationFrame } from "./OrganizationFrame";

/** No right to see people (H23): the title alone, and the policies scene centred in the page. */
export function OrganizationNoAccess() {
  const t = useTranslations("organization");
  return (
    <OrganizationFrame tabs={false}>
      <EmptyState fill scene="policies" title={t("states.noAccessTitle")} description={t("states.noAccessHint")} />
    </OrganizationFrame>
  );
}
