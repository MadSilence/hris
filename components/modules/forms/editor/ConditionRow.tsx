"use client";

import { useTranslations } from "next-intl";
import { Cancel01Icon, GitBranchIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/desact/select";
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

const TRIGGER = "h-8 w-auto max-w-60 bg-card [&_[data-slot=select-value]]:truncate";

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
          <Select
            value={on?.id ?? ""}
            onValueChange={(id) => {
              const picked = candidates.find((q) => q.id === id);
              const first = picked ? conditionAnswers(picked)[0] : undefined;
              if (picked && first !== undefined) set({ questionId: picked.id, answer: first });
            }}
          >
            <SelectTrigger size="sm" className={TRIGGER} aria-label={t("condition.pickQuestion")}>
              <SelectValue placeholder={t("condition.pickQuestion")} />
            </SelectTrigger>
            <SelectContent>
              {candidates.map((q) => (
                <SelectItem key={q.id} value={q.id} className="max-w-md">
                  <span className="truncate">{label(q)}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {t("condition.is")}
          <Select
            value={condition?.answer ?? ""}
            disabled={!on}
            onValueChange={(answer) => on && set({ questionId: on.id, answer })}
          >
            <SelectTrigger size="sm" className={TRIGGER} aria-label={t("condition.pickAnswer")}>
              <SelectValue placeholder={t("condition.pickAnswer")} />
            </SelectTrigger>
            <SelectContent>
              {on &&
                [...new Set(conditionAnswers(on))].map((answer) => (
                  <SelectItem key={answer} value={answer} className="max-w-md">
                    <span className="truncate">{answerWord(on, answer)}</span>
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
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
