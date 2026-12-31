"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon, Refresh01Icon, SquareLock02Icon, Tick02Icon, UserAccountIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import type { Answer, Answers, FileAnswer, FillForm } from "@/models/forms";
import { isRequired, visibleQuestions } from "@/models/forms/questions";
import { FormIconTile, formBand, formTint } from "../shared";
import { isFileAnswer } from "../answers/answersMath";
import { fromWire, problemsOf, summaryOf, toWire, type Problem } from "./answers";
import { FileAnswerField, type LocalFile } from "./FileAnswerField";
import { QuestionField } from "./QuestionField";
import { FieldMark, FormMarks } from "@/components/ui/RequiredLabel";

/** What a form needs to be drawn: a sent form (`FillForm`) is one; a form being previewed is made into one. */
export type FillContent = Pick<FillForm, "name" | "description" | "look" | "questions"> &
  Partial<Pick<FillForm, "answers" | "closedAt" | "answeredAt" | "anonymous" | "fromProfile">> & {
    /** The upload limit, checked before a file is sent; unknown in a preview, where nothing is sent. */
    maxFileMb?: number | null;
  };

export type FormFillMode = "answer" | "preview" | "done";

export type FormFillProps = {
  form: FillContent;
  /**
   * `answer`: typed answers are kept through `onSaveDraft` and sent through `onSubmit`. `preview`: nothing leaves the
   * page; Submit checks the answers and shows the preview's end. `done`: only the thanks.
   */
  mode: FormFillMode;
  /** `page` fills the screen with the form's tint; `inline` is a tinted panel inside another page. */
  layout?: "page" | "inline";
  /** Keeps what is typed; called a moment after the last change and when the form goes away. Absent: nothing kept. */
  onSaveDraft?: (answers: Answers) => Promise<unknown>;
  /** Sends the answers once. Resolves null when they are in, or the sentence to show beside Submit. */
  onSubmit?: (answers: Answers) => Promise<string | null>;
  /** Sends a file given as an answer. A preview has none: there, a file keeps its name and size only. */
  onUpload?: (file: File, onProgress: (percent: number) => void) => Promise<FileAnswer>;
  /** Where the header picture is read from; null draws the band in the form's colour instead. */
  headerImageUrl?: (fileId: string) => string | null;
  /** Beside "Fill in again" at the end of a preview. */
  previewEndActions?: ReactNode;
};

const DRAFT_DELAY_MS = 1000;

export const formFileUrl = (fileId: string) => `/api/forms/files/${fileId}`;

/**
 * A form to answer, on its tinted page: the header card, then each question shown — a question with a condition
 * appears as soon as the earlier answer opens it. Submit names what is missing; the server checks the same again.
 */
