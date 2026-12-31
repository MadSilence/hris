"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { File02Icon, SentIcon } from "@hugeicons/core-free-icons";
import { ActionStatus } from "@/components/models/ActionStatus";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { FormError, referenceFor } from "@/components/feedback/FormError";
import { audienceOf, hasAudience, SeeWhoList, SendToField, type SendDraft } from "@/components/modules/forms/send";
import { useDocumentTemplates, useWhoSigns } from "@/components/modules/settings/modules/documentTemplates/hooks";
import { useInvalidateSigning } from "@/components/modules/signing/hooks/useSigning";
import { Combobox } from "@/components/ui/Combobox";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { cn } from "@/lib/cn";
import { isEmail } from "@/lib/email";
import { errorCodes } from "@/lib/errors/codes";
import { showSuccess } from "@/lib/errors/errorToast";
import type { ActionResult } from "@/lib/errors/withActionError";
import { createSendingAction } from "../actions";
import { useSendingAudience } from "../hooks";
import { canBeSigned, guestsOf } from "@/models/documentTemplates";
import { CopyPreview } from "./CopyPreview";

type To = Pick<SendDraft, "everyone" | "userIds" | "filters">;
type Guest = { name: string; email: string };

const NOBODY: To = { everyone: false, userIds: [], filters: [] };
const NO_GUEST: Guest = { name: "", email: "" };

/**
 * One template to many people, each with their own copy to sign. It closes as soon as the server has taken the
 * sending; the copies are made behind it.
 */
