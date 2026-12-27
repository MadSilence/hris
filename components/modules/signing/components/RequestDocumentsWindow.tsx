"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Add01Icon, FileExportIcon, InformationCircleIcon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { FieldError } from "@/components/desact/field-error";
import { FormError } from "@/components/feedback/FormError";
import { DatePicker } from "@/components/ui/DatePicker";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { PeoplePicker } from "@/components/modules/automations/settings";
import { useUser } from "@/components/hooks/useUser/useUser";
import { useDocumentsContent } from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useDocumentsContent";
import type { RecipientSpec } from "@/models/automations";
import { givenName } from "@/models/user/personName";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import type { DocumentRequestPayload } from "@/api/modules/signing/dto";
import { brokenFields, MessageField } from "@/components/modules/textfields";
import { useInvalidateSigning, useNoteFields } from "../hooks/useSigning";
import { ExpiryCell } from "./ExpiryPieces";
import { FileTypeTile } from "./DocumentPieces";

/** People only: whoever is in the field is asked, and uploads it themselves. */
const WHO_CATALOG = { recipientKinds: [], roles: [] };

const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** What a file is called in a sentence — "your passport": its category, or its name without the extension. */
const whatOf = (d: DocumentDTO) => (d.categoryName ?? d.name.replace(/\.[^.]+$/, "")).toLowerCase();

const isFlagged = (d: DocumentDTO) => d.expiryState === "EXPIRING" || d.expiryState === "EXPIRED";

const userIdsOf = (value: RecipientSpec[]) =>
  value.flatMap((r) => (r.kind === "USER" && r.userId ? [r.userId] : []));

/**
 * Request documents, one window for one person or several. One person: their files to replace (expiring and expired
 * pre-ticked) and "Something else", one request per ticked line. Several: one "what", one request each — every
 * person's files differ, so no list. The toast's Undo withdraws every request it made.
 */
