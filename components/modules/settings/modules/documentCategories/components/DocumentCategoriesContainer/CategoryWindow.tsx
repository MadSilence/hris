"use client";

import { messageForError } from "@/lib/errors/errorMessages";
import * as React from "react";
import { useTranslations } from "next-intl";
import { UserMultipleIcon, ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import type { DocumentCategoryDTO, DocumentExpiryRule, DocumentVisibility } from "@/api/modules/documents/dto";
import { Button } from "@/components/desact/button";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { Switch } from "@/components/desact/switch";
import { FormError } from "@/components/feedback/FormError";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useSaveDocumentCategory } from "@/components/modules/settings/modules/documentCategories/hooks/useDocumentCategoryMutations";

const EXPIRY: DocumentExpiryRule[] = ["NONE", "OPTIONAL", "REQUIRED"];
type NewFiles = DocumentVisibility | "UPLOADER";
const NEW_FILES: { value: NewFiles; icon: IconSvgElement }[] = [
  { value: "HR_ONLY", icon: ViewOffSlashIcon },
  { value: "VISIBLE_TO_EMPLOYEE", icon: ViewIcon },
  { value: "UPLOADER", icon: UserMultipleIcon },
];
const TRACK = "h-10.5 rounded-tint p-[3px] [&_button]:text-body [&_button]:font-medium";
const DEFAULT_DAYS = 30;

const startOf = (category: DocumentCategoryDTO | null) => ({
  name: category?.name ?? "",
  expiryRule: category?.expiryRule ?? ("NONE" as DocumentExpiryRule),
  remind: category?.remindDaysBefore != null,
  days: String(category?.remindDaysBefore ?? DEFAULT_DAYS),
  newFiles: (category ? (category.defaultVisibility ?? "UPLOADER") : "UPLOADER") as NewFiles,
});

/** Makes a category or changes one. Mounted per opening, so it always starts from the row that was pressed. */
export const CategoryWindow: React.FC<{
  category: DocumentCategoryDTO | null;
  onClose: () => void;
  onDelete: () => void;
}> = ({ category, onClose, onDelete }) => {
  const t = useTranslations("settings.documentCategories");
  const tCommon = useTranslations("common");
  const save = useSaveDocumentCategory();
  const [start] = React.useState(() => startOf(category));
  const [form, setForm] = React.useState(start);
  const [tried, setTried] = React.useState(false);
  const change = (next: Partial<typeof form>) => setForm((was) => ({ ...was, ...next }));

  const dated = form.expiryRule !== "NONE";
  const days = Number(form.days);
  const wrongDays = dated && form.remind && (!Number.isInteger(days) || days < 1 || days > 365);
  const nameId = React.useId();
  const expiryId = React.useId();
  const newFilesId = React.useId();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (save.isPending) return;
    setTried(true);
    if (!form.name.trim() || wrongDays) return;
    try {
      await save.mutateAsync({
        id: category?.id,
        name: form.name.trim(),
        expiryRule: form.expiryRule,
        remindDaysBefore: dated && form.remind ? days : 0,
        defaultVisibility: form.newFiles === "UPLOADER" ? "" : form.newFiles,
        version: category?.version,
      });
      onClose();
    } catch {
      // Shown in the window.
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !save.isPending && onClose()}>
      <DialogContent unsaved={JSON.stringify(form) !== JSON.stringify(start)} size="md">
        <DialogHeader>
          <DialogTitle>{t(category ? "editTitle" : "newTitle")}</DialogTitle>
          <DialogDescription className="sr-only">{category?.name ?? t("newTitle")}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5.5">
          <FormError message={save.error ? messageForError(save.error) : null} />
          <div className="flex flex-col gap-2">
            <RequiredLabel htmlFor={nameId} required>{tCommon("fields.name")}</RequiredLabel>
            <Input id={nameId} autoFocus value={form.name} onChange={(event) => change({ name: event.target.value })} />
            <FieldError>{tried && !form.name.trim() ? tCommon("validation.enterName") : null}</FieldError>
          </div>

          <div className="flex flex-col gap-2">
            <Label id={expiryId}>{t("columns.expiry")}</Label>
            <SegmentedControl
              aria-labelledby={expiryId}
              className={TRACK}
              options={EXPIRY.map((value) => ({ value, label: t(`expiry.${value}`) }))}
              value={form.expiryRule}
              onChange={(expiryRule) => change({ expiryRule })}
            />
          </div>

          {dated && (
            <div className="flex flex-col gap-2">
              <div className="flex min-h-9 items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-body font-medium text-primary">
                  {t.rich("form.remind", {
                    days: () => (
                      <Input
                        key="days"
                        aria-label={t("form.remindDays")}
                        aria-invalid={(tried && wrongDays) || undefined}
                        className="w-16 text-center"
                        inputMode="numeric"
                        value={form.days}
                        onChange={(event) => change({ days: event.target.value.replace(/\D/g, ""), remind: true })}
                      />
                    ),
                  })}
                </div>
                <Switch aria-label={t("form.remindName")} checked={form.remind} onCheckedChange={(remind) => change({ remind })} />
              </div>
              <FieldError>{tried && wrongDays ? t("form.daysRange") : null}</FieldError>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Label id={newFilesId}>{t("form.newFiles")}</Label>
            <SegmentedControl
              aria-labelledby={newFilesId}
              className={TRACK}
              options={NEW_FILES.map(({ value, icon }) => ({
                value,
                label: (
                  <span className="flex min-w-0 items-center justify-center gap-2">
                    <Icon icon={icon} size="sm" className="shrink-0" />
                    <span className="truncate">{t(`form.${value}`)}</span>
                  </span>
                ),
              }))}
              value={form.newFiles}
              onChange={(newFiles) => change({ newFiles })}
            />
          </div>

          <DialogFooter>
            {category && (
              <Button type="button" variant="destructive" className="mr-auto" onClick={onDelete}>
                {t("delete")}
              </Button>
            )}
            <DialogCancel onClick={onClose}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" loading={save.isPending} loadingLabel={tCommon("actions.saving")}>
              {tCommon("actions.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
