"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SentIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { FormError, referenceFor } from "@/components/feedback/FormError";
import { DatePicker } from "@/components/ui/DatePicker";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import type { ActionResult } from "@/lib/errors/withActionError";
import { isoToday } from "@/lib/date";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { FormPerson } from "@/models/forms";
import { brokenFields, MessageField } from "@/components/modules/textfields";
import { useInvalidateForms } from "../hooks";
import { FormPicker, type PickedForm } from "./FormPicker";
import { SeeWhoList } from "./SeeWhoList";
import { SendToField } from "./SendToField";
import { useAudiencePreview } from "./useAudiencePreview";
import {
  audienceOf,
  buildSendRequest,
  emptyDraft,
  firstNameOf,
  hasAudience,
  MESSAGE_MAX,
  sameSendDraft,
  sendProblem,
  type SendDraft,
} from "./sendDraft";

/** The code the server answers when the audience reaches nobody; it is the To field's own error. */
const SEND_NOBODY = "FO00011";

const SendWindow: React.FC<{
  form: PickedForm;
  person: FormPerson | null | undefined;
  onPickAnother: (() => void) | null;
  onDone: () => void;
  onCancel: () => void;
  /** Whether closing now would lose anything. */
  onChanged: (changed: boolean) => void;
}> = ({ form, person, onPickAnother, onDone, onCancel, onChanged }) => {
  const t = useTranslations("formsAnswers");
  const tCommon = useTranslations("common");
  const invalidate = useInvalidateForms();
  const [draft, setDraft] = React.useState<SendDraft>(() => emptyDraft(person));
  const [label, setLabel] = React.useState<string | null>(null);
  const [tried, setTried] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [refusal, setRefusal] = React.useState<ActionResult<unknown> | null>(null);
  const [seeingWho, setSeeingWho] = React.useState(false);
  const today = isoToday();
  const messageId = React.useId();
  const dueId = React.useId();

  const audience = audienceOf(draft, label);
  const preview = useAudiencePreview(audience, hasAudience(draft));
  const count = hasAudience(draft) ? preview.data?.count : undefined;

  const problem = sendProblem(draft, today) ?? (count === 0 ? "nobody" : null);
  const fields = hasAudience(draft) ? (preview.data?.fields ?? null) : null;
  const holes = brokenFields(draft.message, fields).length > 0;
  const onePerson = !draft.everyone && draft.userIds.length === 1 && draft.filters.length === 0;
  const nobodyRefused = refusal?.code === SEND_NOBODY;
  const toError = (tried && problem === "nobody") || nobodyRefused ? t("send.nobody") : null;
  const dueError = tried && problem === "pastDue" ? t("send.pastDue") : null;
  const messageError = problem === "messageTooLong" ? t("send.messageTooLong", { max: MESSAGE_MAX }) : null;

  const change = (next: Partial<SendDraft>) => {
    setRefusal(null);
    setDraft((d) => ({ ...d, ...next }));
  };
  const onLabel = React.useCallback((next: string | null) => setLabel(next), []);

  const send = async () => {
    setTried(true);
    if (problem || holes || count === undefined) return;
    const only = count === 1 ? firstNameOf(preview.data?.people[0]) : null;
    setBusy(true);
    try {
      const held = await holdWithUndo({
        kind: "FORM_SEND",
        targetId: form.id,
        payload: buildSendRequest(draft, label) as unknown as Record<string, unknown>,
        message: only ? t("send.sentOne", { name: only }) : t("send.sentMany", { count }),
        invalidate,
        quietRefusal: true,
        onRefused: setRefusal,
      });
      if (held) onDone();
    } finally {
      setBusy(false);
    }
  };

  const shownRefusal = refusal && !nobodyRefused ? refusal : null;

  const changed = !sameSendDraft(draft, emptyDraft(person));
  React.useEffect(() => onChanged(changed), [changed, onChanged]);

  if (seeingWho && preview.data) return <SeeWhoList preview={preview.data} onBack={() => setSeeingWho(false)} />;

  return (
    <>
      <DialogHeader className="pr-10">
        <DialogTitle className="truncate">{t("send.title", { name: form.name })}</DialogTitle>
        <DialogDescription className="sr-only">{t("send.title", { name: form.name })}</DialogDescription>
      </DialogHeader>

      <SendToField
        value={draft}
        onChange={(to) => change(to)}
        onLabel={onLabel}
        preview={hasAudience(draft) ? preview.data : undefined}
        previewLoading={preview.isFetching}
        previewError={preview.isError ? preview.error.message : null}
        onSeeWho={() => setSeeingWho(true)}
        error={toError}
      />

      <div className="flex flex-col gap-2">
        <label htmlFor={dueId} className="text-label font-medium text-primary">
          {t("send.dueBy")}
          <OptionalMark />
        </label>
        <DatePicker
          id={dueId}
          className="w-[250px]"
          value={draft.dueOn}
          onChange={(dueOn) => change({ dueOn })}
          min={today}
          clearable
          withWeekday
          invalid={Boolean(dueError)}
          placeholder={t("send.pickDate")}
        />
        <FieldError className="mt-0">{dueError}</FieldError>
      </div>

      <div className="flex flex-col gap-2">
        <label id={messageId} className="text-label font-medium text-primary">
          {t("send.message")}
          <OptionalMark />
        </label>
        <MessageField
          aria-labelledby={messageId}
          readers={onePerson ? "one" : "people"}
          coverage={fields}
          value={draft.message}
          error={messageError}
          onChange={(message) => change({ message })}
          placeholder={t("send.messagePlaceholder")}
        />
      </div>

      <label className="flex cursor-pointer items-start gap-2.5">
        <Checkbox className="mt-px" checked={draft.anonymous} onCheckedChange={(v) => change({ anonymous: v === true })} />
        <span className="flex flex-col">
          <span className="text-body font-medium text-primary">{t("send.anonymous")}</span>
          <span className="text-hint text-tertiary">{t("send.anonymousHint")}</span>
        </span>
      </label>

      {shownRefusal && (
        <FormError message={shownRefusal.errorMessage} reference={referenceFor(shownRefusal.errorMessage, shownRefusal.requestId, shownRefusal.code)} />
      )}

      <DialogFooter className="items-center sm:justify-between">
        <div>
          {onPickAnother && (
            <Button type="button" variant="ghost" onClick={onPickAnother}>
              {t("send.otherForm")}
            </Button>
          )}
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <DialogCancel onClick={onCancel}>
            {tCommon("actions.cancel")}
          </DialogCancel>
          <Button
            type="button"
            onClick={() => void send()}
            loading={busy || (preview.isFetching && count === undefined && hasAudience(draft))}
            loadingLabel={t("send.sending")}
          >
            <Icon icon={SentIcon} size="sm" />
            {t("send.submit", { count: count ?? 0 })}
          </Button>
        </div>
      </DialogFooter>
    </>
  );
};

