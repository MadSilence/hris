"use client";

import { firstWordOf } from "@/models/user/personName";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import { Textarea } from "@/components/desact/textarea";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { StickyPageBar } from "@/components/layout/StickyPageBar";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal/ConfirmCancelModal";
import { FormMarks, RequiredLabel } from "@/components/ui/RequiredLabel";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { forgetSaving, keepSaving } from "@/lib/feedback/keepSaving";
import { savingKeys } from "@/lib/editorRead";
import { useDateFormatter, useDisplayLanguage } from "@/lib/date";
import { showSuccess } from "@/lib/errors/errorToast";
import {
  declineReviewAction,
  saveReviewDraftAction,
  submitReviewAction,
} from "@/components/modules/reviews/actions/reviewCycleActions";
import { useInvalidateReviews, useReviewAssignment } from "@/components/modules/reviews/hooks";
import { AnswersView, answerText } from "@/components/modules/reviews/shared/AnswersView";
import { HeldBackNote } from "@/components/modules/reviews/shared/HeldBackNote";
import { AssignmentStatusBadge } from "@/components/modules/reviews/shared/ReviewBadges";
import { REVIEW_KIND_KEYS, replaceMentions, type AnswerInput, type Writing } from "@/models/reviews";
import { AnswerField, type AnswerState } from "./AnswerField";
import { FieldError } from "@/components/desact/field-error";
import { InlineAlert } from "@/components/desact/alert";

const AUTOSAVE_MS = 1500;

function initial(w: Writing): Record<string, AnswerState> {
  const out: Record<string, AnswerState> = {};
  const source: AnswerInput[] = w.status === "SUBMITTED"
    ? w.submitted.map((a) => ({ questionId: a.questionId, value: a.value, comment: a.comment }))
    : w.draft;
  for (const a of source) out[a.questionId] = { value: a.value ?? null, comment: a.comment ?? "" };
  return out;
}

const empty = (v: AnswerState["value"]) =>
  v === null || v === undefined || (typeof v === "string" && v.trim() === "") || (Array.isArray(v) && v.length === 0);

/**
 * Writing one review: the form, answered in place, the draft saved as it is typed, and
 * Submit. A manager also reads what is already in — the self review and the peers — beside their own form.
 */
