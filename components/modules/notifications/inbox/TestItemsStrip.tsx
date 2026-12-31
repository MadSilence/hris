"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useInvalidateNotifications } from "@/components/modules/notifications/hooks/useNotifications";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { TestRunItems } from "@/models/notifications";

/** What the reader's own test run of a flow left in their inbox, and the way to be rid of it. */
export const TestItemsStrip: React.FC<{ run: TestRunItems }> = ({ run }) => {
  const t = useTranslations("notifications");
  const { userId } = useCurrentUser();
  const invalidate = useInvalidateNotifications();
  const [sending, setSending] = React.useState(false);
  const remove = async () => {
    // A flow not saved yet has no id: its items are held under their tester.
    const targetId = run.automationId ?? userId;
    if (!targetId) return;
    setSending(true);
    await holdWithUndo({ kind: "TEST_ITEMS_DELETE", targetId, message: t("inbox.testItems.deleted"), invalidate });
    setSending(false);
  };
  if (run.leaving) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-record-band bg-subtle py-3 pr-3 pl-4.5">
      <p className="min-w-0 text-body text-secondary">
        {t("inbox.testItems.line", { count: run.count, named: run.flowName ? "yes" : "no", flow: run.flowName ?? "" })}
      </p>
      <Button type="button" variant="secondary" size="sm" disabled={sending} onClick={() => void remove()}>
        <Icon icon={Delete02Icon} size="sm" />
        {t("inbox.testItems.delete")}
      </Button>
    </div>
  );
};
