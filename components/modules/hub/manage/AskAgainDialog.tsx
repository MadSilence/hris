"use client";

import { reasonOf } from "@/lib/errors/errorMessages";
import * as React from "react";
import { useTranslations } from "next-intl";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Label } from "@/components/desact/label";
import { DatePicker } from "@/components/ui/DatePicker";
import { isoToday } from "@/lib/date";
import { askHubPageAgainAction } from "../actions";
import { unwrapAction } from "@/lib/errors/unwrapAction";

/**
 * "Ask everyone to agree again?" — its own action, never a side effect of publishing: everyone in the page's audience
 * is asked about the text they see now, agreements given so far stay on record. The date is optional, empty at first.
 */
export const AskAgainDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pageId: string;
  pageTitle: string;
  onAsked: () => void;
}> = ({ open, onOpenChange, pageId, pageTitle, onAsked }) => {
  const t = useTranslations("hub");
  const [agreeBy, setAgreeBy] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setAgreeBy(null);
    setError(null);
  }, [open]);

  const ask = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      unwrapAction(await askHubPageAgainAction({ id: pageId, agreeBy }));
      onOpenChange(false);
      onAsked();
    } catch (failure) {
      setError(reasonOf(failure) ?? t("agreed.askAgainFailed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent frame="simple">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void ask();
          }}
        >
          <DialogHeader>
            <DialogTitle>{t("agreed.askAgainTitle")}</DialogTitle>
            <DialogDescription>{t("agreed.askAgainLine", { page: pageTitle })}</DialogDescription>
          </DialogHeader>
          <div className="mt-5 flex flex-col gap-2">
            <Label htmlFor="hub-ask-again-by">{t("editor.agreeBy")}</Label>
            <DatePicker
              id="hub-ask-again-by"
              value={agreeBy ?? ""}
              onChange={(v) => setAgreeBy(v || null)}
              min={isoToday()}
              ariaLabel={t("editor.agreeBy")}
              clearable
            />
            {error && <InlineAlert tone="declined" title={error} />}
          </div>
          <DialogFooter className="mt-7">
            <DialogCancel disabled={busy} onClick={() => onOpenChange(false)}>
              {t("actions.cancel")}
            </DialogCancel>
            <Button type="submit" loading={busy}>
              {t("agreed.askAgain")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