export function WriteReviewContainer({ assignmentId }: { assignmentId: string }) {
  const t = useTranslations("reviews");
  const formatDisplayDate = useDateFormatter();
  const language = useDisplayLanguage();
  const tCommon = useTranslations("common");
  const router = useRouter();
  const review = useReviewAssignment(assignmentId);
  const invalidate = useInvalidateReviews();
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
  const [loaded, setLoaded] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [amending, setAmending] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "waiting" | "refused">("idle");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Saves what is typed and not on its way yet; null when there is nothing. Answers whether it was kept. */
  const pending = useRef<(() => Promise<boolean>) | null>(null);

  const w = review.data;
  useEffect(() => {
    if (w && loaded !== `${w.id}:${w.status}`) {
      setAnswers(initial(w));
      setLoaded(`${w.id}:${w.status}`);
      setTouched(false);
    }
  }, [w, loaded]);

  const writable = Boolean(w && w.opened && w.cycleStatus === "ACTIVE" && (w.status === "OPEN" || (amending && w.canAmend)));
  const asks = useMemo(() => (w?.form?.questions ?? []).filter((q) => q.type !== "SECTION"), [w]);
  const missing = asks.filter((q) => q.required && empty(answers[q.id]?.value)).map((q) => q.id);
  const answered = asks.filter((q) => !empty(answers[q.id]?.value)).length;
  const payload = (): AnswerInput[] =>
    Object.entries(answers).map(([questionId, a]) => ({ questionId, value: a.value, comment: a.comment || null }));

  // The draft is kept as typed, a moment after the last keystroke; an amendment is not a draft.
  useEffect(() => {
    if (!w || !touched || w.status !== "OPEN" || !writable) return;
    if (timer.current) clearTimeout(timer.current);
    const answersNow = payload();
    const save = async () => {
      if (pending.current === save) pending.current = null;
      setSaveState("saving");
      // Refused: it stays to be sent again, unless something newer took its place.
      const settle = (kept: boolean) => {
        setSaveState(kept ? "saved" : "refused");
        if (!kept) pending.current ??= save;
        return kept;
      };
      const send = async () => {
        const answer = await saveReviewDraftAction({ id: w.id, answers: answersNow });
        settle(answer.status === ActionStatus.SUCCESS);
        return answer;
      };
      try {
        const res = await keepSaving(savingKeys.review(w.id), send, {
          offline: t("write.connection.offline"),
          back: t("write.connection.back"),
        });
        if (res === null) setSaveState("waiting");
        return res === null || res.status === ActionStatus.SUCCESS;
      } catch {
        return settle(false);
      }
    };
    pending.current = save;
    timer.current = setTimeout(() => void save(), AUTOSAVE_MS);
    return () => { if (timer.current) clearTimeout(timer.current); };
    // payload reads answers; answers is what drives the save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, touched]);

  // Leaving within the moment after the last keystroke must not lose it.
  useEffect(() => {
    const flush = () => void pending.current?.();
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  // A draft saves itself, so only one the server refused is at risk; an update is nowhere until it is sent.
  const amended = amending && touched;
  const guard = useUnsavedChangesGuard(amended || (writable && saveState === "refused"));

  if (review.error) return <div className="max-w-3xl"><ErrorState error={review.error} /></div>;
  if (!w) return <Skeleton className="h-96 w-full max-w-3xl rounded-popover" aria-busy="true" />;

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      if (timer.current) clearTimeout(timer.current);
      const res = await submitReviewAction({ id: w.id, answers: payload() });
      if (res.status !== ActionStatus.SUCCESS) {
        setError(res.errorMessage ?? t("error.generic"));
        void pending.current?.();
        return;
      }
      pending.current = null;
      setTouched(false);
      forgetSaving(savingKeys.review(w.id));
      setConfirmSubmit(false);
      setAmending(false);
      await invalidate();
      showSuccess(w.canAmend ? t("write.updatedToast") : t("write.submittedToast"));
    } finally {
      setSubmitting(false);
    }
  };

  const subjectLine = w.kind === "SELF" ? t("mine.about.yourself") : t("mine.about.person", { name: w.subject.name });
  const facts = [
    subjectLine,
    w.cycleName,
    w.dueOn ? t("write.due", { date: formatDisplayDate(w.dueOn, { style: "medium" }) }) : null,
    w.anonymous ? t("write.anonymous") : null,
  ].filter(Boolean).join(" · ");
  const hasContext = w.context.length > 0 || w.peersHeldBack > 0 || w.upwardHeldBack > 0;

  return (
    <div className="flex w-full max-w-6xl flex-col gap-6 pb-16">
      <StickyPageBar className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <SettingsPageHeader title={t(REVIEW_KIND_KEYS[w.kind])} backHref="/reviews/me" className="min-w-0 flex-1" />
          <AssignmentStatusBadge status={w.status} />
          <div className="flex flex-wrap items-center gap-2">
            {writable && saveState === "refused" && (
              <span className="flex items-center gap-2 text-hint text-danger-text" role="alert">
                {t("write.draftNotSaved")}
                <Button type="button" variant="ghost" onClick={() => void pending.current?.()}>{tCommon("actions.retry")}</Button>
              </span>
            )}
            {writable && w.status === "OPEN" && saveState !== "waiting" && saveState !== "refused" && (
              <span className="text-hint text-tertiary" aria-live="polite">
                {saveState === "saving" ? tCommon("actions.saving") : saveState === "saved" ? t("write.draftSaved") : t("write.savedAsYouType")}
              </span>
            )}
            {w.canDecline && <Button type="button" variant="ghost" onClick={() => setDeclining(true)}>{t("write.decline")}</Button>}
            {w.canAmend && !amending && <Button type="button" variant="secondary" onClick={() => setAmending(true)}>{tCommon("actions.edit")}</Button>}
            {writable && (
              <Button type="button" disabled={submitting}
                onClick={() => {
                  if (missing.length > 0) { setShowMissing(true); return; }
                  setConfirmSubmit(true);
                }}>
                {w.canAmend ? t("write.updateAndShareAgain") : tCommon("actions.submit")}
              </Button>
            )}
          </div>
        </div>
        <p className="text-body text-tertiary">{facts}</p>
        {writable && asks.length > 0 && (
          <div className="flex items-center gap-3 pt-1">
            <div
              role="progressbar"
              aria-label={t("write.answeredLabel")}
              aria-valuemin={0}
              aria-valuemax={asks.length}
              aria-valuenow={answered}
              className="h-1.5 flex-1 overflow-hidden rounded-pill bg-mist"
            >
              <div className="h-full rounded-pill bg-accent transition-[width]" style={{ width: `${(answered / asks.length) * 100}%` }} />
            </div>
            <span className={showMissing && missing.length > 0 ? "text-hint text-danger-text" : "text-hint text-tertiary"}>
              {showMissing && missing.length > 0
                ? t("write.missing", { count: missing.length })
                : t("write.answered", { answered, total: asks.length })}
            </span>
          </div>
        )}
      </StickyPageBar>
      <FormError message={error} />
      {w.sentBackComment && (
        <div data-test="sent-back">
          <InlineAlert tone="pending" title={t("write.sentBack")}>
            <p className="whitespace-pre-line">{w.sentBackComment}</p>
          </InlineAlert>
        </div>
      )}

      <div className={hasContext ? "grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : ""}>
        <div className="space-y-6">
          {w.form?.description && (
            <p className="whitespace-pre-line rounded-card border border-divider bg-subtle/50 px-5 py-3 text-body text-primary">
              {replaceMentions(w.form.description, w.mentions, t)}
            </p>
          )}

          {writable ? (
            <FormMarks><ol className="space-y-6 rounded-card border border-divider bg-card p-5 sm:p-6">
              {(() => {
                let n = 0;
                return (w.form?.questions ?? []).map((q) => {
                  if (q.type === "SECTION") {
                    return (
                      <li key={q.id} className="space-y-1 border-t border-divider pt-5 first:border-t-0 first:pt-0">
                        <h2 className="text-body font-semibold text-primary">{replaceMentions(q.label, w.mentions, t)}</h2>
                        {q.description && <p className="whitespace-pre-line text-body text-tertiary">{replaceMentions(q.description, w.mentions, t)}</p>}
                      </li>
                    );
                  }
                  n += 1;
                  const invalid = showMissing && missing.includes(q.id);
                  return (
                    <li key={q.id} className="space-y-2">
                      <RequiredLabel htmlFor={`answer-${q.id}`} required={Boolean(q.required)} className="text-body font-medium text-primary">
                        {t("preview.numbered", { number: n, label: replaceMentions(q.label, w.mentions, t) })}
                      </RequiredLabel>
                      {q.description && <p className="whitespace-pre-line text-hint text-tertiary">{replaceMentions(q.description, w.mentions, t)}</p>}
                      <AnswerField question={q} scale={w.scale} value={answers[q.id] ?? { value: null, comment: "" }}
                        disabled={submitting} invalid={invalid}
                        onChange={(next) => { setAnswers((a) => ({ ...a, [q.id]: next })); setTouched(true); }} />
                      {invalid && <FieldError>{t("write.answerThis")}</FieldError>}
                    </li>
                  );
                });
              })()}
            </ol></FormMarks>
          ) : (
            <section className="space-y-3 rounded-card border border-divider bg-card p-5">
              {w.status === "SUBMITTED" ? (
                <>
                  <p className="text-body text-tertiary">
                    {w.submittedAt
                      ? t("write.submittedOn", { date: formatDisplayDate(w.submittedAt, { style: "medium" }) })
                      : t("write.submittedNoDate")}
                  </p>
                  <dl className="space-y-3">
                    {w.submitted.map((a) => (
                      <div key={a.questionId}>
                        <dt className="text-body font-medium text-primary">{replaceMentions(a.label, w.mentions, t)}</dt>
                        <dd className="whitespace-pre-line text-body text-primary">{answerText(a, w.scale, tCommon, language)}</dd>
                        {a.comment && <dd className="whitespace-pre-line text-body text-tertiary">{a.comment}</dd>}
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <p className="text-body text-tertiary">
                  {w.cycleStatus !== "ACTIVE" ? t("write.cycleClosed")
                    : w.opened ? t("write.notYours")
                    : w.opensOn ? t("write.opensOn", { date: formatDisplayDate(w.opensOn, { style: "medium" }) })
                    : t("write.notOpenYet")}
                </p>
              )}
            </section>
          )}

        </div>

        {hasContext && (
          <aside className="space-y-4">
            <h2 className="text-body font-medium text-tertiary">{t("write.alreadyIn")}</h2>
            {w.context.map((b, i) => <AnswersView key={b.assignmentId ?? i} block={b} scale={w.scale} mentions={w.mentions} />)}
            <HeldBackNote count={w.peersHeldBack} threshold={w.anonymityThreshold} />
            <HeldBackNote count={w.upwardHeldBack} threshold={w.upwardThreshold} kind="upward" />
          </aside>
        )}
      </div>

      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={() => { pending.current = null; guard.leave(); }}
        // An update is shared again as it is sent, so it is not sent from here.
        onSaveAction={amended ? undefined : () => pending.current?.() ?? Promise.resolve(true)}
      />

      <ConfirmActionModal
        isOpen={confirmSubmit}
        title={w.canAmend ? t("write.confirm.updateTitle") : t("write.confirm.submitTitle")}
        description={w.canAmend
            ? t("write.confirm.amend", { name: w.subject.name })
            : w.kind === "MANAGER"
              ? t("write.confirm.manager", { name: firstWordOf(w.subject.name) })
              : t("write.confirm.final")}
        confirmLabel={w.canAmend ? t("write.confirm.updateAndShare") : tCommon("actions.submit")}
        onCancelAction={() => setConfirmSubmit(false)}
        onRunAction={async () => {
          await submit();
          return null;
        }}
      />

      <ConfirmActionModal
        isOpen={declining}
        title={t("write.declineDialog.title")}
        description={t("write.declineDialog.body")}
        confirmLabel={t("write.decline")}
        destructive
        onCancelAction={() => setDeclining(false)}
        onRunAction={async () => {
          const res = await declineReviewAction({ id: w.id, reason: declineReason.trim() || null });
          if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? t("error.generic");
          setDeclining(false);
          await invalidate();
          router.push("/reviews/me");
          return null;
        }}
      >
        <Textarea rows={3} aria-label={t("write.declineDialog.reason")} value={declineReason} onChange={(e) => setDeclineReason(e.target.value)} />
      </ConfirmActionModal>
    </div>
  );
}
