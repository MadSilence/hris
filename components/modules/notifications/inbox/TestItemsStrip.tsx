"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { useDeleteTestItems } from "@/components/modules/notifications/hooks/useNotificationMutations";
import type { TestRunItems } from "@/models/notifications";

/** What the reader's own test run of a flow left in their inbox, and the way to be rid of it. */
export const TestItemsStrip: React.FC<{ run: TestRunItems }> = ({ run }) => {
  const t = useTranslations("notifications");
  const remove = useDeleteTestItems();
  const [asking, setAsking] = React.useState(false);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-record-band bg-subtle py-3 pr-3 pl-4.5">
      <p className="min-w-0 text-body text-secondary">
        {t("inbox.testItems.line", { count: run.count, named: run.flowName ? "yes" : "no", flow: run.flowName ?? "" })}
      </p>
      <Button type="button" variant="secondary" size="sm" onClick={() => setAsking(true)}>
        <Icon icon={Delete02Icon} size="sm" />
        {t("inbox.testItems.delete")}
      </Button>
      <ConfirmActionModal
        isOpen={asking}
        destructive
        title={t("inbox.testItems.confirmTitle")}
        description={t("inbox.testItems.confirmLine", { count: run.count })}
        confirmLabel={t("inbox.testItems.confirm")}
        onCancelAction={() => setAsking(false)}
        onRunAction={async () => {
          try {
            await remove.mutateAsync(run.automationId);
          } catch (error) {
            return messageForError(error);
          }
          setAsking(false);
          showSuccess(t("inbox.testItems.deleted"));
          return null;
        }}
      />
    </div>
  );
};
