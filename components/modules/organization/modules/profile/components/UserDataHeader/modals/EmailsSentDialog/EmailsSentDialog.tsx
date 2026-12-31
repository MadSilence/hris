"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Mail01Icon, MailBlock01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { unblockEmailAddressAction } from "@/components/modules/email/actions";
import {
  useInvalidateManageAccount,
  usePersonEmails,
} from "@/components/modules/organization/modules/profile/components/UserDataHeader/modals/ManageAccountDialog/useManageAccount";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge";
import { formatShortDate, parseMoment, useDateStyle, useDisplayLanguage, useTimeFormatter } from "@/lib/date";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import type { EmailLine } from "@/models/email";

const TONES: Record<EmailLine["status"], StatusTone> = {
  DELIVERED: "approved",
  SENT: "approved",
  QUEUED: "inactive",
  NOT_NEEDED: "inactive",
  SUPPRESSED: "inactive",
  FAILED: "inactive",
  BOUNCED: "declined",
  COMPLAINED: "declined",
};

const COLUMNS = "grid grid-cols-[minmax(0,1fr)_120px_112px] items-center gap-4 max-sm:grid-cols-[minmax(0,1fr)_auto]";

type Props = { open: boolean; onCloseAction: () => void; userId: string; fullName: string; firstName: string; email: string | null };

/** The last emails noddo sent a person, whether each arrived, and the way to open an address that bounced. */
export const EmailsSentDialog: FC<Props> = ({ open, onCloseAction, userId, fullName, firstName, email }) => {
  const t = useTranslations("organization.profile.emailsSent");
  const query = usePersonEmails(userId, open);
  const when = useWhen();
  const lines = query.data?.emails ?? [];
  const blocked = query.data?.suppression ?? null;

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onCloseAction(); }}>
      <DialogContent className="gap-0 overflow-y-auto rounded-simple-dialog px-8 pt-7 pb-8 max-h-[calc(100vh-2rem)] sm:max-w-[760px]">
        <DialogTitle className="pr-10 text-section-title">{t("title", { name: fullName })}</DialogTitle>
        <DialogDescription className="text-body text-secondary">{query.data?.address ?? email ?? ""}</DialogDescription>

        {query.isError ? (
          <div className="pt-6"><ErrorState error={query.error} onRetry={() => void query.refetch()} /></div>
        ) : !query.data ? (
          <Loading />
        ) : (
          <>
            {blocked && <Blocked userId={userId} complaint={blocked.reason === "COMPLAINT"} date={when(blocked.since, false)} />}
            {lines.length === 0 ? (
              <div className="flex flex-col items-center gap-1 pt-10 pb-6 text-center">
                <span className="mb-3 flex size-12 items-center justify-center rounded-pill bg-mist text-secondary">
                  <Icon icon={Mail01Icon} size="lg" />
                </span>
                <p className="text-card-title text-primary">{t("none")}</p>
                <p className="text-body text-secondary">{t("noneText", { name: firstName })}</p>
              </div>
            ) : (
              <>
                <ul className="mt-5">
                  {lines.map((line) => (
                    <li key={line.id} className={`${COLUMNS} border-t border-divider py-3.5`}>
                      <div className="min-w-0">
                        <p className="truncate text-body font-medium text-primary" title={line.subject}>{line.subject}</p>
                        <p className="mt-0.5 text-label font-normal text-tertiary">{t(line.kind === "DIGEST" ? "daily" : "rightAway")}</p>
                      </div>
                      <span><StatusBadge status={TONES[line.status]} label={t(`status.${line.status}`)} /></span>
                      <time dateTime={line.sentAt ?? line.createdAt} className="text-right text-label font-normal whitespace-nowrap text-secondary max-sm:col-span-2 max-sm:text-left">
                        {when(line.sentAt ?? line.createdAt)}
                      </time>
                    </li>
                  ))}
                </ul>
                <p className="border-t border-divider pt-4 text-label font-normal text-tertiary">{t("note")}</p>
              </>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

const Blocked: FC<{ userId: string; complaint: boolean; date: string }> = ({ userId, complaint, date }) => {
  const t = useTranslations("organization.profile.emailsSent");
  const invalidate = useInvalidateManageAccount();
  const [busy, setBusy] = useState(false);
  const unblock = async () => {
    setBusy(true);
    const res = await unblockEmailAddressAction(userId);
    if (res.status === ActionStatus.SUCCESS) {
      showSuccess(t("unblocked"));
      await invalidate(userId);
    } else {
      showActionError(res);
    }
    setBusy(false);
  };
  return (
    <div className="mt-5 flex items-center gap-3.5 rounded-popover bg-mist px-4.5 py-4 max-sm:flex-wrap">
      <Icon icon={MailBlock01Icon} className="size-5.5 shrink-0 text-secondary" />
      <p className="min-w-0 flex-1 text-body text-secondary">{t(complaint ? "complained" : "bounced", { date })}</p>
      <Button type="button" variant="secondary" loading={busy} onClick={() => void unblock()}>{t("unblock")}</Button>
    </div>
  );
};

const Loading: FC = () => {
  const t = useTranslations("common");
  return (
    <div role="status" aria-label={t("states.loadingShort")} className="mt-5">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={`${COLUMNS} border-t border-divider py-3.5`}>
          <div>
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="mt-2 h-3 w-20" />
          </div>
          <Skeleton className="h-6 w-20 rounded-pill" />
          <Skeleton className="ml-auto h-4 w-20 max-sm:hidden" />
        </div>
      ))}
    </div>
  );
};

/** "Today, 8:00", "Yesterday", "Mon, 28 Dec". */
const useWhen = () => {
  const t = useTranslations("organization.profile.emailsSent");
  const time = useTimeFormatter();
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  return (moment: string, near = true): string => {
    const day = parseMoment(moment);
    if (near) {
      const today = new Date();
      if (day.toDateString() === today.toDateString()) return t("today", { time: time(moment) });
      today.setDate(today.getDate() - 1);
      if (day.toDateString() === today.toDateString()) return t("yesterday");
    }
    return formatShortDate(day, { weekday: true, language, dateStyle });
  };
};
