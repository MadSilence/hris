"use client";

import { firstWordOf } from "@/models/user/personName";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Calendar03Icon,
  Cancel01Icon,
  Mail01Icon,
  PencilEdit02Icon,
  Tick02Icon,
  Video01Icon,
} from "@hugeicons/core-free-icons";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Button } from "@/components/desact/button";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Textarea } from "@/components/desact/textarea";
import { FieldError } from "@/components/desact/field-error";
import { Skeleton } from "@/components/desact/skeleton";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useShortDates, useTimeFormatter } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { TrialCall, TrialView } from "@/models/demo";
import { sendTrialNoteAction, trialCallLinkAction } from "../actions/trialActions";
import { NeetoCalEmbed } from "./NeetoCalEmbed";
import { isoDayIn, videoKind, zoneCity } from "./trialFormat";
import { initialsOf } from "@/models/user/personName";

export type AskView = "call" | "note" | "booked" | "sent";

const POLL_MS = 5_000;

function PersonAvatar({ view, badge }: { view: TrialView; badge?: IconSvgElement }) {
  return (
    <span className="relative size-10 shrink-0">
      <Avatar className="size-10">
        {view.person.avatarUrl && <AvatarImage src={view.person.avatarUrl} alt="" />}
        <AvatarFallback name={view.person.name}>{initialsOf(view.person.name)}</AvatarFallback>
      </Avatar>
      {badge && (
        <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-pill bg-status-approved-text text-on-accent ring-2 ring-card">
          <Icon icon={badge} size="sm" className="size-3" />
        </span>
      )}
    </span>
  );
}

function Header({ view, title, line, badge }: { view: TrialView; title: string; line: string; badge?: IconSvgElement }) {
  const t = useTranslations("common");
  return (
    <div className="flex items-start gap-3.5">
      <PersonAvatar view={view} badge={badge} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <DialogTitle className="font-heading">{title}</DialogTitle>
        <DialogDescription>{line}</DialogDescription>
      </div>
      <DialogClose asChild>
        <Button type="button" variant="ghost" size="icon" className="text-secondary">
          <Icon icon={Cancel01Icon} />
          <span className="sr-only">{t("actions.close")}</span>
        </Button>
      </DialogClose>
    </div>
  );
}

/** The call's moment, in its own zone — "Mon, 14 Dec, 14:30 – 14:50 · Vilnius time". */
function useCallWords() {
  const dates = useShortDates();
  const time = useTimeFormatter();
  return useCallback(
    (call: TrialCall) => ({
      date: dates.date(isoDayIn(call.startsAt, call.timeZone), { weekday: true }),
      from: time(call.startsAt, { timeZone: call.timeZone }),
      to: call.endsAt ? time(call.endsAt, { timeZone: call.timeZone }) : "",
      zone: zoneCity(call.timeZone),
    }),
    [dates, time],
  );
}

