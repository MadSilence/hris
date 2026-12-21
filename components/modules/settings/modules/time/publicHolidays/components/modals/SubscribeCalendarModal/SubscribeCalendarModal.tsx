"use client";

import { useEffect, useState, type FC } from "react";
import { Copy01Icon, Link02Icon, Refresh01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { CalendarFeedKind } from "@/api/modules/calendarFeeds/dto";
import { useCalendarFeedLink } from "@/components/modules/calendarFeeds/hooks/useCalendarFeedLink";
import { FormError } from "@/components/feedback/FormError";
import { messageForError } from "@/lib/errors/errorMessages";
import { useDateFormatter } from "@/lib/date";

type Props = {
  isOpen: boolean;
  onCloseAction: () => void;
  calendarId: string;
  calendarName: string;
};

/**
 * Hands over a subscription URL for one holiday calendar: the client re-reads it on its own schedule.
 * Calendar clients cannot authenticate, so the URL carries a secret token. Only its hash is kept, so a link is shown
 * once, when it is made; after that the only way to a URL is a new link, which ends the old one.
 */
export const SubscribeCalendarModal: FC<Props> = ({
  isOpen,
  onCloseAction,
  calendarId,
  calendarName,
}) => {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const link = useCalendarFeedLink({ kind: CalendarFeedKind.Calendar, calendarId, enabled: isOpen });
  const [copyError, setCopyError] = useState("");
  const [copied, setCopied] = useState(false);

  const { forget } = link;
  // Opening the dialog shows nothing secret, and closing it drops the URL made while it was open.
  useEffect(() => {
    if (isOpen) return;
    forget();
    setCopyError("");
    setCopied(false);
  }, [isOpen, calendarId, forget]);

  const request = async (make: () => Promise<unknown>) => {
    setCopyError("");
    setCopied(false);
    try {
      await make();
    } catch {
      // The refusal is the mutation's error, shown below.
    }
  };

  const handleCopy = async () => {
    if (!link.url) return;
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
    } catch {
      setCopyError(t("publicHolidays.subscribe.copyFailed"));
    }
  };

  const failure = link.error ? messageForError(link.error) : link.feeds.error ? messageForError(link.feeds.error) : "";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCloseAction()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("publicHolidays.subscribe.title", { name: calendarName })}</DialogTitle>
          <DialogDescription>
            {t("publicHolidays.subscribe.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2">
          <Label htmlFor="feed-url">{t("publicHolidays.subscribe.link")}</Label>
          {link.url ? (
            <>
              <div className="flex items-center gap-2">
                <Input id="feed-url" readOnly value={link.url} />
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  aria-label={t("publicHolidays.subscribe.copyLink")}
                  disabled={link.isPending}
                  onClick={handleCopy}
                >
                  {copied ? <Icon icon={Tick02Icon} size="sm" /> : <Icon icon={Copy01Icon} size="sm" />}
                </Button>
              </div>
              <p className="text-hint text-tertiary">{t("publicHolidays.subscribe.shownOnce")}</p>
            </>
          ) : link.existing ? (
            <div className="space-y-2">
              <p className="text-body text-secondary">
                {link.existing.createdAt
                  ? t("publicHolidays.subscribe.exists", { date: formatDate(link.existing.createdAt, { style: "medium" }) })
                  : t("publicHolidays.subscribe.existsUndated")}
              </p>
              <Button
                id="feed-url"
                type="button"
                variant="secondary"
                disabled={link.isPending}
                loading={link.isPending}
                loadingLabel={tCommon("states.loading")}
                onClick={() => void request(link.replace)}
              >
                <Icon icon={Refresh01Icon} size="sm" />
                {t("publicHolidays.subscribe.newLink")}
              </Button>
              <p className="text-hint text-tertiary">{t("publicHolidays.subscribe.newLinkHint")}</p>
            </div>
          ) : (
            <div>
              <Button
                id="feed-url"
                type="button"
                variant="secondary"
                disabled={link.isPending || link.feeds.isLoading}
                loading={link.isPending}
                loadingLabel={tCommon("states.loading")}
                onClick={() => void request(link.create)}
              >
                <Icon icon={Link02Icon} size="sm" />
                {t("publicHolidays.subscribe.getLink")}
              </Button>
            </div>
          )}

          <p className="text-hint text-tertiary">
            {t("publicHolidays.subscribe.hint")}
          </p>

          {(failure || copyError) && <FormError message={copyError || failure} />}
        </div>

        <DialogFooter>
          <Button type="button" onClick={onCloseAction}>
            {tCommon("actions.done")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
