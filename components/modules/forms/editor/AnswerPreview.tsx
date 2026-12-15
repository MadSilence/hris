"use client";

import { useTranslations } from "next-intl";
import { Attachment01Icon, Calendar03Icon, Cancel01Icon, StarIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { SCALE_POINTS, type AnswerShape, type FormQuestion } from "@/models/forms";
import { answerShape } from "@/models/forms/questions";

export const PREVIEW_BOX = "flex min-h-10 items-center gap-2 rounded-popover border border-divider bg-subtle px-3 text-body text-tertiary";

/** A choice's mark: round for one, square for several. */
export function ChoiceMark({ several, dashed = false }: { several: boolean; dashed?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn("size-4 shrink-0 border border-strong", several ? "rounded-glyph" : "rounded-pill", dashed && "border-dashed")}
    />
  );
}

function FieldBox({ shape }: { shape: AnswerShape | "FILE" }) {
  const t = useTranslations("formsEditor");
  if (shape === "LONG_TEXT") return <div className={cn(PREVIEW_BOX, "h-20 items-start pt-2.5")}>{t("answer.LONG_TEXT")}</div>;
  if (shape === "DATE") {
    return (
      <div className={cn(PREVIEW_BOX, "w-60 justify-between")}>
        {t("answer.DATE")}
        <Icon icon={Calendar03Icon} size="sm" />
      </div>
    );
  }
  if (shape === "FILE") {
    return (
      <div className={cn(PREVIEW_BOX, "border-dashed")}>
        <Icon icon={Attachment01Icon} size="sm" />
        {t("answer.FILE")}
      </div>
    );
  }
  if (shape === "NUMBER") return <div className={cn(PREVIEW_BOX, "w-60")}>{t("answer.NUMBER")}</div>;
  return <div className={PREVIEW_BOX}>{t("answer.SHORT_TEXT")}</div>;
}

export function YesNoPreview() {
  const t = useTranslations("forms");
  return (
    <div className="flex flex-wrap gap-2">
      {[
        { icon: Tick02Icon, word: t("yes") },
        { icon: Cancel01Icon, word: t("no") },
      ].map(({ icon, word }) => (
        <span key={word} className="flex h-11 w-40 items-center justify-center gap-2 rounded-tint border border-field bg-card text-body font-medium text-primary">
          <Icon icon={icon} size="sm" />
          {word}
        </span>
      ))}
    </div>
  );
}

/** The options as the person will see them; a blank option reads as its placeholder. */
export function OptionsPreview({ options, several }: { options: string[]; several: boolean }) {
  const t = useTranslations("formsEditor");
  return (
    <ul className="flex flex-col gap-0.5">
      {options.map((o, i) => (
        <li key={i} className="flex min-h-9 items-center gap-2.5 text-body text-secondary">
          <ChoiceMark several={several} />
          <span className={cn("min-w-0 break-words", !o.trim() && "text-tertiary")}>{o.trim() || t("answer.option", { number: i + 1 })}</span>
        </li>
      ))}
    </ul>
  );
}

export function ScalePreview({ question }: { question: FormQuestion }) {
  const stars = question.scale?.style === "STARS";
  const points = Array.from({ length: SCALE_POINTS }, (_, i) => i + 1);
  if (stars) {
    return (
      <div className="flex gap-2 text-strong">
        {points.map((p) => (
          <Icon key={p} icon={StarIcon} className="size-8" />
        ))}
      </div>
    );
  }
  const low = question.scale?.low?.trim();
  const high = question.scale?.high?.trim();
  return (
    <div className="flex w-max max-w-full flex-col gap-2">
      <div className="flex gap-3">
        {points.map((p) => (
          <span
            key={p}
            className="flex size-11 items-center justify-center rounded-pill border border-field bg-card font-heading text-card-title text-secondary"
          >
            {p}
          </span>
        ))}
      </div>
      {(low || high) && (
        <div className="flex justify-between gap-4 text-label font-normal text-tertiary">
          <span className="min-w-0 break-words">{low}</span>
          <span className="min-w-0 break-words text-right">{high}</span>
        </div>
      )}
    </div>
  );
}

/** A question's answer field, quiet and not editable: the folded card, and the open card for the fixed kinds. */
export function AnswerPreview({ question }: { question: FormQuestion }) {
  switch (question.type) {
    case "SCALE":
      return <ScalePreview question={question} />;
    case "FILE":
      return <FieldBox shape="FILE" />;
    case "YES_NO":
      return <YesNoPreview />;
    case "SINGLE_CHOICE":
    case "MULTIPLE_CHOICE":
      return <OptionsPreview options={question.options ?? []} several={question.type === "MULTIPLE_CHOICE"} />;
    case "PROFILE_FIELD": {
      const shape = answerShape(question);
      if (!shape) return null;
      if (shape === "YES_NO") return <YesNoPreview />;
      if (shape === "SINGLE_CHOICE" || shape === "MULTIPLE_CHOICE") {
        return <OptionsPreview options={question.options ?? []} several={shape === "MULTIPLE_CHOICE"} />;
      }
      return <FieldBox shape={shape} />;
    }
    default:
      return <FieldBox shape={question.type} />;
  }
}
