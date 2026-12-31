"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useInvalidateSigning } from "@/components/modules/signing/hooks/useSigning";
import { showActionError } from "@/lib/errors/errorToast";
import { dismissSendingAction } from "../actions";
import { useNotDelivered } from "../hooks";
import { leftOutHref } from "../lib/sendingLinks";
import { NoticeLine } from "./NoticeLine";

/** What the reader sent and somebody did not get: a line for each, until everybody has it or the line is cleared. */
export const NotDeliveredNotice: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const t = useTranslations("documentSendings.notice");
  const items = useNotDelivered(enabled);
  const invalidate = useInvalidateSigning();
  const [clearing, setClearing] = React.useState<string | null>(null);

  const clear = async (id: string) => {
    setClearing(id);
    const result = await dismissSendingAction(id);
    if (result.status === ActionStatus.SUCCESS) await invalidate();
    else showActionError(result);
    setClearing(null);
  };

  if (!enabled || !items.data?.length) return null;
  return (
    <div className="flex flex-col gap-2">
      {items.data.map((item) => (
        <NoticeLine
          key={item.sendingId}
          action={
            <Link href={leftOutHref(item.sendingId)} className="rounded-control outline-none hover:underline focus-visible:shadow-focus">
              {t("seeWho")}
            </Link>
          }
          onClear={{ label: t("clear", { document: item.title }), onClick: () => void clear(item.sendingId), busy: clearing === item.sendingId }}
        >
          {t("text", { count: item.skipped, document: item.title })}
        </NoticeLine>
      ))}
    </div>
  );
};
