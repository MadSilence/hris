"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { ErrorPage } from "@/components/feedback/ErrorPage";
import { reportError } from "@/lib/monitoring";

/**
 * The 500 page of the signed-in shell; the layout stays mounted. The message is not shown (a developer's sentence,
 * stripped in production) — `digest` is the error ID shown.
 */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("navigation");
  const tCommon = useTranslations("common");
  React.useEffect(() => {
    console.error("Unhandled error in the app shell:", error, error.digest ?? "");
    reportError(error, "app-shell");
  }, [error]);

  return (
    <ErrorPage
      scene="something-broke"
      title={t("errorPages.serverTitle")}
      line={t("errorPages.serverLine")}
      reference={error.digest}
      actions={
        <>
          <Button type="button" onClick={reset}>
            {tCommon("actions.retry")}
          </Button>
          <Button asChild variant="secondary">
            <Link href="/dashboard">{tCommon("actions.goHome")}</Link>
          </Button>
        </>
      }
    />
  );
}