/**
 * Send a form: who gets it, an optional due date and message, anonymous or not. Without a form it first asks which
 * one; `person` starts "To" with them. Sending is held on the server with Undo; a refusal stays in the window.
 */
export function SendFormDialog({
  open,
  onOpenChange,
  form,
  person,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: { id: string; name: string; questionCount: number } | null;
  person?: FormPerson | null;
}) {
  const [picked, setPicked] = React.useState<PickedForm | null>(null);
  // A new opening starts clean: nothing from the last one is kept.
  const [round, setRound] = React.useState(0);
  React.useEffect(() => {
    if (open) {
      setPicked(null);
      setRound((r) => r + 1);
    }
  }, [open]);

  const chosen = form ?? picked;
  const close = () => onOpenChange(false);

  // A filled window asks before it closes. The question offers no Save: that would send the form.
  const [asking, setAsking] = React.useState(false);
  const left = React.useRef(false);
  const onChanged = React.useCallback((changed: boolean) => {
    left.current = changed;
  }, []);
  const requestClose = () => {
    if (chosen && left.current) setAsking(true);
    else close();
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : requestClose())}>
        <DialogContent frame="simple" className="gap-6 sm:max-w-[600px]">
          {chosen ? (
            <SendWindow
              key={`${round}-${chosen.id}`}
              form={chosen}
              person={person}
              onPickAnother={form ? null : () => setPicked(null)}
              onDone={close}
              onCancel={requestClose}
              onChanged={onChanged}
            />
          ) : (
            <FormPicker onPick={setPicked} onCancel={close} />
          )}
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={asking}
        onCancelAction={() => setAsking(false)}
        onConfirmAction={() => {
          setAsking(false);
          close();
        }}
      />
    </>
  );
}
