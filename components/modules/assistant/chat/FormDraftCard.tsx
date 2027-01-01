"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Attachment01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  CheckmarkSquare02Icon,
  HashtagIcon,
  RadioButtonIcon,
  SlidersHorizontalIcon,
  TextAlignJustifyLeftIcon,
  TextIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/desact/badge";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { FormIconTile, saveFormDraft } from "@/components/modules/forms/shared";
import type { FormWrite, QuestionType } from "@/models/forms";
import { isRequired } from "@/models/forms/questions";
import type { AnswerBlock } from "@/models/assistant";
import { DismissedDraft, DraftCard } from "./DraftCard";

type FormBlock = Extract<AnswerBlock, { kind: "formDraft" }>;

const TYPE_ICON: Record<QuestionType, IconSvgElement> = {
  SHORT_TEXT: TextIcon,
  LONG_TEXT: TextAlignJustifyLeftIcon,
  NUMBER: HashtagIcon,
  DATE: Calendar03Icon,
  YES_NO: CheckmarkCircle02Icon,
  SINGLE_CHOICE: RadioButtonIcon,
  MULTIPLE_CHOICE: CheckmarkSquare02Icon,
  PROFILE_FIELD: UserIcon,
  SCALE: SlidersHorizontalIcon,
  FILE: Attachment01Icon,
};

/** A draft opens in the company's own colour with the default icon; the person picks another in Look. */
export const formWriteOf = (form: FormBlock["form"]): FormWrite => ({
  name: form.name,
  description: form.description,
  category: form.category,
  colour: "ACCENT",
  icon: "TASK",
  header: "COLOR",
  headerFileId: null,
  questions: form.questions,
});

/**
 * A form drafted in the chat. Nothing is created from the chat: Open in editor hands the draft to a new form's editor
 * in this tab, and the form exists once the person saves it there.
 */
export const FormDraftCard: React.FC<{
  block: FormBlock;
  onChange: (block: AnswerBlock) => void;
  onNavigate?: () => void;
}> = ({ block, onChange, onNavigate }) => {
  const t = useTranslations("assistant.formCard");
  const router = useRouter();
  const { form } = block;

  if (block.state === "dismissed") return <DismissedDraft name={form.name} />;

  const open = () => {
    const draftId = saveFormDraft(formWriteOf(form));
    onNavigate?.();
    router.push(`/forms/new?draft=${encodeURIComponent(draftId)}&from=chat`);
  };

  return (
    <DraftCard
      slot="form-draft-card"
      title={form.name}
      tile={<FormIconTile colour="ACCENT" icon="TASK" />}
      kind={
        <Badge data-slot="form-category" className="rounded-pill bg-status-approved-bg text-status-approved-text">
          {t(`category.${form.category}`)}
        </Badge>
      }
      onDismiss={() => onChange({ ...block, state: "dismissed" })}
      onOpen={open}
    >
      <ol aria-label={t("questions")} className="flex flex-col rounded-tint border border-divider px-4 py-1">
        {form.questions.map((q, i) => (
          <li key={q.id} className="flex items-start gap-3 border-t border-mist py-3 first:border-t-0">
            <span className="w-5 shrink-0 text-hint font-semibold text-tertiary tabular-nums">{i + 1}</span>
            <span className="min-w-0 flex-1 text-body text-primary">{q.label}</span>
            <span className="flex shrink-0 items-center gap-1.5 text-hint text-tertiary">
              <Icon icon={TYPE_ICON[q.type]} size="sm" className="size-3.5" />
              {t(`questionType.${q.type}`)}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-hint text-tertiary">
        {t("summary", { count: form.questions.length, required: form.questions.filter(isRequired).length })}
      </p>
    </DraftCard>
  );
};
