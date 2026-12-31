"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { PencilEdit02Icon, SentIcon, ViewIcon } from "@hugeicons/core-free-icons";
import { useCanAccess } from "@/components/auth/useAccess";
import { useMayChange } from "@/components/auth/useMayChange";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useAppFrame } from "@/components/layout/AppFrame";
import type { Form } from "@/models/forms";
import { useForm } from "../hooks";
import { SendFormDialog } from "../send";
import { emptyQuestions, emptyQuestionsHref } from "../shared";
import { FormFill, type FillContent } from "./FormFill";
import { FormFillSkeleton } from "./FormFillSkeleton";
import { FormPageBar } from "./FormPageBar";

/** A form as people will get it: the editor's current state, answered for a try. Nothing typed is kept or sent. */
export const previewContent = (form: Form): FillContent => ({
  name: form.name,
  description: form.description,
  look: form.look,
  questions: form.questions,
  maxFileMb: null,
});

export function FormPreviewPage({ formId }: { formId: string }) {
  useAppFrame("full");
  const t = useTranslations("formsFill");
  const tForms = useTranslations("forms");
  const { data: form, error, isLoading, refetch } = useForm(formId);
  const [sending, setSending] = useState(false);
  const router = useRouter();

  const mayChange = useMayChange("FORMS.FORM");
  const edits = useCanAccess("FORMS.FORM", "EDIT");
  const send = () => {
    const canFix = form && (form.usedBy ? edits : mayChange(form.createdBy));
    if (canFix && emptyQuestions(form.questions).length > 0) router.push(emptyQuestionsHref(form.id));
    else setSending(true);
  };

  const editLink = (
    <Button asChild variant="secondary">
      <Link href={`/forms/${formId}`} className="no-underline">
        <Icon icon={PencilEdit02Icon} size="sm" />
        {t("preview.edit")}
      </Link>
    </Button>
  );

  return (
    <div className="flex h-full flex-col">
      <FormPageBar
        look={form?.look ?? null}
        name={form ? form.name.trim() || tForms("untitled") : null}
        fallback={`/forms/${formId}`}
        note={
          <>
            <Badge className="shrink-0">
              <Icon icon={ViewIcon} size="sm" className="size-3.5" />
              {t("preview.tag")}
            </Badge>
            <span className="hidden truncate text-label font-normal text-tertiary lg:inline">{t("preview.line")}</span>
          </>
        }
        actions={
          form && (
            <>
              <span className="hidden sm:inline-flex">{editLink}</span>
              <Button type="button" onClick={send}>
                <Icon icon={SentIcon} size="sm" />
                {tForms("send")}
              </Button>
            </>
          )
        }
      />
      <div className="min-h-0 flex-1 overflow-auto">
        {isLoading ? (
          <FormFillSkeleton />
        ) : error || !form ? (
          <ErrorState error={error} title={t("loadError")} onRetry={() => void refetch()} />
        ) : (
          <FormFill key={form.id} form={previewContent(form)} mode="preview" previewEndActions={editLink} />
        )}
      </div>
      <SendFormDialog
        open={sending}
        onOpenChange={setSending}
        form={form ? { id: form.id, name: form.name, questionCount: form.questions.length } : null}
      />
    </div>
  );
}
