"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/desact/select";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { FormQuestion, ProfileField, ScaleStyle } from "@/models/forms";
import { AnswerPreview, ChoiceMark, ScalePreview } from "./AnswerPreview";
import { addOption, LIMITS, patchQuestion, removeOption, renameOption, withField } from "./editorModel";

export type UpdateQuestions = (change: (questions: FormQuestion[]) => FormQuestion[]) => void;

function ChoicesEditor({ question, update }: { question: FormQuestion; update: UpdateQuestions }) {
  const t = useTranslations("formsEditor");
  const options = question.options ?? [];
  const several = question.type === "MULTIPLE_CHOICE";
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (focusIndex === null) return;
    refs.current[focusIndex]?.focus();
    setFocusIndex(null);
  }, [focusIndex, options.length]);

  const add = () => {
    update((qs) => addOption(qs, question.id));
    setFocusIndex(options.length);
  };

  return (
    <ul className="flex flex-col gap-0.5">
      {options.map((option, i) => (
        <li key={i} className="group/option flex min-h-9 items-center gap-2.5">
          <ChoiceMark several={several} />
          <input
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={option}
            maxLength={LIMITS.option}
            placeholder={t("answer.option", { number: i + 1 })}
            aria-label={t("answer.option", { number: i + 1 })}
            onChange={(e) => {
              // Read now: the updater runs after the event, when React has let go of its target.
              const value = e.currentTarget.value;
              update((qs) => renameOption(qs, question.id, i, value));
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              if (i === options.length - 1 && options.length < LIMITS.options) add();
              else setFocusIndex(i + 1);
            }}
            className="min-w-0 flex-1 border-b border-transparent bg-transparent py-1.5 text-body text-primary outline-none placeholder:text-tertiary hover:border-divider focus:border-accent"
          />
          <button
            type="button"
            aria-label={t("answer.removeOption", { number: i + 1 })}
            onClick={() => update((qs) => removeOption(qs, question.id, i))}
            className="flex size-6 shrink-0 items-center justify-center rounded-control text-disabled outline-none hover:bg-mist hover:text-secondary focus-visible:shadow-focus"
          >
            <Icon icon={Cancel01Icon} size="sm" />
          </button>
        </li>
      ))}
      {options.length < LIMITS.options && (
        <li>
          <button
            type="button"
            onClick={add}
            className="flex min-h-9 items-center gap-2.5 rounded-control text-body font-medium text-accent-text outline-none focus-visible:shadow-focus"
          >
            <ChoiceMark several={several} dashed />
            {t("answer.addOption")}
          </button>
        </li>
      )}
    </ul>
  );
}

function ProfileFieldEditor({
  question,
  fields,
  update,
}: {
  question: FormQuestion;
  fields: ProfileField[] | undefined;
  update: UpdateQuestions;
}) {
  const t = useTranslations("formsEditor");
  const current = question.field;
  const known = fields ?? [];
  const missing = current && !known.some((f) => f.attributeId === current.attributeId);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5 rounded-popover bg-subtle px-3 py-2">
        <div className="flex flex-wrap items-center gap-2 text-label font-normal text-secondary">
          {t("field.savesTo")}
          <Select
            value={current?.attributeId ?? ""}
            onValueChange={(id) => {
              const field = known.find((f) => f.attributeId === id);
              if (field) update((qs) => patchQuestion(qs, question.id, (q) => withField(q, field)));
            }}
          >
            <SelectTrigger size="sm" className="w-auto max-w-full bg-card">
              <SelectValue placeholder={t("field.pick")} />
            </SelectTrigger>
            <SelectContent>
              {missing && current && (
                <SelectItem value={current.attributeId} disabled>
                  {current.name ?? t("field.pick")}
                </SelectItem>
              )}
              {known.map((f) => (
                <SelectItem key={f.attributeId} value={f.attributeId}>
                  {f.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <p className="text-hint text-tertiary">{fields && fields.length === 0 ? t("field.none") : t("field.hint")}</p>
      </div>
      {current && <AnswerPreview question={question} />}
    </div>
  );
}

function ScaleEditor({ question, update }: { question: FormQuestion; update: UpdateQuestions }) {
  const t = useTranslations("formsEditor");
  const scale = question.scale ?? { style: "NUMBERS" as const, low: null, high: null };
  const set = (patch: Partial<typeof scale>) =>
    update((qs) => patchQuestion(qs, question.id, (q) => ({ ...q, scale: { ...(q.scale ?? scale), ...patch } })));
  const end = (which: "low" | "high", point: number) => (
    <label className="flex h-10 w-50 max-w-full items-center gap-2 rounded-popover border border-divider bg-card px-3 focus-within:border-accent focus-within:shadow-focus">
      <b className="text-body font-medium text-tertiary">{point}</b>
      <input
        value={scale[which] ?? ""}
        maxLength={LIMITS.scaleLabel}
        placeholder={t("answer.endLabel")}
        aria-label={t(which === "low" ? "answer.lowLabel" : "answer.highLabel")}
        onChange={(e) => set({ [which]: e.currentTarget.value })}
        className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
      />
    </label>
  );
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="text-label font-normal text-tertiary">{t("answer.showAs")}</span>
        <SegmentedControl<ScaleStyle>
          aria-label={t("answer.showAs")}
          fill={false}
          value={scale.style}
          onChange={(style) => set({ style })}
          options={[
            { value: "NUMBERS", label: t("answer.numbers") },
            {
              value: "STARS",
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <Icon icon={StarIcon} size="sm" />
                  {t("answer.stars")}
                </span>
              ),
            },
          ]}
        />
      </div>
      <ScalePreview question={{ ...question, scale: { ...scale, low: null, high: null } }} />
      {scale.style === "NUMBERS" && (
        <div className="flex flex-wrap gap-3">
          {end("low", 1)}
          {end("high", 5)}
        </div>
      )}
    </div>
  );
}

/** The open card's answer area: options, a profile field or a scale are set up here; the rest is a preview. */
export function AnswerEditor({
  question,
  fields,
  update,
}: {
  question: FormQuestion;
  fields: ProfileField[] | undefined;
  update: UpdateQuestions;
}) {
  switch (question.type) {
    case "SINGLE_CHOICE":
    case "MULTIPLE_CHOICE":
      return <ChoicesEditor question={question} update={update} />;
    case "PROFILE_FIELD":
      return <ProfileFieldEditor question={question} fields={fields} update={update} />;
    case "SCALE":
      return <ScaleEditor question={question} update={update} />;
    default:
      return <AnswerPreview question={question} />;
  }
}
