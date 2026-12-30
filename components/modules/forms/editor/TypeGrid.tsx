"use client";

import { useTranslations } from "next-intl";
import { Add01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { QUESTION_TYPES, type QuestionType } from "@/models/forms";
import { QUESTION_TYPE_ICON } from "./questionTypeIcons";
import { useHint } from "@/components/modules/hints";

/** The ten kinds of answer as a grid: the first question of a new form, and Add question later. */
export function TypeGrid({
  first,
  onPick,
  onClose,
}: {
  first: boolean;
  onPick: (type: QuestionType) => void;
  onClose?: () => void;
}) {
  const t = useTranslations("formsEditor");
  const tForms = useTranslations("forms");
  const fieldHint = useHint("profile-field", true);
  return (
    <section className="relative flex flex-col gap-4 rounded-card border border-dashed border-field bg-card/70 p-6">
      <div className="flex flex-col gap-1 pr-8">
        <h3 className="font-heading text-home-sentence font-semibold text-primary">{t(first ? "first.title" : "add.title")}</h3>
        {first && <p className="text-label font-normal text-tertiary">{t("first.description")}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          aria-label={t("add.close")}
          onClick={onClose}
          className="absolute top-5 right-5 flex size-8 items-center justify-center rounded-control text-tertiary outline-none hover:bg-mist hover:text-primary focus-visible:shadow-focus"
        >
          <Icon icon={Cancel01Icon} size="sm" />
        </button>
      )}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2">
        {QUESTION_TYPES.map((type, i) => (
          <button
            key={type}
            type="button"
            {...(type === "PROFILE_FIELD" ? fieldHint : {})}
            autoFocus={!first && i === 0}
            onClick={() => onPick(type)}
            className={cn(
              "flex min-h-18 flex-col items-center justify-center gap-2 rounded-tint border border-divider bg-card px-2 py-2 text-center text-label text-primary outline-none",
              "transition-colors duration-(--duration-hover) hover:border-accent-ring hover:bg-accent-subtle hover:text-accent-text focus-visible:shadow-focus",
              "[&_svg]:text-secondary hover:[&_svg]:text-accent-text",
            )}
          >
            <Icon icon={QUESTION_TYPE_ICON[type]} />
            {tForms(`questionType.${type}`)}
          </button>
        ))}
      </div>
    </section>
  );
}

/** The dashed full-width button under the last card. */
export function AddQuestionButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations("formsEditor");
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-card border border-dashed border-strong bg-card text-body font-medium text-secondary outline-none hover:border-accent-ring hover:text-primary focus-visible:shadow-focus"
    >
      <Icon icon={Add01Icon} size="sm" />
      {t("add.button")}
    </button>
  );
}
