"use client";

import { forwardRef, useState, type ComponentProps, type HTMLAttributes, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowDown01Icon,
  Copy01Icon,
  Delete02Icon,
  DragDropHorizontalIcon,
  GitBranchIcon,
  TextAlignLeftIcon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { FieldError } from "@/components/desact/field-error";
import { Switch } from "@/components/desact/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { cn } from "@/lib/cn";
import { QUESTION_TYPES, type FormQuestion, type ProfileField } from "@/models/forms";
import { AnswerPreview } from "./AnswerPreview";
import { AnswerEditor, type UpdateQuestions } from "./AnswerEditor";
import { ConditionRow, useAnswerWord } from "./ConditionRow";
import { LIMITS, patchQuestion, withType } from "./editorModel";
import { QUESTION_TYPE_ICON } from "./questionTypeIcons";

export const CARD = "rounded-card border bg-card shadow-raised";

/** What dnd-kit hands the drag handle. */
export type DragHandle = { ref: (node: HTMLElement | null) => void; props: HTMLAttributes<HTMLElement> };

const Grip = ({ handle, visible }: { handle?: DragHandle; visible: boolean }) => {
  const t = useTranslations("formsEditor");
  if (!handle) return null;
  return (
    <span className="flex justify-center">
      <span
        ref={handle.ref}
        {...handle.props}
        aria-label={t("question.drag")}
        className={cn(
          "flex h-5 w-10 cursor-grab touch-none items-center justify-center rounded-control text-disabled outline-none hover:text-secondary focus-visible:shadow-focus active:cursor-grabbing",
          !visible && "opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100",
        )}
      >
        <Icon icon={DragDropHorizontalIcon} />
      </span>
    </span>
  );
};

const UNSAID_CARD = "border-danger ring-3 ring-status-declined-bg";

/** Under a question Send found with no text. */
const TextNeeded = () => {
  const t = useTranslations("formsEditor");
  return <FieldError className="mt-0">{t("question.textNeeded")}</FieldError>;
};

function QuestionText({ question, unsaid, className }: { question: FormQuestion; unsaid?: boolean; className?: string }) {
  const t = useTranslations("formsEditor");
  const text = question.label.trim();
  if (unsaid) {
    return <p className="border-b border-divider pb-3.25 text-card-title text-disabled">{t("question.placeholder")}</p>;
  }
  return (
    <p className={cn("text-card-title break-words", text ? "text-primary" : "text-tertiary", className)}>
      {text || t("question.untitled")}
      {question.required !== false && <RequiredMark />}
    </p>
  );
}

/** "Only if “{question}” is {answer}" above a folded question that waits on another. */
function ConditionChip({ question, questions }: { question: FormQuestion; questions: FormQuestion[] }) {
  const t = useTranslations("formsEditor");
  const answerWord = useAnswerWord();
  const c = question.condition;
  if (!c) return null;
  const on = questions.find((q) => q.id === c.questionId);
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 self-start rounded-tag bg-mist px-2 py-1.5 text-hint font-medium text-secondary">
      <Icon icon={GitBranchIcon} size="sm" className="text-tertiary" />
      <span className="min-w-0 break-words">
        {t("condition.chip", { question: on?.label.trim() || t("question.untitled"), answer: answerWord(on, c.answer) })}
      </span>
    </span>
  );
}

type CardProps = {
  question: FormQuestion;
  questions: FormQuestion[];
  handle?: DragHandle;
  dragging?: boolean;
  /** Send found it with no text. */
  unsaid?: boolean;
};

/** A question not being edited: its text, its description and a quiet preview; a click opens it. */
export const FoldedQuestionCard = forwardRef<HTMLDivElement, CardProps & { onOpen?: () => void; className?: string }>(
  function FoldedQuestionCard({ question, questions, handle, dragging, unsaid, onOpen, className }, ref) {
    const t = useTranslations("formsEditor");
    return (
      <div
        ref={ref}
        data-question={question.id}
        role={onOpen ? "button" : undefined}
        tabIndex={onOpen ? 0 : undefined}
        aria-label={onOpen ? t("question.edit", { label: question.label.trim() || t("question.untitled") }) : undefined}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (onOpen && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onOpen();
          }
        }}
        className={cn(
          CARD,
          "group/card flex flex-col gap-3 border-divider px-6 pt-2 pb-5 outline-none",
          onOpen && "cursor-pointer hover:border-strong focus-visible:shadow-focus",
          dragging && "opacity-40",
          !handle && "pt-6",
          unsaid && [UNSAID_CARD, "hover:border-danger"],
          className,
        )}
      >
        <Grip handle={handle} visible={false} />
        <ConditionChip question={question} questions={questions} />
        <div className="flex flex-col gap-1">
          <QuestionText question={question} unsaid={unsaid} />
          {question.description?.trim() && <p className="text-body break-words whitespace-pre-line text-secondary">{question.description}</p>}
        </div>
        <AnswerPreview question={question} />
        {unsaid && <TextNeeded />}
      </div>
    );
  },
);

function StripButton({
  icon,
  label,
  pressed,
  onClick,
}: {
  icon: IconSvgElement;
  label: string;
  pressed?: boolean;
  onClick: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={pressed}
          onClick={onClick}
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-control outline-none focus-visible:shadow-focus",
            pressed ? "bg-accent-subtle text-accent-text" : "text-tertiary hover:bg-mist hover:text-primary",
          )}
        >
          <Icon icon={icon} />
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