export function RequestDocumentsWindow({
  person,
  onCloseAction,
  onSentAction,
}: {
  /** Already in the field when the window opens from a person. */
  person?: { id: string; name: string } | null;
  onCloseAction: () => void;
  onSentAction: () => void;
}) {
  const t = useTranslations("signing");
  const shortDates = useShortDates();
  const [who, setWho] = React.useState<RecipientSpec[]>(person ? [{ kind: "USER", userId: person.id }] : []);
  const ids = userIdsOf(who);
  const one = ids.length === 1 ? ids[0] : null;
  const several = ids.length > 1;

  // The root listing holds every document of the person, in folders or not.
  const fetched = useDocumentsContent({ userId: one ?? "", folderId: null });
  const choices = React.useMemo(() => (fetched.data?.documents ?? []).filter((d) => !d.signedAt), [fetched.data?.documents]);
  const { data: oneUser } = useUser(one ?? "");
  const firstName = !one ? "" : oneUser ? givenName(oneUser) : one === person?.id ? firstNameOf(person.name) : "";

  // The ticks belong to one person: picking another starts from their flagged files.
  const [tickedFor, setTickedFor] = React.useState<{ owner: string; ids: Set<string> } | null>(null);
  const ticked =
    tickedFor && tickedFor.owner === one ? tickedFor.ids : new Set(choices.filter(isFlagged).map((d) => d.id));
  const toggle = (id: string, on: boolean) => {
    const next = new Set(ticked);
    if (on) next.add(id);
    else next.delete(id);
    setTickedFor({ owner: one ?? "", ids: next });
  };
  const [other, setOther] = React.useState(false);
  const [otherTitle, setOtherTitle] = React.useState("");
  const [manyTitle, setManyTitle] = React.useState("");
  const [due, setDue] = React.useState("");
  const [noteEdited, setNoteEdited] = React.useState(false);
  const [noteText, setNoteText] = React.useState("");
  const [whoError, setWhoError] = React.useState<string | null>(null);
  const [whatError, setWhatError] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  // The note is written from the ticked files until the reader writes their own; with nothing ticked it stays empty.
  const picked = one ? choices.filter((d) => ticked.has(d.id)) : [];
  const suggested = (() => {
    if (picked.length === 0) return "";
    if (picked.length === 1 && !other) {
      const d = picked[0];
      if (d.expiresOn && isFlagged(d)) {
        const date = shortDates.date(d.expiresOn);
        return d.expiryState === "EXPIRED"
          ? t("requests.noteExpired", { what: whatOf(d), date })
          : t("requests.noteExpires", { what: whatOf(d), date });
      }
      return t("requests.noteDefault");
    }
    return t("requests.noteMany");
  })();
  const note = noteEdited ? noteText : suggested;
  const fields = useNoteFields(ids.length > 0 ? { userIds: ids } : null);

  const invalidateSigning = useInvalidateSigning();
  const submit = async () => {
    const base = { note: note.trim() || null, dueDate: due || null };
    const payloads: DocumentRequestPayload[] = [];
    if (several) {
      if (manyTitle.trim()) payloads.push({ ...base, userIds: ids, categoryId: null, folderId: null, title: manyTitle.trim() });
    } else if (one) {
      payloads.push(
        ...picked.map((d) => ({
          ...base,
          userIds: [one],
          categoryId: d.categoryId,
          folderId: d.folderId,
          title: d.categoryName ?? d.name,
          replacesDocumentId: d.id,
        })),
      );
      if (other && otherTitle.trim()) payloads.push({ ...base, userIds: [one], categoryId: null, folderId: null, title: otherTitle.trim() });
    }
    if (ids.length === 0) setWhoError(t("requests.needWho"));
    else if (payloads.length === 0) setWhatError(t("requests.needWhat"));
    if (payloads.length === 0 || brokenFields(note, fields).length > 0) return;
    setBusy(true);
    setFormError(null);
    // Held, so an Undo comes before anybody is asked. Several documents for one person are one answer.
    const held = await holdWithUndo({
      kind: "DOCUMENT_REQUEST",
      targetId: ids[0],
      payload: { requests: payloads },
      message: several
        ? t("requests.sentToMany", { count: ids.length, document: payloads[0].title ?? "" })
        : t("requests.sentTo", { name: firstName, count: payloads.length, document: payloads[0].title ?? "" }),
      invalidate: invalidateSigning,
      quietRefusal: true,
      onRefused: (refused) => setFormError(refused.errorMessage ?? null),
    });
    setBusy(false);
    if (!held) return;
    onSentAction();
  };

  // Sending is an act, not a save: leaving with something filled in only offers to discard it.
  const dirty =
    ids.join(",") !== (person ? person.id : "") ||
    tickedFor !== null ||
    other ||
    otherTitle.trim() !== "" ||
    manyTitle.trim() !== "" ||
    due !== "" ||
    noteEdited;
  const discard = useConfirmDiscard({ dirty, busy, onClose: onCloseAction });

  return (
    <>
    <Dialog open onOpenChange={(next) => !next && discard.requestClose()}>
      <DialogContent size="md" className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{t("requests.documents")}</DialogTitle>
        </DialogHeader>
        <form
          className="flex min-w-0 flex-col gap-5"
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
              mode="multiple"
              catalog={WHO_CATALOG}
              value={who}
              invalid={Boolean(whoError)}
              onChange={(next) => {
                setWho(next);
                setWhoError(null);
                setWhatError(null);
              }}
            />
            <FieldError>{whoError}</FieldError>
          </div>

          {several && (
            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor="request-many-what">{t("requests.whatShouldThey")}</Label>
              <Input
                id="request-many-what"
                value={manyTitle}
                placeholder={t("requests.whatDoYouNeedPlaceholder")}
                aria-invalid={whatError ? true : undefined}
                onChange={(e) => {
                  setManyTitle(e.target.value);
                  setWhatError(null);
                }}
              />
              <FieldError>{whatError}</FieldError>
            </div>
          )}

          {one && (
            <fieldset className="flex min-w-0 flex-col gap-1.5">
              <legend className="mb-1.5 text-label font-medium text-primary">{t("requests.whatShould", { name: firstName })}</legend>
              <div className="max-h-[300px] min-w-0 overflow-auto rounded-card border border-divider">
                <div className="flex h-11 items-center gap-3 px-3.5 text-hint font-medium text-tertiary">
                  <span className="w-4" />
                  <span className="flex-1">{t("requests.replace")}</span>
                  <span className="w-32">{t("expiry.expires")}</span>
                </div>
                {choices.map((d) => (
                  <label key={d.id} className="flex h-11 min-w-0 cursor-pointer items-center gap-3 border-t border-divider px-3.5">
                    <Checkbox
                      checked={ticked.has(d.id)}
                      onCheckedChange={(on) => {
                        setWhatError(null);
                        toggle(d.id, on === true);
                      }}
                    />
                    <FileTypeTile mimeType={d.mimeType} name={d.name} />
                    <span className="min-w-0 flex-1 truncate text-body font-medium text-primary" title={d.name}>{d.name}</span>
                    <span className="w-32 flex-none"><ExpiryCell document={d} /></span>
                  </label>
                ))}
                {/* Something else is typed in its own row. */}
                <div className={cn("flex min-h-11 min-w-0 items-center gap-3 border-t border-divider px-3.5 py-2", other && "bg-accent-subtle")}>
                  <Checkbox
                    aria-label={t("requests.somethingElse")}
                    checked={other}
                    onCheckedChange={(on) => {
                      setWhatError(null);
                      setOther(on === true);
                    }}
                  />
                  <span className="grid size-7 flex-none place-items-center rounded-control border border-dashed border-strong text-tertiary">
                    <Icon icon={Add01Icon} size="sm" />
                  </span>
                  <button type="button" className="flex flex-none items-center gap-2 text-left" onClick={() => setOther((o) => !o)}>
                    <span className="text-body font-medium text-primary">{t("requests.somethingElse")}</span>
                    {!other && <span className="text-body text-tertiary">{t("requests.anythingNew")}</span>}
                  </button>
                  {other && (
                    <Input
                      autoFocus
                      aria-label={t("requests.whatDoYouNeed")}
                      placeholder={t("requests.whatDoYouNeedPlaceholder")}
                      className="min-w-0 flex-1"
                      value={otherTitle}
                      onChange={(e) => {
                        setOtherTitle(e.target.value);
                        setWhatError(null);
                      }}
                    />
                  )}
                </div>
              </div>
              <FieldError>{whatError}</FieldError>
            </fieldset>
          )}

          <div className="flex w-[270px] max-w-full flex-col gap-1.5">
            <Label htmlFor="request-due">
              {t("requests.dueBy")}<OptionalMark />
            </Label>
            <DatePicker id="request-due" value={due} onChange={setDue} placeholder={t("requests.noDue")} />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label id="request-note">{t("requests.note")}<OptionalMark /></Label>
            <MessageField
              aria-labelledby="request-note"
              readers={one ? "one" : "people"}
              coverage={fields}
              className="min-h-[72px]"
              value={note}
              placeholder={
                one ? t("requests.notePlaceholder", { name: firstName }) : t("requests.notePlaceholderMany")
              }
              onChange={(next) => {
                setNoteEdited(true);
                setNoteText(next);
              }}
            />
          </div>
          <FormError message={formError} />
          <DialogFooter className="items-center gap-4 sm:justify-between">
            <p className="flex max-w-[280px] items-start gap-2 text-hint text-tertiary">
              {(one || several) && (
                <>
                  <Icon icon={InformationCircleIcon} size="sm" className="mt-px" />
                  {one ? t("requests.hintThey", { name: firstName }) : t("requests.hintMany")}
                </>
              )}
            </p>
            <div className="flex flex-none gap-2">
              <DialogCancel onClick={discard.requestClose}>
                {t("requests.cancel")}
              </DialogCancel>
              <Button type="submit" loading={busy}>
                <Icon icon={FileExportIcon} size="sm" />
                {several ? t("requests.sendMany", { count: ids.length }) : t("requests.send")}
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
