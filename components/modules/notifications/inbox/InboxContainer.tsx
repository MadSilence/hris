"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { HistoryIcon, Settings01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { useIsMobile } from "@/components/desact/use-mobile";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import PageTitle from "@/components/layout/PageTitle";
import type { InboxView } from "@/api/modules/userSettings/dto";
import { useSaveUserSettings } from "@/components/hooks/useSaveUserSettings";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { useDeck } from "@/components/modules/waiting/hooks/useDeck";
import {
  useClearInboxDay,
  useClearNotifications,
  useMoveNotificationsBack,
} from "@/components/modules/notifications/hooks/useNotificationMutations";
import { useNotificationPages } from "@/components/modules/notifications/hooks/useNotifications";
import { useAnswersHeld } from "@/components/modules/waiting/lib/answersHeld";
import { showError } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import type { InboxDay, Notification } from "@/models/notifications";
import { INBOX_HISTORY_HREF, INBOX_SETTINGS_HREF } from "@/lib/navigation/inboxHrefs";
import { TestItemsStrip } from "./TestItemsStrip";
import { UpdateDays, UpdateDaysSkeleton } from "./UpdateDays";
import { WaitingPanel, WaitingPanelSkeleton } from "./WaitingPanel";

/** The inbox: what waits on the reader beside what happened. */
export const InboxContainer: React.FC = () => {
  const t = useTranslations("notifications");
  const phone = useIsMobile();
  const settings = useUserSettings();
  const save = useSaveUserSettings();
  const [picked, setPicked] = React.useState<InboxView | null>(null);
  const view = picked ?? settings.data?.inboxView ?? "LIST";
  const waiting = useDeck(!useAnswersHeld());
  const updates = useNotificationPages("updates");
  const clear = useClearNotifications();
  const clearDay = useClearInboxDay();
  const moveBack = useMoveNotificationsBack();

  const putBack = (ids: string[]) => moveBack.mutateAsync(ids).catch(showError);
  const onClear = async ({ id }: Notification) => {
    try {
      await clear.mutateAsync([id]);
      showUndoToast({ message: t("inbox.cleared"), onUndo: () => putBack([id]) });
    } catch (error) {
      showError(error);
    }
  };
  const onClearDay = async (day: InboxDay) => {
    try {
      const ids = await clearDay.mutateAsync(day);
      if (ids.length > 0) showUndoToast({ message: t("inbox.clearedMany", { count: ids.length }), onUndo: () => putBack(ids) });
    } catch (error) {
      showError(error);
    }
  };
  const onView = (next: InboxView) => {
    setPicked(next);
    // Kept for this person; a save that fails only loses the choice.
    save.mutate({ inboxView: next }, { onError: () => undefined });
  };

  const waitingError = waiting.error && !waiting.waiting ? waiting.error : null;
  const updatesError = updates.error && !updates.data ? updates.error : null;
  const loading = waiting.loading || updates.isLoading;
  const noUpdates = !updates.data?.pages.some((page) => page.items.length > 0);
  const [answering, setAnswering] = React.useState(false);
  const nothing = !loading && noUpdates && waiting.deck.length === 0 && !answering;

  let body: React.ReactNode;
  if (waitingError || updatesError) {
    body = (
      <ErrorState
        error={waitingError ?? updatesError}
        title={t("inbox.error.title")}
        message={t("inbox.error.line")}
        onRetry={() => {
          void waiting.refetch();
          void updates.refetch();
        }}
      />
    );
  } else if (nothing) {
    body = <EmptyState scene="all-caught-up" title={t("inbox.empty.title")} description={t("inbox.empty.line")} />;
  } else {
    body = (
      <>
        {waiting.waiting?.testRuns?.map((run) => <TestItemsStrip key={run.automationId ?? "unsaved"} run={run} />)}
        <div className="grid grid-cols-1 items-start gap-8 @min-[1040px]/page:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          {waiting.loading ? <WaitingPanelSkeleton /> : (
            <WaitingPanel waiting={waiting} view={view} onView={onView} phone={phone} onAnswering={setAnswering} />
          )}
          <div className="min-w-0 @min-[1040px]/page:pt-5">
            {updates.isLoading ? <UpdateDaysSkeleton /> : (
              <UpdateDays
                pages={updates}
                action={(n) => ({ label: t("inbox.clear"), icon: Tick02Icon, onClick: () => void onClear(n) })}
                onClearDay={(day) => void onClearDay(day)}
              />
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* On a phone the bar over the page has the title and both links. */}
      <header className="flex items-center gap-4 max-md:hidden">
        <PageTitle className="mr-auto">{t("inbox.title")}</PageTitle>
        <Button asChild variant="ghost" className="text-secondary">
          <Link href={INBOX_HISTORY_HREF}>
            <Icon icon={HistoryIcon} size="sm" className="size-4.5" />
            {t("inbox.history")}
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href={INBOX_SETTINGS_HREF}>
            <Icon icon={Settings01Icon} size="sm" className="size-4.5" />
            {t("inbox.settings")}
          </Link>
        </Button>
      </header>
      {body}
    </div>
  );
};
