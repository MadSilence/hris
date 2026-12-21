"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { FileImportIcon, InformationCircleIcon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { Icon } from "@/components/desact/icon";
import { Label } from "@/components/desact/label";
import { Textarea } from "@/components/desact/textarea";
import { FieldError } from "@/components/desact/field-error";
import { FormError } from "@/components/feedback/FormError";
import { DatePicker } from "@/components/ui/DatePicker";
import { PeoplePicker } from "@/components/modules/automations/settings";
import { useUser } from "@/components/hooks/useUser/useUser";
import type { RecipientSpec } from "@/models/automations";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showSuccess } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import type { DocumentRequestPayload } from "@/api/modules/signing/dto";
import { requestDocumentsAction, withdrawRequestsAction } from "../actions";
import { OptionalMark } from "@/components/ui/RequiredLabel";

/** The field offers "The person" above People, and no roles: a request is uploaded by one person. */
const WHO_CATALOG = { recipientKinds: ["PERSON" as const], roles: [] };

const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** What a file is called in a sentence — "your passport": its category, or its name without the extension. */
const whatOf = (d: DocumentDTO) => (d.categoryName ?? d.name.replace(/\.[^.]+$/, "")).toLowerCase();

const isFlagged = (d: DocumentDTO) => d.expiryState === "EXPIRING" || d.expiryState === "EXPIRED";

/**
 * Request the new one for one file: who uploads, a due date and a note written from the file until the reader edits
 * it; the toast's Undo withdraws it. One uploader, picked as a single chip ("The person" first, then People).
 * Requesting documents in general is `RequestDocumentsWindow`.
 */
export function RequestDocumentsDialog({
  open,
  person,
  replacing,
  onCloseAction,
  onSentAction,
}: {
  open: boolean;
  person: { id: string; name: string };
  /** The one file whose new copy is asked for. */
  replacing: DocumentDTO;
  onCloseAction: () => void;
  onSentAction: () => void;
}) {
  const t = useTranslations("signing");
  const shortDates = useShortDates();
  // Who uploads: the person by default; null once the chip is removed, and then the field asks for someone.
  const [uploaderId, setUploaderId] = React.useState<string | null>(person.id);
  const [whoError, setWhoError] = React.useState<string | null>(null);
  const otherUploaderId = uploaderId && uploaderId !== person.id ? uploaderId : "";
  const { data: uploaderUser } = useUser(otherUploaderId);
  const [due, setDue] = React.useState("");
  const [noteEdited, setNoteEdited] = React.useState(false);
  const [noteText, setNoteText] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const firstName = firstNameOf(person.name);

  // The note follows the file until the reader writes their own.
  const suggested =
    replacing.expiresOn && isFlagged(replacing)
      ? replacing.expiryState === "EXPIRED"
        ? t("requests.noteExpired", { what: whatOf(replacing), date: shortDates.date(replacing.expiresOn) })
        : t("requests.noteExpires", { what: whatOf(replacing), date: shortDates.date(replacing.expiresOn) })
      : t("requests.noteDefault");
  const note = noteEdited ? noteText : suggested;

  const uploaderFirst = otherUploaderId ? firstNameOf(uploaderUser?.firstName ?? "") || firstName : firstName;
  const whoValue: RecipientSpec[] = uploaderId ? [{ kind: "USER", userId: uploaderId }] : [];

  const submit = async () => {
    const base = {
      userIds: [person.id],
      note: note.trim() || null,
      dueDate: due || null,
      uploaderId: otherUploaderId || null,
    };
    const payload: DocumentRequestPayload = {
      ...base,
      categoryId: replacing.categoryId,
      folderId: replacing.folderId,
      title: replacing.categoryName ?? replacing.name,
      replacesDocumentId: replacing.id,
    };
    if (!uploaderId) {
      setWhoError(t("requests.needWho"));
      return;
    }
    setBusy(true);
    setFormError(null);
    const r = await requestDocumentsAction([payload]);
    setBusy(false);
    if (r.status !== ActionStatus.SUCCESS || !r.data) {
      setFormError(r.errorMessage ?? null);
      return;
    }
    const taskIds = r.data.taskIds;
    // Who it went to, with Undo. A refused withdrawal is the ordinary error card.
    showUndoToast({
      message: t("requests.sentTo", { name: uploaderFirst }),
      onUndo: async () => {
        const back = await withdrawRequestsAction(taskIds);
        onSentAction();
        if (back.status !== ActionStatus.SUCCESS) throw new Error(back.errorMessage ?? undefined);
        showSuccess(t("requests.withdrawnToast"));
      },
    });
    onSentAction();
  };

  // Asking is an act, not a save: leaving with something changed only offers to discard it.
  const dirty = uploaderId !== person.id || due !== "" || noteEdited;
  const discard = useConfirmDiscard({ dirty, busy, onClose: onCloseAction });

  return (
    <>
    <Dialog open={open} onOpenChange={(next) => !next && discard.requestClose()}>
      <DialogContent size="md">
        <DialogHeader className="min-w-0">
          <DialogTitle>{t("requests.newOne")}</DialogTitle>
          <DialogDescription className="truncate">
            {replacing.expiresOn
              ? t("requests.fileExpires", { name: replacing.name, date: shortDates.date(replacing.expiresOn) })
              : replacing.name}
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex min-w-0 flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="request-who">{t("requests.who")}</Label>
            <PeoplePicker
              id="request-who"
              chip="avatar"
              mode="single"
              catalog={WHO_CATALOG}
              value={whoValue}
              invalid={Boolean(whoError)}
              roleHint={(r) => (r.kind === "PERSON" ? person.name : undefined)}
              onChange={(next) => {
                const pick = next[0];
                setWhoError(null);
                // "The person" is stored as the person themselves, so the chip reads their name.
                setUploaderId(!pick ? null : pick.kind === "PERSON" ? person.id : (pick.userId ?? null));
              }}
            />
            <FieldError>{whoError}</FieldError>
          </div>
          <div className="flex w-[250px] max-w-full flex-col gap-1.5">
            <Label htmlFor="request-due">
              {t("requests.dueBy")}<OptionalMark />
            </Label>
            <DatePicker id="request-due" value={due} onChange={setDue} placeholder={t("requests.noDue")} />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="request-note">{t("requests.note")}<OptionalMark /></Label>
            <Textarea
              id="request-note"
              className="h-[72px] min-h-[72px]"
              value={note}
              onChange={(e) => {
                setNoteEdited(true);
                setNoteText(e.target.value);
              }}
            />
          </div>
          <FormError message={formError} />
          <DialogFooter className="items-center gap-4 sm:justify-between">
            <p className={cn("flex max-w-[276px] items-start gap-2 text-hint text-tertiary")}>
              <Icon icon={InformationCircleIcon} size="sm" className="mt-px" />
              {t("requests.hintThey", { name: uploaderFirst })}
            </p>
            <div className="flex flex-none gap-2">
              <DialogCancel onClick={discard.requestClose}>
                {t("requests.cancel")}
              </DialogCancel>
              <Button type="submit" loading={busy}>
                <Icon icon={FileImportIcon} size="sm" />
                {t("requests.send")}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
}
