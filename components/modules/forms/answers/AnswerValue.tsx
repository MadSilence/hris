"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Attachment01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useDateFormatter, useDisplayLocale } from "@/lib/date";
import { cn } from "@/lib/cn";
import { SCALE_POINTS, type FileAnswer, type QuestionType } from "@/models/forms";
import { fileHref, isBlank, isFileAnswer } from "./answersMath";

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** An answered file: a link that downloads it with the reader's session. */
export const FileLink: React.FC<{ file: FileAnswer; sendingId: string | null; className?: string }> = ({ file, sendingId, className }) => (
  <a
    href={fileHref(file, sendingId)}
    download={file.name}
    className={cn("flex min-w-0 items-center gap-2.5 text-body text-primary underline-offset-4 hover:underline", className)}
  >
    <Icon icon={Attachment01Icon} size="sm" className="shrink-0 text-tertiary" />
    <span className="truncate">{file.name}</span>
  </a>
);

/** A text answer as a quote: the soft bubble the summary and the windows share. */
export const Quote: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn("rounded-tint bg-subtle px-4 py-3 text-body whitespace-pre-wrap break-words text-primary", className)}>{children}</div>
);

/** A short answer in words: "Yes", a date, a number, the options joined. For lists and the summary's quotes. */
export const useAnswerText = () => {
  const t = useTranslations("forms");
  const formatDate = useDateFormatter();
  const locale = useDisplayLocale();
  return React.useCallback(
    (value: unknown): string => {
      if (isBlank(value)) return "";
      if (typeof value === "boolean") return value ? t("yes") : t("no");
      if (typeof value === "number") return new Intl.NumberFormat(locale).format(value);
      if (typeof value === "string" && ISO_DAY.test(value)) return formatDate(value, { style: "medium" });
      if (Array.isArray(value)) return value.map(String).join(", ");
      if (isFileAnswer(value)) return value.name;
      return String(value);
    },
    [t, formatDate, locale],
  );
};

/** One answer in the person window, drawn as its question asks: chips for choices, dots for a scale, a link for a file. */
export const AnswerValue: React.FC<{ type: QuestionType; value: unknown; sendingId: string | null }> = ({ type, value, sendingId }) => {
  const t = useTranslations("formsAnswers");
  const text = useAnswerText();
  if (isBlank(value)) return <p className="text-body text-tertiary">{t("answers.person.notAnswered")}</p>;

  if (type === "SCALE" && typeof value === "number") {
    return (
      <div className="flex gap-2">
        {Array.from({ length: SCALE_POINTS }, (_, i) => i + 1).map((n) => (
          <span
            key={n}
            aria-current={n === value || undefined}
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-pill text-label",
              n === value ? "bg-accent font-semibold text-on-accent" : "border border-field text-disabled",
            )}
          >
            {n}
          </span>
        ))}
      </div>
    );
  }
  if (isFileAnswer(value)) return <FileLink file={value} sendingId={sendingId} />;
  if (Array.isArray(value)) {
    return (
      <div className="flex flex-wrap gap-2">
        {value.map((v) => (
          <span key={String(v)} className="inline-flex h-8 items-center rounded-pill bg-accent-subtle px-3.5 text-body font-medium text-accent-text">
            {String(v)}
          </span>
        ))}
      </div>
    );
  }
  if (typeof value === "string" && ISO_DAY.test(value)) {
    return (
      <p className="flex items-center gap-2 text-form-answer text-primary">
        <Icon icon={Calendar03Icon} size="sm" className="text-tertiary" />
        {text(value)}
      </p>
    );
  }
  if (type === "LONG_TEXT") return <Quote>{text(value)}</Quote>;
  return <p className="text-form-answer break-words text-primary">{text(value)}</p>;
};
