"use client";

import { useId, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Copy01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useHolidayCalendarLink } from "@/components/modules/calendarFeeds/hooks/useHolidayCalendarLink";
import { showSuccess } from "@/lib/errors/errorToast";
import { DetailRow } from "./DetailRow";

/** The link calendar apps subscribe to, always there to copy. */
export const FeedLinkRow: FC<{ calendarId: string }> = ({ calendarId }) => {
  const t = useTranslations("holidays.details");
  const id = useId();
  const link = useHolidayCalendarLink(calendarId);
  const [copyFailed, setCopyFailed] = useState(false);

  const copy = async () => {
    if (!link.data) return;
    try {
      await navigator.clipboard.writeText(link.data);
      setCopyFailed(false);
      showSuccess(t("copied"));
    } catch {
      setCopyFailed(true);
    }
  };

  return (
    <DetailRow label={t("link")} htmlFor={link.data ? id : undefined} hint={<span>{t("linkHint")}</span>}>
      {link.data ? (
        <div className="flex h-9 items-center gap-2 rounded-control border border-strong bg-card pr-1 pl-3 focus-within:border-accent focus-within:shadow-focus">
          <input
            id={id}
            readOnly
            value={link.data}
            onFocus={(event) => event.currentTarget.select()}
            className="min-w-0 flex-1 truncate bg-transparent text-body text-secondary outline-none"
          />
          <Button type="button" variant="ghost" size="sm" onClick={() => void copy()} className="h-7 gap-1.5 px-2 text-body text-accent-text">
            <Icon icon={Copy01Icon} size="sm" />
            {t("copy")}
          </Button>
        </div>
      ) : link.isError ? (
        <ErrorState compact error={link.error} onRetry={() => void link.refetch()} />
      ) : (
        <Skeleton className="h-9 w-full" />
      )}
      {copyFailed && <FieldError>{t("copyFailed")}</FieldError>}
    </DetailRow>
  );
};