export const SendToPeopleDialog: React.FC<{
  onCloseAction: () => void;
  /** "A file already in Documents": the picker takes this window's place. */
  onFileInsteadAction: () => void;
}> = ({ onCloseAction, onFileInsteadAction }) => {
  const t = useTranslations("documentSendings");
  const tForms = useTranslations("formsAnswers");
  const tCommon = useTranslations("common");
  const invalidate = useInvalidateSigning();
  const whoSigns = useWhoSigns();
  const templates = useDocumentTemplates();
  const usable = React.useMemo(
    () => (templates.data ?? []).filter(canBeSigned).sort((a, b) => a.name.localeCompare(b.name)),
    [templates.data],
  );

  const [templateId, setTemplateId] = React.useState<string | null>(null);
  const [to, setTo] = React.useState<To>(NOBODY);
  const [label, setLabel] = React.useState<string | null>(null);
  const [guests, setGuests] = React.useState<Record<string, Guest>>({});
  const [tried, setTried] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [refusal, setRefusal] = React.useState<ActionResult<unknown> | null>(null);
  const [seeingWho, setSeeingWho] = React.useState(false);
  const documentId = React.useId();
  const documentErrorId = React.useId();
  const guestId = React.useId();

  const template = usable.find((x) => x.id === templateId) ?? null;
  const asked = guestsOf(template);
  const chosen = hasAudience(to);
  const audience = audienceOf(to, label);
  const preview = useSendingAudience(audience, chosen);
  const reached = chosen ? preview.data : undefined;
  const count = reached?.count;

  const nobodyRefused = refusal?.code === errorCodes.document.DOCUMENT_SENDING_NOBODY;
  const nobody = !chosen || count === 0;
  const toError = (tried && nobody) || nobodyRefused ? tForms("send.nobody") : null;
  const documentError = templates.isError ? t("send.templatesError") : tried && !template ? t("send.needDocument") : null;
  const guestOf = (key: string) => guests[key] ?? NO_GUEST;
  const guestsRight = asked.every((g) => guestOf(g.key).name.trim() && isEmail(guestOf(g.key).email));

  const dirty = templateId !== null || chosen;
  const discard = useConfirmDiscard({ dirty, busy, onClose: onCloseAction });

  const send = async () => {
    setTried(true);
    if (!template || nobody || !guestsRight || count === undefined) return;
    setBusy(true);
    setRefusal(null);
    const result = await createSendingAction({
      templateId: template.id,
      title: null,
      audience,
      guests: asked.map((g) => ({ key: g.key, name: guestOf(g.key).name.trim(), email: guestOf(g.key).email.trim() })),
    });
    setBusy(false);
    if (result.status !== ActionStatus.SUCCESS) {
      setRefusal(result);
      return;
    }
    showSuccess(t("send.sending", { count: result.data?.total ?? count }));
    void invalidate();
    onCloseAction();
  };

  const setGuest = (key: string, next: Partial<Guest>) => {
    setRefusal(null);
    setGuests((all) => ({ ...all, [key]: { ...NO_GUEST, ...all[key], ...next } }));
  };

  const seeing = seeingWho && reached;

  return (
    <>
      <Dialog open onOpenChange={(next) => !next && discard.requestClose()}>
        <DialogContent
          frame="simple"
          className={cn(seeing ? "gap-6 sm:max-w-[600px]" : "flex h-[calc(100dvh-7rem)] max-h-[min(1000px,calc(100dvh-2rem))] flex-col gap-5 max-sm:h-auto max-sm:p-5 sm:max-w-[1120px]")}
        >
          {seeing ? (
            <SeeWhoList preview={seeing} title={t("send.seeWhoTitle", { count: seeing.count })} onBack={() => setSeeingWho(false)} />
          ) : (
            <>
              <DialogHeader className="shrink-0">
                <DialogTitle>{t("send.title")}</DialogTitle>
                <DialogDescription className="sr-only">{t("send.title")}</DialogDescription>
              </DialogHeader>
              <div className="flex shrink-0 flex-col gap-6 md:min-h-0 md:flex-1 md:shrink md:flex-row">
                <div className="-m-1 flex shrink-0 flex-col gap-6 p-1 md:w-[348px] md:overflow-y-auto">
                  <div className="flex flex-col gap-2">
                    <label htmlFor={documentId} className="text-label font-medium text-primary">
                      {t("send.document")}<RequiredMark />
                    </label>
                    <Combobox
                      id={documentId}
                      options={usable.map((x) => ({ value: x.id, label: x.name, description: whoSigns(x).text }))}
                      value={templateId}
                      onChange={(next) => {
                        setRefusal(null);
                        setTemplateId(next);
                      }}
                      clearable={false}
                      placeholder={t("send.findTemplate")}
                      findLabel={t("send.findTemplate")}
                      emptyLabel={templates.isLoading ? tCommon("states.loading") : usable.length === 0 ? t("send.noTemplates") : t("send.noTemplate")}
                      invalid={Boolean(documentError)}
                      aria-describedby={documentError ? documentErrorId : undefined}
                      footer={{ label: t("send.fileInstead"), onSelect: onFileInsteadAction, icon: <Icon icon={File02Icon} size="sm" /> }}
                    />
                    {documentError ? (
                      <FieldError id={documentErrorId} className="mt-0">{documentError}</FieldError>
                    ) : template?.published ? (
                      <p className="text-label font-normal text-tertiary">
                        {t("send.signersAndDays", { signers: whoSigns(template).text, count: template.published.envelopeExpiryDays })}
                      </p>
                    ) : null}
                  </div>

                  {asked.map((g) => {
                    const who = g.label?.trim() || t("send.guest");
                    const guest = guestOf(g.key);
                    const nameError = tried && !guest.name.trim() ? t("send.needGuestName") : null;
                    const emailError = tried && !isEmail(guest.email) ? t("send.needGuestEmail") : null;
                    return (
                      <div key={g.key} role="group" aria-labelledby={`${guestId}-${g.key}`} className="flex flex-col gap-2">
                        <p id={`${guestId}-${g.key}`} className="text-label font-medium text-primary">{who}</p>
                        <Input
                          value={guest.name}
                          onChange={(e) => setGuest(g.key, { name: e.target.value })}
                          placeholder={t("send.namePlaceholder")}
                          aria-label={t("send.guestName", { who })}
                          aria-invalid={Boolean(nameError) || undefined}
                        />
                        <FieldError className="mt-0">{nameError}</FieldError>
                        <Input
                          type="email"
                          value={guest.email}
                          onChange={(e) => setGuest(g.key, { email: e.target.value })}
                          placeholder={t("send.emailPlaceholder")}
                          aria-label={t("send.guestEmail", { who })}
                          aria-invalid={Boolean(emailError) || undefined}
                        />
                        <FieldError className="mt-0">{emailError}</FieldError>
                        <p className="text-label font-normal text-tertiary">{t("send.guestHint")}</p>
                      </div>
                    );
                  })}

                  <SendToField
                    stacked
                    value={to}
                    onChange={(next) => {
                      setRefusal(null);
                      setTo(next);
                    }}
                    onLabel={setLabel}
                    preview={reached}
                    previewLoading={preview.isFetching}
                    previewError={preview.isError ? preview.error.message : null}
                    onSeeWho={() => setSeeingWho(true)}
                    error={toError}
                    countText={t.rich("send.getIt", { count: count ?? 0, b: (chunks) => <b className="font-semibold text-primary">{chunks}</b> })}
                  />
                </div>
                <CopyPreview template={template} audience={reached} />
              </div>
              {refusal && !nobodyRefused && (
                <FormError message={refusal.errorMessage} reference={referenceFor(refusal.errorMessage, refusal.requestId, refusal.code)} />
              )}
              <DialogFooter className="shrink-0">
                <DialogCancel onClick={discard.requestClose}>{tCommon("actions.cancel")}</DialogCancel>
                <Button type="button" onClick={() => void send()} loading={busy || (chosen && count === undefined && preview.isFetching)}>
                  <Icon icon={SentIcon} size="sm" />
                  {t("send.submit", { count: count ?? 0 })}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
};
