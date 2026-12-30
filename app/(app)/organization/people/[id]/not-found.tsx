import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { ErrorPage } from "@/components/feedback/ErrorPage";
import { NotFoundDrawing } from "@/components/illustrations";

/** An address of nobody: a person who was deleted or erased, or an id that names no one. */
export default function PersonNotFound() {
  const t = useTranslations("navigation");
  return (
    <ErrorPage
      drawing={<NotFoundDrawing />}
      title={t("errorPages.personNotFoundTitle")}
      line={t("errorPages.personNotFoundLine")}
      actions={
        <Button asChild>
          <Link href="/organization/people">{t("errorPages.openPeople")}</Link>
        </Button>
      }
    />
  );
}
