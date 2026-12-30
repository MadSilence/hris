"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { InformationCircleIcon, SentIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Label } from "@/components/desact/label";
import { Skeleton } from "@/components/desact/skeleton";
import { Textarea } from "@/components/desact/textarea";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { ActionStatus } from "@/components/models/ActionStatus";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { DatePicker } from "@/components/ui/DatePicker";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { cn } from "@/lib/cn";
import { messageForError } from "@/lib/errors/errorMessages";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { DETAILS_REQUEST_MAX_PEOPLE, type DetailsChoice, type DetailsRequestResult } from "@/models/profileChanges";
import { requestDetailsAction } from "../actions";
import { useDetailsChoices, useInvalidateProfileChanges } from "../hooks";

const NOTE_MAX = 1000;

const keyOf = (choice: DetailsChoice) => choice.fields.join(",");

/**
 * Asks people to fill in what is empty on their profiles. One person is asked with Undo, before they hear of it;
 * several at once, and the window then says who was not asked and why.
 */
export function RequestDetailsWindow({ userIds, person, onCloseAction }: {
  userIds: string[];
  /** The one person asked; without it the window speaks of people. */
  person?: { name: string; firstName: string } | null;
  onCloseAction: () => void;
}) {
  const t = useTranslations("profileChanges");
  const tCommon = useTranslations("common");
  const today = useCompanyToday();
  const invalidate = useInvalidateProfileChanges();
  const tooMany = userIds.length > DETAILS_REQUEST_MAX_PEOPLE;
  const fetched = useDetailsChoices(userIds, !tooMany);
  const choices = fetched.data?.choices ?? [];
  const suggestedNote = t("request.noteText");

  // What the reader ticked or unticked themselves; the rest follows how many people a detail is empty for.
  const [picked, setPicked] = React.useState<Record<string, boolean>>({});
  const [due, setDue] = React.useState("");
  const [note, setNote] = React.useState(suggestedNote);
  const [whatError, setWhatError] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [result, setResult] = React.useState<DetailsRequestResult | null>(null);
  const dueId = React.useId();
  const noteId = React.useId();

  const isTicked = (choice: DetailsChoice) => picked[keyOf(choice)] ?? choice.emptyFor * 2 >= userIds.length;
  const discard = useConfirmDiscard({
    dirty: Object.keys(picked).length > 0 || due !== "" || note !== suggestedNote,
    busy,
    onClose: onCloseAction,
  });

  const send = async () => {
    const fields = choices.filter(isTicked).flatMap((choice) => choice.fields);
    if (fields.length === 0) {
      setWhatError(t("request.needWhat"));
      return;
    }
    const payload = { userIds, fields, dueDate: due || null, note: note.trim() || null };
    setBusy(true);
    setFormError(null);
    try {
      if (person) {
        const held = await holdWithUndo({
          kind: "PROFILE_DETAILS_REQUEST",
          targetId: userIds[0],
          payload,
          message: t("request.sentTo", { name: person.firstName }),
          invalidate,
          quietRefusal: true,
          onRefused: (refused) => setFormError(refused.errorMessage ?? null),
        });
        if (held) onCloseAction();
        return;
      }
      const sent = await requestDetailsAction(payload);
      if (sent.status !== ActionStatus.SUCCESS || !sent.data) {
        setFormError(sent.errorMessage ?? null);
        return;
      }
      setResult(sent.data);
      void invalidate();
    } catch (error) {
      setFormError(messageForError(error));
    } finally {
      setBusy(false);
    }
  };

  if (result) return <SentResult result={result} onClose={onCloseAction} />;

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && discard.requestClose()}>
        <DialogContent size="md" className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{t("request.title")}</DialogTitle>
            <DialogDescription>
              {person ? t("request.fromPerson", { name: person.name }) : t("request.from", { count: userIds.length })}
            </DialogDescription>
          </DialogHeader>
          <form
            className="flex min-w-0 flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            {tooMany ? (
              <p className="text-body text-secondary">{t("request.tooMany", { max: DETAILS_REQUEST_MAX_PEOPLE })}</p>
            ) : fetched.error ? (
              <ErrorState error={fetched.error} onRetry={() => void fetched.refetch()} />
            ) : fetched.data && choices.length === 0 ? (
              <p className="text-body text-secondary">{t("request.nothing")}</p>
            ) : (
              <>
                <fieldset className="min-w-0">
                  <legend className="mb-1.5 text-label font-medium text-primary">
                    {person ? t("request.whatOne", { name: person.firstName }) : t("request.whatMany")}
                  </legend>
                  <div className="max-h-[300px] min-w-0 overflow-auto rounded-card border border-divider">
                    <div className="flex h-[34px] items-center gap-3 px-3.5 text-hint font-medium text-tertiary">
                      <span className="w-4" />
                      <span className="min-w-0 flex-1">{person ? t("request.emptyNow") : t("request.detail")}</span>
                      <span className="w-[170px] flex-none">{person ? t("request.section") : t("request.emptyFor")}</span>
                    </div>
                    {!fetched.data && [0, 1, 2, 3].map((row) => (
                      <div key={row} className="flex h-10 items-center border-t border-divider px-3.5"><Skeleton className="h-4 w-2/3" /></div>
                    ))}
                    {choices.map((choice) => {
                      const ticked = isTicked(choice);
                      return (
                        <label
                          key={keyOf(choice)}
                          className={cn("flex min-h-10 min-w-0 cursor-pointer items-center gap-3 border-t border-divider px-3.5 py-1.5", ticked && "bg-accent-subtle")}
                        >
                          <Checkbox
                            checked={ticked}
                            onCheckedChange={(on) => {
                              setPicked((all) => ({ ...all, [keyOf(choice)]: on === true }));
                              setWhatError(null);
                            }}
                          />
                          <span className="min-w-0 flex-1 text-body font-medium text-primary [overflow-wrap:anywhere]">{choice.label}</span>
                          <span className="w-[170px] flex-none text-body text-tertiary [overflow-wrap:anywhere]">
                            {person
                              ? choice.section
                              : choice.emptyFor === userIds.length && userIds.length > 1
                                ? t("request.all", { count: choice.emptyFor })
                                : t("request.people", { count: choice.emptyFor })}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <FieldError>{whatError}</FieldError>
                </fieldset>

                <div className="flex w-[270px] max-w-full flex-col gap-1.5">
                  <Label htmlFor={dueId}>{t("request.due")}<OptionalMark /></Label>
                  <DatePicker id={dueId} value={due} onChange={setDue} min={today} placeholder={t("request.noDue")} />
                </div>
                <div className="flex min-w-0 flex-col gap-1.5">
                  <Label htmlFor={noteId}>{t("request.note")}<OptionalMark /></Label>
                  <Textarea id={noteId} className="min-h-[72px]" maxLength={NOTE_MAX} value={note} onChange={(e) => setNote(e.currentTarget.value)} />
                </div>
                <FormError message={formError} />
              </>
            )}
            <DialogFooter className="items-center gap-4 sm:justify-between">
              <p className="flex max-w-[280px] items-start gap-2 text-hint text-tertiary">
                {choices.length > 0 && (
                  <>
                    <Icon icon={InformationCircleIcon} size="sm" className="mt-px" />
                    {person ? t("request.hintOne", { name: person.firstName }) : t("request.hintMany")}
                  </>
                )}
              </p>
              <div className="flex flex-none gap-2">
                <DialogCancel onClick={discard.requestClose}>{tCommon("actions.cancel")}</DialogCancel>
                <Button type="submit" loading={busy} disabled={choices.length === 0}>
                  <Icon icon={SentIcon} size="sm" />
                  {t("request.send")}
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

function SentResult({ result, onClose }: { result: DetailsRequestResult; onClose: () => void }) {
  const t = useTranslations("profileChanges");
  const reasons = new Map<string, number>();
  result.skipped.forEach((one) => reasons.set(one.reason, (reasons.get(one.reason) ?? 0) + 1));
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent size="sm" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{t("request.result.title")}</DialogTitle>
        </DialogHeader>
        <p className="text-body text-primary">{t("request.result.asked", { count: result.asked.length })}</p>
        {result.skipped.length > 0 && (
          <div className="flex flex-col gap-1">
            <p className="text-body font-medium text-primary">{t("request.result.skipped", { count: result.skipped.length })}</p>
            <ul className="flex flex-col gap-0.5">
              {[...reasons.entries()].map(([reason, count]) => (
                <li key={reason} className="text-hint text-secondary">{t("request.result.reason", { reason, count })}</li>
              ))}
            </ul>
          </div>
        )}
        <DialogFooter>
          <Button type="button" onClick={onClose}>{t("request.result.done")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
