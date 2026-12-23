"use client";

import { useId, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Copy01Icon } from "@hugeicons/core-free-icons";
import { CalendarFeedKind } from "@/api/modules/calendarFeeds/dto";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useCalendarFeedLink } from "@/components/modules/calendarFeeds/hooks/useCalendarFeedLink";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { useDateFormatter } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { DetailRow } from "./DetailRow";

/** The link calendar apps subscribe to. Only its hash is kept, so it is shown once, when it is made. */
export const FeedLinkRow: FC<{ calendarId: string }> = ({ calendarId }) => {
  const t = useTranslations("holidays.details");
  const id = useId();
  const formatDate = useDateFormatter();
  const link = useCalendarFeedLink({ kind: CalendarFeedKind.Calendar, calendarId });
  const [replacing, setReplacing] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const copy = async () => {
    if (!link.url) return;
    try {
      await navigator.clipboard.writeText(link.url);
      setCopyFailed(false);
      showSuccess(t("copied"));
    } catch {
      setCopyFailed(true);
    }
  };
  const create = async () => {
    try {
      await link.create();
    } catch {
      // The refusal is the mutation's error, shown under the button.
    }
  };
  const replace = async () => {
    try {
      await link.replace();
      setReplacing(false);
    } catch {
      // The window stays open and shows the refusal.
    }
  };

  return (
    <>
      <DetailRow
        label={t("link")}
        htmlFor={link.url ? id : undefined}
        hint={
          <>
            <span>{t("linkHint")}</span>
            {link.url && <span>{t("linkOnce")}</span>}
          </>
        }
      >
        {link.feeds.isError ? (
          <ErrorState compact error={link.feeds.error} onRetry={() => void link.feeds.refetch()} />
        ) : link.url ? (
          <div className="flex h-9 items-center gap-2 rounded-control border border-strong bg-card pr-1 pl-3 focus-within:border-accent focus-within:shadow-focus">
            <input
              id={id}
              readOnly
              value={link.url}
              onFocus={(event) => event.currentTarget.select()}
              className="min-w-0 flex-1 truncate bg-transparent text-body text-secondary outline-none"
            />
            <Button type="button" variant="ghost" size="sm" onClick={() => void copy()} className="h-7 gap-1.5 px-2 text-accent-text">
              <Icon icon={Copy01Icon} size="sm" />
              {t("copy")}
            </Button>
          </div>
        ) : link.feeds.isLoading ? (
          <Skeleton className="h-9 w-full" />
        ) : link.existing ? (
          <div className="flex flex-col items-start gap-2">
            <p className="py-2 text-body text-secondary">
              {link.existing.createdAt
                ? t("linkExists", { date: formatDate(link.existing.createdAt, { style: "medium" }) })
                : t("linkExistsUndated")}
            </p>
            <Button type="button" variant="secondary" onClick={() => setReplacing(true)}>{t("newLink")}</Button>
          </div>
        ) : (
          <Button type="button" variant="secondary" loading={link.isPending} onClick={() => void create()}>{t("getLink")}</Button>
        )}
        {copyFailed && <FieldError>{t("copyFailed")}</FieldError>}
        {link.error && !replacing && <FieldError>{messageForError(link.error)}</FieldError>}
      </DetailRow>
      <ConfirmActionModal
        isOpen={replacing}
        title={t("newLinkTitle")}
        description={t("newLinkText")}
        confirmLabel={t("newLink")}
        isLoading={link.isPending}
        errorMessage={link.error ? messageForError(link.error) : null}
        onConfirmAction={replace}
        onCancelAction={() => {
          setReplacing(false);
          link.forget();
        }}
      />
    </>
  );
};
