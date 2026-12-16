"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, ArrowUp01Icon, LinkSquare02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { useCanAccess } from "@/components/auth/useAccess";
import { useForm } from "@/components/modules/forms/hooks";
import { useFormPlace } from "./formInNewTab";
import { useEditFormInNewTab } from "./useEditFormInNewTab";

const FIRST = 3;

/**
 * The chosen form under a form field: its first questions, and Edit in a new tab. A flow or a template edits its own
 * copy, made the first time, so no other place changes; once the place points at its copy the button opens it again.
 */
export function FormPreviewCard({ formId, readOnly, onCopied }: {
  formId: string;
  /** Shows the questions only: no editing here. */
  readOnly?: boolean;
  onCopied: (copyId: string) => void;
}) {
  const t = useTranslations("forms.preview");
  const place = useFormPlace();
  const canEdit = useCanAccess("FORMS.FORM", "EDIT");
  const editForm = useEditFormInNewTab();
  // Its questions change in the tab that edits it.
  const { data: form, isLoading } = useForm(formId, { refetchOnFocus: true });
  const [open, setOpen] = useState(false);

  if (isLoading) return <Skeleton className="h-28 w-full rounded-card" />;
  if (!form) return null;

  const questions = form.questions.map((q) => q.label || q.field?.name || "");
  const shown = open ? questions : questions.slice(0, FIRST);
  const own = Boolean(place) && form.usedBy === place;
  const kind = place?.startsWith("AUTOMATION:") ? "AUTOMATION" : "TEMPLATE";
  const hint = !place ? t("formHint") : own ? t("ownHint", { place: kind }) : t("copyHint", { place: kind });

  return (
    <div className="flex w-full flex-col items-start gap-2.5 rounded-card border border-divider px-4 py-3.5">
      {questions.length === 0 ? (
        <p className="text-label font-normal text-tertiary">{t("noQuestions")}</p>
      ) : (
        <ol className="w-full list-decimal pl-5 text-label leading-5 font-normal text-secondary">
          {shown.map((label, i) => <li key={form.questions[i].id} className="break-words">{label}</li>)}
        </ol>
      )}
      {questions.length > FIRST && (
        <button
          type="button"
          className="inline-flex items-center gap-1 text-label text-accent-text hover:underline"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? t("showLess") : t("showAll", { count: questions.length })}
          <Icon icon={open ? ArrowUp01Icon : ArrowDown01Icon} size="sm" />
        </button>
      )}
      {canEdit && !readOnly && (
        <div className="flex flex-col items-start gap-1.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void editForm(form.id, onCopied)}
          >
            <Icon icon={LinkSquare02Icon} size="sm" />
            {own || !place ? t("editOwn") : t("editCopy")}
          </Button>
          <p className="text-hint text-tertiary">{hint}</p>
        </div>
      )}
    </div>
  );
}
