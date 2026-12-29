"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { ErrorState } from "@/components/feedback/ErrorState";

/** The request window when what it is filled from did not load: it opens and says so, rather than not opening. */
export const RequestTimeOffFailed: React.FC<{ error: unknown; onRetry: () => void; onClose: () => void }> = ({
  error,
  onRetry,
  onClose,
}) => {
  const t = useTranslations("leave");
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("request.title")}</DialogTitle>
        </DialogHeader>
        <ErrorState compact error={error} onRetry={onRetry} />
      </DialogContent>
    </Dialog>
  );
};
