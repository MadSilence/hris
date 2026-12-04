"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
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

/**
 * What this person may do could not be read (H22): a failure, not a refusal — the walk of 2026-12-02 loaded People with
 * the backend stopped and was told to ask an admin for access. Try again reloads the page, as `PermissionGate` does: the
 * Next process caches a failed key lookup, and a refetch alone keeps hitting it.
 */
export function OrganizationUnavailable() {
  const t = useTranslations("organization");
  return (
    <OrganizationFrame tabs={false}>
      <EmptyState
        fill
        scene="something-broke"
        title={t("states.errorTitle")}
        description={t("states.errorHint")}
        action={
          <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
            {t("states.tryAgain")}
          </Button>
        }
      />
    </OrganizationFrame>
  );
}
