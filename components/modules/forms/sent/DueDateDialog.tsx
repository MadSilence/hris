"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Label } from "@/components/desact/label";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { FormError } from "@/components/feedback/FormError";
import { DatePicker } from "@/components/ui/DatePicker";
import { isoToday } from "@/lib/date";

/** Asks for the day a sent form closes itself. Mounted while open. */
export const DueDateDialog: FC<{
  title: string;
  description: string;
  submitLabel: string;
  /** What the field opens with; empty when the day has to be picked anew. */
  initial: string;
  /** Resolves to the refusal to show, or null when done. */
  onSubmit: (dueOn: string) => Promise<string | null>;
  onClose: () => void;
}> = ({ title, description, submitLabel, initial, onSubmit, onClose }) => {
  const t = useTranslations("forms");
  const tCommon = useTranslations("common");
  const [dueOn, setDueOn] = useState(initial);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setTried(true);
    if (!dueOn || busy) return;
    setBusy(true);
    const refusal = await onSubmit(dueOn);
    setBusy(false);
    setError(refusal);
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="sending-due">{t("sent.dueDialog.label")}<RequiredMark /></Label>
            <DatePicker id="sending-due" value={dueOn} onChange={setDueOn} min={isoToday()} withWeekday clearable={false} />
            <FieldError>{tried && !dueOn ? t("sent.dueDialog.required") : null}</FieldError>
          </div>
          <FormError message={error} />
          <DialogFooter>
            <DialogCancel onClick={onClose}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" loading={busy}>{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