export function FormFill({
  form,
  mode,
  layout = "page",
  onSaveDraft,
  onSubmit,
  onUpload,
  headerImageUrl = formFileUrl,
  previewEndActions,
}: FormFillProps) {
  const t = useTranslations("formsFill");
  const dates = useShortDates();
  const base = useId();
  const questions = form.questions;

  const [answers, setAnswers] = useState<Answers>(() => fromWire(questions, form.answers));
  const [fromProfile, setFromProfile] = useState<ReadonlySet<string>>(() => new Set(form.fromProfile));
  const [files, setFiles] = useState<Record<string, LocalFile>>({});
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set());
  const [tried, setTried] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  // The draft goes out a moment after the last change, and once more when the form goes away with one pending.
  const latest = useRef(answers);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveDraft = useRef(onSaveDraft);
  useEffect(() => {
    saveDraft.current = onSaveDraft;
  }, [onSaveDraft]);
  // A draft that does not save is not worth interrupting anyone for: Submit sends everything again.
  const sendDraft = useCallback(() => {
    if (!saveDraft.current) return;
    Promise.resolve(saveDraft.current(toWire(questions, latest.current, { onlyVisible: false }))).catch(() => undefined);
  }, [questions]);
  const flush = useCallback(() => {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = null;
    sendDraft();
  }, [sendDraft]);
  useEffect(() => flush, [flush]);

  const keepsDraft = mode === "answer" && Boolean(onSaveDraft);
  const setAnswer = (id: string, value: Answer | undefined) => {
    const next = { ...latest.current };
    if (value === undefined) delete next[id];
    else next[id] = value;
    latest.current = next;
    setAnswers(next);
    setFromProfile((all) => {
      if (!all.has(id)) return all;
      const rest = new Set(all);
      rest.delete(id);
      return rest;
    });
    setSubmitError(null);
    if (keepsDraft) {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = null;
        sendDraft();
      }, DRAFT_DELAY_MS);
    }
  };

  const fileIssues = useMemo(
    () => Object.fromEntries(Object.entries(files).map(([id, f]) => [id, f.error ?? undefined])),
    [files],
  );
  const visible = useMemo(() => visibleQuestions(questions, answers), [questions, answers]);
  const problems = useMemo(() => problemsOf(questions, answers, fileIssues), [questions, answers, fileIssues]);
  const uploading = Object.values(files).some((f) => f.progress !== null);

  const shownProblem = (id: string): Problem | undefined => {
    const p = problems.get(id);
    if (!p) return undefined;
    if (tried || p.kind === "FILE") return p;
    return p.kind === "NOT_A_NUMBER" && touched.has(id) ? p : undefined;
  };
  const problemText = (p: Problem) =>
    p.kind === "REQUIRED" ? t("problem.required") : p.kind === "NOT_A_NUMBER" ? t("problem.notANumber") : p.message;

  const cardId = (id: string) => `${base}-card-${id}`;

  const pickFile = async (id: string, file: File) => {
    setAnswer(id, undefined);
    const max = form.maxFileMb;
    if (max && file.size > max * 1024 * 1024) {
      setFiles((all) => ({ ...all, [id]: { name: file.name, size: file.size, progress: null, error: t("problem.fileTooBig", { max }) } }));
      return;
    }
    if (mode === "preview" || !onUpload) {
      // A preview keeps the file's name and size only: nothing is sent, so there is nothing to point at.
      setFiles((all) => {
        const { [id]: _gone, ...rest } = all;
        return rest;
      });
      setAnswer(id, { fileId: "", name: file.name, size: file.size });
      return;
    }
    setFiles((all) => ({ ...all, [id]: { name: file.name, size: file.size, progress: 0, error: null } }));
    try {
      const uploaded = await onUpload(file, (progress) =>
        setFiles((all) => (all[id] ? { ...all, [id]: { ...all[id], progress } } : all)),
      );
      setFiles((all) => {
        const { [id]: _done, ...rest } = all;
        return rest;
      });
      setAnswer(id, uploaded);
    } catch (e) {
      setFiles((all) => ({ ...all, [id]: { name: file.name, size: file.size, progress: null, error: messageForError(e) } }));
    }
  };

  const removeFile = (id: string) => {
    setFiles((all) => {
      const { [id]: _gone, ...rest } = all;
      return rest;
    });
    setAnswer(id, undefined);
  };

  const submit = async () => {
    setTried(true);
    setSubmitError(null);
    const first = visible.find((q) => problems.has(q.id));
    if (first) {
      document.getElementById(cardId(first.id))?.scrollIntoView?.({ behavior: "smooth", block: "center" });
      return;
    }
    if (mode !== "answer" || !onSubmit) {
      setFinished(true);
      return;
    }
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    setSubmitting(true);
    try {
      const error = await onSubmit(toWire(questions, latest.current, { onlyVisible: true }));
      if (error) setSubmitError(error);
      else setFinished(true);
    } catch (e) {
      setSubmitError(messageForError(e));
    } finally {
      setSubmitting(false);
    }
  };

  const fillAgain = () => {
    latest.current = {};
    setAnswers({});
    setFiles({});
    setTouched(new Set());
    setTried(false);
    setFinished(false);
    setSubmitError(null);
  };

  const done = mode === "done" || Boolean(form.answeredAt) || finished;
  const closed = !done && Boolean(form.closedAt);
  const filledIn = visible.filter((q) => fromProfile.has(q.id)).length;
  const summary = tried ? summaryOf(problems) : null;

  return (
    <div
      className={cn(
        layout === "page" ? "min-h-full px-4 py-6 sm:px-6 sm:py-8" : "rounded-card p-3 sm:p-4",
      )}
      style={{ background: formTint(form.look.colour) }}
      data-testid="form-fill"
    >
      <div className={cn("mx-auto flex w-full flex-col gap-3", layout === "page" && "max-w-190")}>
        <HeaderCard form={form} headerImageUrl={headerImageUrl}>
          {!done && !closed && filledIn > 0 && (
            <p className="mt-2 text-body font-medium text-primary">{t("profileLine", { count: filledIn, total: visible.length })}</p>
          )}
        </HeaderCard>

        {done ? (
          <EndCard icon={Tick02Icon} tone="done" title={t("done.title")}>
            {mode === "preview" && (
              <>
                <p className="text-body text-secondary">{t("done.preview")}</p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  <Button type="button" variant="secondary" onClick={fillAgain}>
                    <Icon icon={Refresh01Icon} size="sm" />
                    {t("done.fillAgain")}
                  </Button>
                  {previewEndActions}
                </div>
              </>
            )}
          </EndCard>
        ) : closed ? (
          <EndCard icon={SquareLock02Icon} tone="closed" title={t("closed.title")}>
            <p className="text-body text-secondary">{t("closed.description", { date: dates.date(form.closedAt, { weekday: true }) })}</p>
          </EndCard>
        ) : (
          <FormMarks>
            {visible.map((q) => {
              const problem = shownProblem(q.id);
              const fieldId = `${base}-field-${q.id}`;
              const errorId = `${base}-error-${q.id}`;
              const value = answers[q.id];
              return (
                <section
                  key={q.id}
                  id={cardId(q.id)}
                  aria-labelledby={`${base}-label-${q.id}`}
                  className={cn(
                    "flex scroll-mt-6 flex-col gap-3 rounded-card border bg-card px-4 pt-6 pb-5 shadow-card sm:px-6",
                    problem ? "border-danger" : "border-divider",
                  )}
                >
                  <div className="flex flex-col gap-1">
                    <label id={`${base}-label-${q.id}`} htmlFor={fieldId} className="text-card-title break-words text-primary">
                      {q.label}
                      <FieldMark required={isRequired(q)} sometimes={Boolean(q.condition)} />
                    </label>
                    {q.description && <p className="text-body break-words whitespace-pre-line text-tertiary">{q.description}</p>}
                  </div>
                  {q.type === "FILE" ? (
                    <FileAnswerField
                      id={fieldId}
                      value={isFileAnswer(value) ? value : null}
                      local={files[q.id] ?? null}
                      invalid={Boolean(problem)}
                      describedBy={problem ? errorId : undefined}
                      disabled={submitting}
                      onPick={(file) => void pickFile(q.id, file)}
                      onRemove={() => removeFile(q.id)}
                    />
                  ) : (
                    <QuestionField
                      question={q}
                      value={value}
                      id={fieldId}
                      invalid={Boolean(problem)}
                      describedBy={problem ? errorId : undefined}
                      disabled={submitting}
                      onChange={(v) => setAnswer(q.id, v)}
                      onBlur={() => setTouched((all) => (all.has(q.id) ? all : new Set(all).add(q.id)))}
                    />
                  )}
                  {fromProfile.has(q.id) && (
                    <p className="flex items-center gap-1.5 text-label font-normal text-tertiary">
                      <Icon icon={UserAccountIcon} size="sm" />
                      {t("fromProfile")}
                    </p>
                  )}
                  <FieldError id={errorId} size="question" className="mt-0">{problem ? problemText(problem) : null}</FieldError>
                </section>
              );
            })}

            {/* Submit stands on the left under the last card; what still needs a look follows it. */}
            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Button
                type="button"
                glyph="complete"
                className="w-full sm:w-auto"
                loading={submitting}
                loadingLabel={t("submitting")}
                disabled={uploading}
                onClick={() => void submit()}
              >
                {t("submit")}
              </Button>
              {(submitError || summary) && (
                <p role="alert" className="flex items-start gap-1.5 text-body text-secondary">
                  <Icon icon={Alert02Icon} size="sm" className="mt-0.5 shrink-0 text-danger-text" />
                  <span>{submitError ?? (summary && t(`summary.${summary.key}`, { count: summary.count }))}</span>
                </p>
              )}
            </div>
          </FormMarks>
        )}
      </div>
    </div>
  );
}

