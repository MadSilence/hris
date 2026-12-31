"use client";

import * as React from "react";
import { useFormik } from "formik";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { Icon } from "@/components/desact/icon";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { cn } from "@/lib/cn";
import { EDITABLE_TASK_KINDS, type EditableTaskKind } from "@/models/lifecycle";
import { TASK_KIND_ICON } from "./TaskKindIcon";

type Values = { title: string; kind: EditableTaskKind };

/**
 * A new task: a title and its type, then the task window opens on it for the rest. Nothing is refused — a task
 * without a title is kept as a draft — and nothing has been written yet, so closing asks nothing.
 */
export function AddTaskWindow({ open, where, onAddAction, onCancelAction }: {
  open: boolean;
  /** "For Peter Clark · Before start". */
  where: string;
  onAddAction: (task: Values) => void;
  onCancelAction: () => void;
}) {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const formik = useFormik<Values>({
    initialValues: { title: "", kind: "TODO" },
    onSubmit: (values) => onAddAction({ title: values.title.trim(), kind: values.kind }),
  });
  const { resetForm } = formik;

  React.useEffect(() => {
    if (open) resetForm();
  }, [open, resetForm]);

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onCancelAction(); }}>
      <DialogContent frame="simple">
        <form onSubmit={formik.handleSubmit} className="flex flex-col gap-6">
          <DialogHeader className="gap-1">
            <DialogTitle>{t("templateEditor.addTitle")}</DialogTitle>
            <DialogDescription>{where}</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="add-task-title">{t("templateEditor.title")}<RequiredMark /></Label>
            <Input
              id="add-task-title"
              name="title"
              autoFocus
              value={formik.values.title}
              placeholder={t("templateEditor.titlePlaceholder")}
              onChange={formik.handleChange}
            />
          </div>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-label font-medium text-primary">{t("templateEditor.type")}</legend>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("templateEditor.type")}>
              {EDITABLE_TASK_KINDS.map((k) => {
                const checked = formik.values.kind === k;
                return (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    onClick={() => void formik.setFieldValue("kind", k)}
                    className={cn(
                      "flex flex-col items-start gap-1.5 rounded-tint border p-3 text-left outline-none transition-colors",
                      "focus-visible:shadow-focus",
                      checked ? "border-accent bg-accent-subtle" : "border-divider bg-card hover:bg-subtle",
                    )}
                  >
                    <Icon icon={TASK_KIND_ICON[k]} size="sm" className={checked ? "text-accent-text" : "text-secondary"} />
                    <span className="text-body font-medium text-primary">{t(`taskKind.${k}`)}</span>
                    <span className="text-hint text-tertiary">{t(`templateEditor.typeDescription.${k}`)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <DialogFooter>
            <DialogCancel onClick={onCancelAction}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit">{t("shared.addTask")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
