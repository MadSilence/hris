"use client";

import { useTranslations } from "next-intl";
import { Cancel01Icon, StarIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Textarea } from "@/components/desact/textarea";
import { Checkbox } from "@/components/desact/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { DatePicker } from "@/components/ui/DatePicker";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { cn } from "@/lib/cn";
import { SCALE_POINTS, type Answer, type FormQuestion } from "@/models/forms";
import { answerShape } from "@/models/forms/questions";
import { optionsOf } from "./answers";

// The server's own limits on a text answer; the field stops there rather than the server refusing it.
const SHORT_TEXT_MAX = 500;
const LONG_TEXT_MAX = 4000;

export type FieldProps = {
  question: FormQuestion;
  value: Answer | undefined;
  onChange: (value: Answer | undefined) => void;
  /** Leaving a field: a number typed wrong says so then, not on every keystroke. */
  onBlur?: () => void;
  id: string;
  invalid: boolean;
  describedBy?: string;
  disabled?: boolean;
};

/** One question's answer control, by the shape its answer takes. A file question is drawn by `FileAnswerField`. */
export function QuestionField(props: FieldProps) {
  const { question: q } = props;
  if (q.type === "SCALE") return <ScaleField {...props} />;
  switch (answerShape(q)) {
    case "LONG_TEXT":
      return <TextField {...props} long />;
    case "NUMBER":
      return <NumberField {...props} />;
    case "DATE":
      return <DateField {...props} />;
    case "YES_NO":
      return <YesNoField {...props} />;
    case "SINGLE_CHOICE":
      return <OneChoiceField {...props} />;
    case "MULTIPLE_CHOICE":
      return <SeveralChoicesField {...props} />;
    default:
      return <TextField {...props} />;
  }
}

function TextField({ value, onChange, onBlur, id, invalid, describedBy, disabled, long }: FieldProps & { long?: boolean }) {
  const t = useTranslations("formsFill");
  const common = {
    id,
    value: typeof value === "string" ? value : "",
    placeholder: t("yourAnswer"),
    disabled,
    onBlur,
    "aria-invalid": invalid || undefined,
    "aria-describedby": describedBy,
  };
  return long ? (
    <Textarea {...common} maxLength={LONG_TEXT_MAX} rows={3} onChange={(e) => onChange(e.target.value)} />
  ) : (
    <Input {...common} className="h-10" maxLength={SHORT_TEXT_MAX} onChange={(e) => onChange(e.target.value)} />
  );
}

function NumberField({ value, onChange, onBlur, id, invalid, describedBy, disabled }: FieldProps) {
  const t = useTranslations("formsFill");
  return (
    <DecimalInput
      id={id}
      className="h-10 sm:w-56"
      value={typeof value === "string" ? value : typeof value === "number" ? String(value) : ""}
      placeholder={t("number")}
      disabled={disabled}
      onBlur={onBlur}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onValueChange={onChange}
    />
  );
}

function DateField({ question, value, onChange, id, invalid, disabled }: FieldProps) {
  const t = useTranslations("formsFill");
  return (
    <DatePicker
      id={id}
      className="sm:w-56"
      value={typeof value === "string" ? value : ""}
      onChange={(v) => onChange(v || undefined)}
      placeholder={t("datePlaceholder")}
      ariaLabel={question.label}
      invalid={invalid}
      disabled={disabled}
    />
  );
}

function YesNoField({ question, value, onChange, invalid, describedBy, disabled }: FieldProps) {
  const t = useTranslations("forms");
  const choices = [
    { answer: true, label: t("yes"), icon: Tick02Icon },
    { answer: false, label: t("no"), icon: Cancel01Icon },
  ];
  return (
    <div
      role="radiogroup"
      aria-label={question.label}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className="grid grid-cols-2 gap-2 sm:flex"
    >
      {choices.map((c) => {
        const on = value === c.answer;
        return (
          <button
            key={c.label}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={disabled}
            // Picking the picked one again takes the answer back: there is no other way to leave a yes/no unanswered.
            onClick={() => onChange(on ? undefined : c.answer)}
            className={cn(
              "inline-flex h-11 items-center justify-center gap-2 rounded-control border text-body font-medium transition-colors sm:w-40",
              on ? "border-accent bg-accent-subtle text-accent" : "border-field bg-card text-primary hover:bg-subtle",
              "disabled:cursor-not-allowed disabled:opacity-60",
            )}
          >
            <Icon icon={c.icon} size="sm" className={on ? undefined : "text-tertiary"} />
            {c.label}
          </button>
        );
      })}
    </div>
  );
}

function OneChoiceField({ question, value, onChange, id, invalid, describedBy, disabled }: FieldProps) {
  return (
    <RadioGroup
      aria-label={question.label}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      value={typeof value === "string" ? value : ""}
      onValueChange={(v) => onChange(v)}
      disabled={disabled}
      className="gap-0"
    >
      {optionsOf(question).map((o, i) => (
        <label key={o} htmlFor={`${id}-${i}`} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-body text-primary">
          <RadioGroupItem id={`${id}-${i}`} value={o} />
          {o}
        </label>
      ))}
    </RadioGroup>
  );
}

function SeveralChoicesField({ question, value, onChange, id, describedBy, disabled }: FieldProps) {
  const picked = Array.isArray(value) ? value.map(String) : [];
  const options = optionsOf(question);
  return (
    <div role="group" aria-label={question.label} aria-describedby={describedBy}>
      {options.map((o, i) => (
        <label key={o} htmlFor={`${id}-${i}`} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-body text-primary">
          <Checkbox
            id={`${id}-${i}`}
            checked={picked.includes(o)}
            disabled={disabled}
            // Kept in the form's order of options, whatever order they were ticked in.
            onCheckedChange={(c) => onChange(options.filter((x) => (x === o ? c === true : picked.includes(x))))}
          />
          {o}
        </label>
      ))}
    </div>
  );
}

function ScaleField({ question, value, onChange, invalid, describedBy, disabled }: FieldProps) {
  const t = useTranslations("formsFill");
  const points = Array.from({ length: SCALE_POINTS }, (_, i) => i + 1);
  const picked = typeof value === "number" ? value : null;
  const stars = question.scale?.style === "STARS";
  const low = question.scale?.low;
  const high = question.scale?.high;
  return (
    <div className="flex w-fit flex-col gap-2">
      <div
        role="radiogroup"
        aria-label={question.label}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        className={cn("flex", stars ? "gap-1" : "gap-3")}
      >
        {points.map((n) => {
          const on = picked === n;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={stars ? t("scaleOf", { value: n, max: SCALE_POINTS }) : undefined}
              disabled={disabled}
              onClick={() => onChange(on ? undefined : n)}
              className={cn(
                "inline-flex items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                stars
                  ? "size-10 rounded-control hover:bg-subtle"
                  : cn(
                      "size-11 rounded-pill border font-heading text-card-title leading-5 tabular-nums",
                      on ? "border-accent bg-accent text-on-accent" : "border-field bg-card text-primary hover:bg-subtle",
                    ),
              )}
            >
              {stars ? (
                <Icon icon={StarIcon} size="lg" className={picked !== null && n <= picked ? "fill-current text-accent" : "text-strong"} />
              ) : (
                n
              )}
            </button>
          );
        })}
      </div>
      {!stars && (low || high) && (
        <div className="flex justify-between gap-4 text-label font-normal text-tertiary">
          <span>{low}</span>
          <span>{high}</span>
        </div>
      )}
    </div>
  );
}
