"use client";

import { useTranslations } from "next-intl";
import { Cancel01Icon, GitBranchIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import type { FormQuestion } from "@/models/forms";
import { answerShape, conditionAnswers } from "@/models/forms/questions";
import { conditionCandidates, patchQuestion } from "./editorModel";
import type { UpdateQuestions } from "./AnswerEditor";

/** How a condition's answer reads: Yes / No in the reader's language, an option as it was typed. */
export function useAnswerWord() {
  const t = useTranslations("forms");
  return (on: FormQuestion | undefined, answer: string) =>
    on && answerShape(on) === "YES_NO" ? (answer.toUpperCase() === "YES" ? t("yes") : t("no")) : answer;
}

const FIELD = "h-8 w-56";

/** "Show only if [an earlier question] is [one of its answers]" and × — inside the open card. */
export function ConditionRow({
  question,
  questions,
  update,
  onRemove,
}: {
  question: FormQuestion;
  questions: FormQuestion[];
  update: UpdateQuestions;
  onRemove: () => void;
}) {
  const t = useTranslations("formsEditor");
  const answerWord = useAnswerWord();
  const candidates = conditionCandidates(questions, question.id);
  const condition = question.condition ?? null;
  const on = condition ? candidates.find((q) => q.id === condition.questionId) : undefined;
  const label = (q: FormQuestion) => q.label.trim() || t("question.untitled");

  const set = (next: FormQuestion["condition"]) => update((qs) => patchQuestion(qs, question.id, (q) => ({ ...q, condition: next })));

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-popover bg-subtle py-2 pr-2 pl-3 text-label font-normal text-secondary">
      <Icon icon={GitBranchIcon} size="sm" />
      {candidates.length === 0 ? (
        <span className="min-w-0 flex-1">{t("condition.noEarlier")}</span>
      ) : (
        <>
          {t("condition.showOnlyIf")}
          <SearchableSelect
            aria-label={t("condition.pickQuestion")}
            options={candidates.map((q) => ({ value: q.id, label: label(q) }))}
            value={on?.id ?? null}
            onChange={(id) => {
              if (id === on?.id) return;
              const picked = candidates.find((q) => q.id === id);
              const first = picked ? conditionAnswers(picked)[0] : undefined;
              if (picked && first !== undefined) set({ questionId: picked.id, answer: first });
            }}
            placeholder={t("condition.pickQuestion")}
            findLabel={t("condition.findQuestion")}
            clearable={false}
            className={FIELD}
          />
          {t("condition.is")}
          <SearchableSelect
            aria-label={t("condition.pickAnswer")}
            options={on ? [...new Set(conditionAnswers(on))].map((answer) => ({ value: answer, label: answerWord(on, answer) })) : []}
            value={condition?.answer ?? null}
            onChange={(answer) => on && answer && set({ questionId: on.id, answer })}
            placeholder={t("condition.pickAnswer")}
            findLabel={t("condition.findAnswer")}
            clearable={false}
            disabled={!on}
            className={FIELD}
          />
          <span className="grow" />
        </>
      )}
      <button
        type="button"
        aria-label={t("condition.remove")}
        onClick={() => {
          set(null);
          onRemove();
        }}
        className="flex size-6 shrink-0 items-center justify-center rounded-control text-tertiary outline-none hover:bg-mist hover:text-secondary focus-visible:shadow-focus"
      >
        <Icon icon={Cancel01Icon} size="sm" />
      </button>
    </div>
  );
}
