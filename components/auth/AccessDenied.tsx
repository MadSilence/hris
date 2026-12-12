import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { ErrorPage } from "@/components/feedback/ErrorPage";
import { GoBackButton } from "@/components/feedback/GoBackButton";
import { Illustration } from "@/components/illustrations/Illustration";
import { WithheldPageMark } from "./WithheldPageMark";

/**
 * A refusal shown where the data was going to be. `compact` sizes it for a tab, panel or modal body: a small
 * illustration and no actions, since only one region of the page is missing. The whole-page refusal also turns
 * noddo's panel to Home's ideas while it shows.
 */
export function AccessDenied({ compact = false }: { compact?: boolean } = {}) {
  const t = useTranslations("common");
  if (compact) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 px-4 py-8 text-center">
        <Illustration scene="policies" size="s" />
        <div className="flex flex-col gap-1">
          <p className="text-card-title text-primary">{t("access.private")}</p>
          <p className="text-body text-secondary">{t("access.askAdmin")}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <WithheldPageMark />
      <ErrorPage
        scene="policies"
        title={t("access.pagePrivate")}
        line={t("access.askAdmin")}
        actions={
          <>
            <Button asChild>
              <Link href="/dashboard">{t("actions.goHome")}</Link>
            </Button>
            <GoBackButton />
          </>
        }
      />
    </>
  );
}