function HeaderCard({ form, headerImageUrl, children }: {
  form: FillContent;
  headerImageUrl: (fileId: string) => string | null;
  children?: ReactNode;
}) {
  const t = useTranslations("forms");
  const tFill = useTranslations("formsFill");
  const { look } = form;
  const image = look.header === "IMAGE" && look.headerFileId ? headerImageUrl(look.headerFileId) : null;
  const band = look.header !== "NONE";
  return (
    <div className="overflow-hidden rounded-card border border-divider bg-card shadow-card">
      {band &&
        (image ? (
          // eslint-disable-next-line @next/next/no-img-element -- a picture behind the session, streamed by our own route
          <img src={image} alt="" className="block h-30 w-full object-cover" />
        ) : (
          <div aria-hidden className="h-30" style={{ background: formBand(look.colour) }} />
        ))}
      <div className={cn("flex flex-col gap-1 px-4 pb-6 sm:px-7", band ? "" : "pt-7")}>
        <FormIconTile colour={look.colour} icon={look.icon} size="lg" className={cn("mb-3", band && "-mt-8")} />
        <h2 className="text-form-title break-words text-primary">{form.name.trim() || t("untitled")}</h2>
        {form.anonymous && <p className="text-body text-secondary">{tFill("anonymous")}</p>}
        {form.description && <p className="text-body break-words whitespace-pre-line text-secondary">{form.description}</p>}
        {children}
      </div>
    </div>
  );
}

function EndCard({ icon, tone, title, children }: {
  icon: typeof Tick02Icon;
  tone: "done" | "closed";
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="flex flex-col items-center gap-2 rounded-card border border-divider bg-card px-6 py-10 text-center shadow-card">
      <span
        aria-hidden
        className={cn(
          "mb-2 inline-flex size-14 items-center justify-center rounded-pill",
          tone === "done" ? "bg-status-approved-bg text-status-approved-icon" : "bg-mist text-secondary",
        )}
      >
        <Icon icon={icon} size="lg" />
      </span>
      <h3 className="text-panel-title text-primary">{title}</h3>
      {children}
    </section>
  );
}
