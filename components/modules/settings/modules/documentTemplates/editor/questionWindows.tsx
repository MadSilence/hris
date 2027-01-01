"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import type { TemplateImpact } from "@/models/documentTemplates";
import { useTemplateImpact } from "../hooks";
import { listInSentence } from "@/lib/listInSentence";

/** Everything that sends the template and would be paused with it. */
export const flowsOf = (impact: TemplateImpact | undefined): number =>
  impact ? impact.automations.length + impact.processTemplates.length + impact.legalEntities.length + impact.tasks : 0;

export const PublishWindow: React.FC<{ onPublish: (note: string | null) => Promise<string | null>; onClose: () => void }> = ({ onPublish, onClose }) => {
  const t = useTranslations("documentTemplates.publish");
  const id = React.useId();
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [refusal, setRefusal] = React.useState<string | null>(null);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setRefusal(await onPublish(note.trim() || null));
    setBusy(false);
  };
  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent frame="simple">
        <form onSubmit={(event) => void submit(event)}>
          <DialogHeader>
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{t("hint")}</DialogDescription>
          </DialogHeader>
          <div className="mt-5 flex flex-col gap-2">
            <Label htmlFor={id}>
              {t("note")}
            </Label>
            <Textarea id={id} rows={2} maxLength={500} placeholder={t("notePlaceholder")} value={note} onChange={(event) => setNote(event.currentTarget.value)} />
          </div>
          <FormError message={refusal} />
          <DialogFooter className="mt-6">
            <DialogCancel />
            <Button type="submit" loading={busy}>
              {t("confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const FLOWS_NAMED = 3;

/** Archive and delete, each with the flows that would be paused. */
export const LeaveWindow: React.FC<{ kind: "archive" | "delete"; id: string; name: string; onRun: () => Promise<string | null>; onClose: () => void }> = ({
  kind,
  id,
  name,
  onRun,
  onClose,
}) => {
  const t = useTranslations("documentTemplates");
  const impact = useTemplateImpact(id, true);
  const flows = flowsOf(impact.data);
  const named = [...(impact.data?.automations ?? []), ...(impact.data?.processTemplates ?? []).map((one) => one.name)].slice(0, FLOWS_NAMED);
  const names = listInSentence(flows > named.length ? [...named, t("archive.moreFlows", { count: flows - named.length })] : named, "conjunction", useLocale());
  return (
    <ConfirmActionModal
      isOpen
      frame="simple"
      title={t(`${kind}.title`, { name })}
      description={t(`${kind}.hint`)}
      confirmLabel={t(`${kind}.confirm`)}
      destructive={kind === "delete"}
      confirmDisabled={impact.isLoading}
      onCancelAction={onClose}
      onRunAction={onRun}
    >
      {impact.isError && !impact.data && <p className="text-body font-medium text-primary">{t("archive.flowsUnchecked")}</p>}
      {flows > 0 && <p className="text-body font-medium text-primary">{t("archive.flows", { count: flows, names: named.length > 0 ? names : "none" })}</p>}
    </ConfirmActionModal>
  );
};
