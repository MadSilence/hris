import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { ErrorPage } from "@/components/feedback/ErrorPage";
import { NotFoundDrawing } from "@/components/illustrations";
import { SearchIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
// The module's barrel carries client hooks; a server page takes only the link.
import { openSearchHref } from "@/components/modules/search/utils";

export default function NotFound() {
  const t = useTranslations("navigation");
  const tCommon = useTranslations("common");
  return (
    <ErrorPage
      fullScreen
      drawing={<NotFoundDrawing />}
      title={t("errorPages.notFoundTitle")}
      line={t("errorPages.notFoundLine")}
      actions={
        <>
          <Button asChild>
            <Link href="/dashboard">{tCommon("actions.goHome")}</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href={openSearchHref}>
              <Icon icon={SearchIcon} size="sm" />
              {tCommon("actions.search")}
            </Link>
          </Button>
        </>
      }
    />
  );
}