function CallView({ view, onNote, onBooked }: { view: TrialView; onNote: () => void; onBooked: () => void }) {
  const t = useTranslations("demo.trial.window");
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const name = firstWordOf(view.person.name);

  useEffect(() => {
    let live = true;
    trialCallLinkAction().then((result) => {
      // Without a token the form is filled by hand: still a booking, so the window goes on.
      if (live) setToken(result.status === ActionStatus.SUCCESS ? (result.data ?? null) : null);
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <>
      <Header view={view} title={t("title")} line={t("callLine", { minutes: 20, name })} />
      <div className="mt-6 h-110 overflow-hidden rounded-card border border-divider">
        {view.booking && token !== undefined ? (
          <NeetoCalEmbed
            organization={view.booking.organization}
            slug={view.booking.slug}
            prefillToken={token}
            onBooked={onBooked}
            label={t("embedLabel", { name })}
            className="size-full"
          />
        ) : (
          <Skeleton className="size-full rounded-none" />
        )}
      </div>
      <div className="mt-6 flex items-center justify-between gap-4">
        <Button type="button" variant="ghost" className="text-secondary" onClick={onNote}>
          <Icon icon={PencilEdit02Icon} size="sm" />
          {t("justAsk")}
        </Button>
        <span className="text-hint text-tertiary">{t("byNeeto")}</span>
      </div>
    </>
  );
}

function BookedView({ view, email, onDone }: { view: TrialView; email: string; onDone: () => void }) {
  const t = useTranslations("demo.trial.window");
  const callWords = useCallWords();
  const call = view.ask?.call ?? null;
  const name = firstWordOf(view.person.name);
  const words = call ? callWords(call) : null;
  return (
    <>
      <Header view={view} badge={Tick02Icon} title={t("bookedTitle", { name })} line={t("bookedLine")} />
      <ul className="mt-6 flex flex-col gap-3 rounded-tint bg-subtle p-4 text-body text-secondary">
        {call && words && (
          <>
            <li className="flex items-start gap-2.5">
              <Icon icon={Calendar03Icon} size="sm" className="mt-0.5 shrink-0 text-tertiary" />
              <span>
                {t.rich("bookedWhen", {
                  ...words,
                  zone: words.zone ?? "",
                  b: (chunks) => <span className="font-medium text-primary">{chunks}</span>,
                })}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Icon icon={Video01Icon} size="sm" className="mt-0.5 shrink-0 text-tertiary" />
              <span>{t("bookedVideo", { video: videoKind(call.meetingUrl) })}</span>
            </li>
          </>
        )}
        <li className="flex items-start gap-2.5">
          <Icon icon={Mail01Icon} size="sm" className="mt-0.5 shrink-0 text-tertiary" />
          <span className="min-w-0 break-words">{t("bookedInvite", { email })}</span>
        </li>
      </ul>
      <div className="mt-8 flex items-center justify-between gap-4">
        <span className="text-hint text-tertiary">{t("bookedMove")}</span>
        <Button type="button" onClick={onDone}>{t("done")}</Button>
      </div>
    </>
  );
}

function NoteView({
  view,
  onCall,
  onSent,
  onDirtyChange,
}: {
  view: TrialView;
  onCall: (() => void) | null;
  onSent: (note: string, next: TrialView) => void;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const t = useTranslations("demo.trial.window");
  const tCommon = useTranslations("common");
  const name = firstWordOf(view.person.name);
  const start = t("noteStart", { name });
  const [text, setText] = useState(start);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);

  // The caret waits at the end of the started sentence.
  useEffect(() => {
    const el = field.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  useEffect(() => onDirtyChange(text !== start), [text, start, onDirtyChange]);

  const send = async () => {
    if (!text.trim()) {
      setError(tCommon("validation.required"));
      field.current?.focus();
      return;
    }
    setSending(true);
    setError(null);
    const result = await sendTrialNoteAction(text.trim());
    setSending(false);
    if (result.status === ActionStatus.SUCCESS && result.data) {
      onSent(text.trim(), result.data);
    } else {
      setError(result.errorMessage ?? null);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      <Header view={view} title={t("title")} line={t("noteLine", { name })} />
      <div className="mt-6 flex flex-col">
        <Textarea
          ref={field}
          value={text}
          aria-label={t("noteLabel", { name })}
          aria-invalid={Boolean(error)}
          onChange={(event) => {
            setText(event.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              void send();
            }
          }}
          className="field-sizing-fixed h-33 text-body"
        />
        {error ? <FieldError>{error}</FieldError> : <p className="mt-1.5 text-hint text-tertiary">{t("noteHint")}</p>}
      </div>
      <div className={cn("mt-6 flex items-center gap-4", onCall ? "justify-between" : "justify-end")}>
        {onCall && (
          <Button type="button" variant="ghost" className="text-secondary" onClick={onCall}>
            <Icon icon={Calendar03Icon} size="sm" />
            {t("bookInstead")}
          </Button>
        )}
        <Button type="submit" loading={sending}>
          {t("send")}
        </Button>
      </div>
    </form>
  );
}

function SentView({ view, note, email, onDone }: { view: TrialView; note: string; email: string; onDone: () => void }) {
  const t = useTranslations("demo.trial.window");
  const name = firstWordOf(view.person.name);
  return (
    <>
      <Header view={view} badge={Tick02Icon} title={t("sentTitle", { name })} line={t("sentLine", { email })} />
      <p className="mt-6 rounded-tint bg-subtle p-4 text-body break-words whitespace-pre-line text-secondary">{note}</p>
      <div className="mt-8 flex justify-end">
        <Button type="button" onClick={onDone}>{t("done")}</Button>
      </div>
    </>
  );
}

/**
 * One centred window whose content changes: the call (NeetoCal's embed), the booked call, the note, the sent note.
 * While the call view is open the trial is read again every few seconds — the booking service's webhook is what says a
 * call was booked, and the window moves on when it does.
 */
export function AskWindow({
  view,
  initial,
  email,
  onClose,
  refresh,
}: {
  view: TrialView;
  initial: AskView;
  email: string;
  onClose: () => void;
  refresh: () => void;
}) {
  const canCall = Boolean(view.booking);
  const [current, setCurrent] = useState<AskView>(initial === "call" && !canCall ? "note" : initial);
  const [sentNote, setSentNote] = useState("");
  const [dirty, setDirty] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const callAtOpen = useRef(view.ask?.call?.startsAt ?? null);

  useEffect(() => {
    if (current !== "call") return;
    const timer = window.setInterval(refresh, POLL_MS);
    return () => window.clearInterval(timer);
  }, [current, refresh]);

  const bookedNow = view.ask?.call?.startsAt ?? null;
  useEffect(() => {
    if (current === "call" && bookedNow && bookedNow !== callAtOpen.current) setCurrent("booked");
  }, [current, bookedNow]);

  const onBooked = useCallback(() => {
    setCurrent("booked");
    refresh();
  }, [refresh]);

  const close = () => {
    if (current === "note" && dirty) {
      setConfirming(true);
      return;
    }
    onClose();
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent
          hideClose
          frame="simple"
          className={cn(current === "call" && "sm:max-w-[800px]")}
          onEscapeKeyDown={(event) => {
            if (current === "note" && dirty) {
              event.preventDefault();
              setConfirming(true);
            }
          }}
        >
          {current === "call" && <CallView view={view} onNote={() => setCurrent("note")} onBooked={onBooked} />}
          {current === "booked" && <BookedView view={view} email={view.ask?.requestedByEmail ?? email} onDone={onClose} />}
          {current === "note" && (
            <NoteView
              view={view}
              onCall={canCall ? () => setCurrent("call") : null}
              onDirtyChange={setDirty}
              onSent={(note) => {
                setSentNote(note);
                setDirty(false);
                setCurrent("sent");
                refresh();
              }}
            />
          )}
          {current === "sent" && <SentView view={view} note={sentNote} email={email} onDone={onClose} />}
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={confirming}
        onCancelAction={() => setConfirming(false)}
        onConfirmAction={() => {
          setConfirming(false);
          onClose();
        }}
      />
    </>
  );
}
