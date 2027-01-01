"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeft02Icon, ArrowTurnBackwardIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import PageTitle from "@/components/layout/PageTitle";
import { useClearNotifications, useMoveNotificationsBack } from "@/components/modules/notifications/hooks/useNotificationMutations";
import { useNotificationPages } from "@/components/modules/notifications/hooks/useNotifications";
import { showError } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import type { Notification } from "@/models/notifications";
import { INBOX_HREF } from "@/lib/navigation/inboxHrefs";
import { UpdateDays, UpdateDaysSkeleton } from "./UpdateDays";

/** Everything cleared or answered. What only told something can go back; an answered question has nothing left to do. */
export const HistoryContainer: React.FC = () => {
  const t = useTranslations("notifications");
  const pages = useNotificationPages("history");
  const moveBack = useMoveNotificationsBack();
  const clear = useClearNotifications();

  const move = async ({ id }: Notification) => {
    try {
      await moveBack.mutateAsync([id]);
      showUndoToast({ message: t("inbox.moved"), onUndo: () => clear.mutateAsync([id]).catch(showError) });
    } catch (error) {
      showError(error);
    }
  };

  let body: React.ReactNode;
  if (pages.isLoading) body = <UpdateDaysSkeleton />;
  else if (pages.error && !pages.data) {
    body = <ErrorState error={pages.error} title={t("inbox.error.title")} message={t("inbox.error.line")} onRetry={() => void pages.refetch()} />;
  } else if (!pages.data?.pages.some((page) => page.items.length > 0)) {
    body = <EmptyState scene="history" title={t("inbox.historyEmpty.title")} description={t("inbox.historyEmpty.line")} />;
  } else {
    body = (
      <UpdateDays
        pages={pages}
        action={(n) => (n.outcome ? undefined : { label: t("inbox.moveToInbox"), icon: ArrowTurnBackwardIcon, onClick: () => void move(n) })}
      />
    );
  }

  return (
    <div className="flex max-w-[900px] flex-col gap-6">
      <header className="flex items-center gap-6 max-md:gap-3">
        <Link
          href={INBOX_HREF}
          aria-label={t("inbox.title")}
          className="flex size-9 shrink-0 items-center justify-center rounded-pill border border-field bg-card text-primary outline-none hover:bg-subtle focus-visible:shadow-focus"
        >
          <Icon icon={ArrowLeft02Icon} size="sm" />
        </Link>
        <PageTitle>{t("inbox.history")}</PageTitle>
      </header>
      {body}
    </div>
  );
};
