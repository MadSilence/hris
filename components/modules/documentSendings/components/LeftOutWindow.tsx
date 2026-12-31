"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { DocumentSendingDTO } from "@/api/modules/documentSendings/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useSendingRecipients } from "../hooks";
import { LeftOutRow } from "./LeftOutRow";
import { LoadMore } from "@/components/ui/LoadMore";

/** Who did not get the document, and why; what is missing is filled in right here. */
export const LeftOutWindow: React.FC<{
  sending: Pick<DocumentSendingDTO, "id" | "mayManage" | "status" | "skipped">;
  onClose: () => void;
}> = ({ sending, onClose }) => {
  const t = useTranslations("documentSendings");
  const people = useSendingRecipients(sending.id, "SKIPPED", "");
  const rows = people.data?.pages.flatMap((page) => page.rows) ?? [];
  const count = people.data?.pages[0]?.total ?? sending.skipped;
  const title = count === 0 ? t("leftOut.everybodyGotIt") : t("notice.short", { count });
  const { fetchNextPage } = people;
  const more = React.useCallback(() => void fetchNextPage(), [fetchNextPage]);

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent frame="simple" className="gap-5 max-sm:p-5 sm:max-w-[640px]">
        <DialogHeader className="pr-10">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">{title}</DialogDescription>
        </DialogHeader>
        {people.isError ? (
          <ErrorState compact error={people.error} title={t("page.error")} onRetry={() => void people.refetch()} />
        ) : people.isLoading ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-9 w-full" />)}
          </div>
        ) : (
          <div className="min-w-0">
            <ul className="flex flex-col">
              {rows.map((row) => <LeftOutRow key={row.id} sending={sending} row={row} />)}
            </ul>
            {people.hasNextPage && <LoadMore label={t("leftOut.loadMore")} busy={people.isFetchingNextPage} onReach={more} />}
          </div>
        )}
        <DialogFooter>
          <Button type="button" onClick={onClose}>{t("leftOut.done")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