const Divider = () => <span aria-hidden className="h-5 w-px shrink-0 bg-divider" />;

const AutoText = ({
  className,
  ...props
}: ComponentProps<"textarea">) => (
  <textarea
    rows={1}
    {...props}
    onKeyDown={(e) => {
      // One line of text: Enter does not start a new one.
      if (e.key === "Enter") e.preventDefault();
      props.onKeyDown?.(e);
    }}
    className={cn("field-sizing-content w-full min-w-0 resize-none bg-transparent outline-none placeholder:text-tertiary", className)}
  />
);

/** The question being edited: its text, description, condition, answer, and the strip of what can be done with it. */
export function OpenQuestionCard({
  question,
  questions,
  handle,
  dragging,
  unsaid,
  fields,
  focusOnMount,
  update,
  onDuplicate,
  onDelete,
}: CardProps & {
  fields: ProfileField[] | undefined;
  focusOnMount: boolean;
  update: UpdateQuestions;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const t = useTranslations("formsEditor");
  const tForms = useTranslations("forms");
  const [conditionOpen, setConditionOpen] = useState(Boolean(question.condition));
  const [focusDescription, setFocusDescription] = useState(false);
  const patch = (change: (q: FormQuestion) => FormQuestion) => update((qs) => patchQuestion(qs, question.id, change));
  const hasDescription = question.description !== null && question.description !== undefined;
  const showCondition = conditionOpen || Boolean(question.condition);

  // Delete stands last, Duplicate beside it, so several questions can go in a row without moving the pointer.
  const strip: ReactNode = (
    <div className="-mx-6 flex flex-wrap items-center gap-3 border-t border-mist px-4 py-2.5">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={t("question.type")}
            className="flex h-8 items-center gap-2 rounded-control bg-mist pr-2 pl-2.5 text-label text-secondary outline-none hover:text-primary focus-visible:shadow-focus"
          >
            <Icon icon={QUESTION_TYPE_ICON[question.type]} size="sm" />
            {tForms(`questionType.${question.type}`)}
            <Icon icon={ArrowDown01Icon} size="sm" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="top">
          {QUESTION_TYPES.map((type) => (
            <DropdownMenuItem key={type} onSelect={() => patch((q) => withType(q, type))}>
              <Icon icon={QUESTION_TYPE_ICON[type]} size="sm" />
              {tForms(`questionType.${type}`)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <label className="-ml-2 flex items-center gap-2 text-label font-normal text-primary">
        {t("question.required")}
        <Switch checked={question.required !== false} onCheckedChange={(required) => patch((q) => ({ ...q, required }))} />
      </label>
      <span className="grow" />
      <StripButton
        icon={TextAlignLeftIcon}
        label={t("question.addDescription")}
        pressed={hasDescription}
        onClick={() => {
          if (hasDescription) patch((q) => ({ ...q, description: null }));
          else {
            patch((q) => ({ ...q, description: "" }));
            setFocusDescription(true);
          }
        }}
      />
      <StripButton
        icon={GitBranchIcon}
        label={t("question.showOnlyIf")}
        pressed={showCondition}
        onClick={() => {
          if (showCondition) {
            patch((q) => ({ ...q, condition: null }));
            setConditionOpen(false);
          } else setConditionOpen(true);
        }}
      />
      <Divider />
      <StripButton icon={Copy01Icon} label={t("question.duplicate")} onClick={onDuplicate} />
      <StripButton icon={Delete02Icon} label={t("question.delete")} onClick={onDelete} />
    </div>
  );

  return (
    <div
      data-question={question.id}
      className={cn(CARD, "group/card flex flex-col gap-3 border-accent px-6 pt-2 shadow-focus", dragging && "opacity-40", !handle && "pt-6")}
    >
      <Grip handle={handle} visible />
      <AutoText
        autoFocus={focusOnMount}
        value={question.label}
        maxLength={LIMITS.label}
        placeholder={t("question.placeholder")}
        aria-label={t("question.label")}
        aria-invalid={unsaid || undefined}
        onChange={(e) => {
          const label = e.currentTarget.value.replace(/\n/g, " ");
          patch((q) => ({ ...q, label }));
        }}
        className={cn("rounded-control border px-3 py-3 text-body font-medium text-primary", unsaid ? UNSAID_CARD : "border-accent shadow-focus")}
      />
      {unsaid && <TextNeeded />}
      {hasDescription && (
        <AutoText
          autoFocus={focusDescription}
          value={question.description ?? ""}
          maxLength={LIMITS.questionDescription}
          placeholder={t("question.descriptionPlaceholder")}
          aria-label={t("question.descriptionPlaceholder")}
          onChange={(e) => {
            const description = e.currentTarget.value.replace(/\n/g, " ");
            patch((q) => ({ ...q, description }));
          }}
          className="px-3 pt-0.5 pb-2 text-body text-secondary"
        />
      )}
      {showCondition && (
        <ConditionRow question={question} questions={questions} update={update} onRemove={() => setConditionOpen(false)} />
      )}
      <AnswerEditor question={question} fields={fields} update={update} />
      {strip}
    </div>
  );
}
